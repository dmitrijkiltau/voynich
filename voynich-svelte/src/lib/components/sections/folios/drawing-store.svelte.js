/**
 * Browser-local drawing state for folio annotations.
 *
 * Strokes are stored as JSON per folio in an IndexedDB store (`voynich.drawings`)
 * keyed by folio id, so annotations survive reloads and prev/next navigation while
 * staying private to the browser. Coordinates are image pixels (0..natural size).
 *
 * Color keys map to token-derived swatches at render time (see DrawingLayer).
 *
 * @typedef {{
 *   id: number,
 *   tool: 'pen' | 'highlighter',
 *   color: string,
 *   width: number,
 *   points: Array<[number, number]>,
 * }} DrawingStroke
 */

const DB_NAME = 'voynich';
const STORE_NAME = 'drawings';
const DB_VERSION = 1;
const UNDO_LIMIT = 50;
const MIN_POINT_DIST = 2;
const ERASER_MIN_RADIUS = 16;
const COLOR_STORAGE_KEY = 'voynich.drawing.color';
const WIDTH_STORAGE_KEY = 'voynich.drawing.width';
const MIN_WIDTH = 1;
const MAX_WIDTH = 60;

/** @type {Promise<IDBDatabase | null> | null} */
let _dbPromise = null;

/** @returns {Promise<IDBDatabase | null>} */
function openDb() {
	if (_dbPromise) return _dbPromise;
	_dbPromise = new Promise((resolve) => {
		if (typeof indexedDB === 'undefined') { resolve(null); return; }
		/** @type {IDBOpenDBRequest} */
		const req = indexedDB.open(DB_NAME, DB_VERSION);
		req.onupgradeneeded = () => {
			const db = req.result;
			if (!db.objectStoreNames.contains(STORE_NAME)) {
				db.createObjectStore(STORE_NAME, { keyPath: 'slug' });
			}
		};
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => resolve(null);
	});
	return _dbPromise;
}

/**
 * @param {string} slug
 * @returns {Promise<DrawingStroke[] | null>}
 */
async function loadStrokes(slug) {
	const db = await openDb();
	if (!db) return null;
	return await new Promise((resolve) => {
		const tx = db.transaction(STORE_NAME, 'readonly');
		/** @type {IDBRequest} */
		const req = tx.objectStore(STORE_NAME).get(slug);
		req.onsuccess = () => {
			const rec = req.result;
			resolve(rec ? rec.strokes : null);
		};
		req.onerror = () => resolve(null);
	});
}

/**
 * @param {{ slug: string, strokes: DrawingStroke[] }} payload
 * @returns {Promise<void>}
 */
async function writeDrawings(payload) {
	const db = await openDb();
	if (!db) return;
	await new Promise(
		/** @param {(value?: void) => void} resolve */
		(resolve) => {
			const tx = db.transaction(STORE_NAME, 'readwrite');
			tx.objectStore(STORE_NAME).put({ ...payload, version: 1, updatedAt: Date.now() });
			tx.oncomplete = () => resolve();
			tx.onerror = () => resolve();
		}
	);
}

/** Color keys resolved to token-derived swatches at render time. */
export const DRAW_COLORS = ['red', 'blue', 'green', 'gold', 'parch'];

/** @type {Record<string, string>} */
export const DRAW_COLOR_LABELS = { red: 'Rot', blue: 'Blau', green: 'Grün', gold: 'Gold', parch: 'Weiß' };

/** @returns {string | null} */
function storedColor() {
	if (typeof localStorage === 'undefined') return null;
	try {
		const v = localStorage.getItem(COLOR_STORAGE_KEY);
		return DRAW_COLORS.includes(/** @type {string} */ (v)) ? /** @type {string} */ (v) : null;
	} catch {
		return null;
	}
}

/** @returns {number | null} */
function storedWidth() {
	if (typeof localStorage === 'undefined') return null;
	try {
		const v = Number(localStorage.getItem(WIDTH_STORAGE_KEY));
		return Number.isFinite(v) && v >= MIN_WIDTH && v <= MAX_WIDTH ? v : null;
	} catch {
		return null;
	}
}

/**
 * Creates a runes-based drawing store bound to one folio.
 * @param {string} initialSlug
 */
export function createDrawingStore(initialSlug) {
	let _seq = 0;
	let _slug = initialSlug;
	/** @type {DrawingStroke[]} */
	let strokes = $state([]);
	/** @type {'pen' | 'highlighter' | 'eraser'} */
	let tool = $state('pen');
	let color = $state(storedColor() ?? DRAW_COLORS[0]);
	let width = $state(storedWidth() ?? 6);
	let drawing = $state(false);
	let visible = $state(true);
	let loaded = $state(false);
	/** @type {DrawingStroke | null} */
	let activeStroke = $state(null);
	/** @type {DrawingStroke[][]} */
	let past = $state([]);
	/** @type {DrawingStroke[][]} */
	let future = $state([]);

	let _erased = false;
	/** @type {ReturnType<typeof setTimeout> | null} */
	let saveTimer = null;

	function persist() {
		if (saveTimer) clearTimeout(saveTimer);
		saveTimer = setTimeout(() => {
			writeDrawings({ slug: _slug, strokes: $state.snapshot(strokes) });
		}, 400);
	}

	/**
	 * @param {DrawingStroke} stroke
	 * @param {number} x
	 * @param {number} y
	 * @param {number} radius
	 */
	function hitsStroke(stroke, x, y, radius) {
		for (const [px, py] of stroke.points) {
			if (Math.hypot(px - x, py - y) <= radius) return true;
		}
		return false;
	}

	/**
	 * Removes every stroke touching a point; snapshots the first removal so the
	 * erase is undoable.
	 * @param {[number, number]} pt
	 */
	function eraseAt(pt) {
		const radius = Math.max(width, ERASER_MIN_RADIUS);
		const before = strokes;
		strokes = strokes.filter(s => !hitsStroke(s, pt[0], pt[1], radius));
		if (!_erased && strokes.length < before.length) {
			_erased = true;
			past = [...past, before].slice(-UNDO_LIMIT);
			future = [];
		}
	}

	return {
		get strokes() { return strokes; },
		get tool() { return tool; },
		get color() { return color; },
		get width() { return width; },
		get drawing() { return drawing; },
		get visible() { return visible; },
		get loaded() { return loaded; },
		get activeStroke() { return activeStroke; },
		get canUndo() { return past.length > 0; },
		get canRedo() { return future.length > 0; },

		/**
		 * Loads strokes for a folio id; safe to call again on navigation.
		 * @param {string} slug
		 */
		async reload(slug) {
			_slug = slug;
			strokes = [];
			past = [];
			future = [];
			activeStroke = null;
			drawing = false;
			loaded = false;
			const stored = await loadStrokes(slug);
			if (_slug !== slug) return;
			strokes = stored ?? [];
			loaded = true;
			if (strokes.length > 0) {
				_seq = Math.max(...strokes.map(s => s.id), 0);
			}
		},

		/** @param {'pen' | 'highlighter' | 'eraser'} next */
		setTool(next) {
			tool = next;
			if (next === 'pen' && width > 10) width = 5;
			else if (next === 'highlighter' && width < 12) width = 26;
		},

		/** @param {string} next */
		setColor(next) {
			color = next;
			if (typeof localStorage !== 'undefined') {
				try { localStorage.setItem(COLOR_STORAGE_KEY, next); } catch { /* ignore */ }
			}
		},

		/** @param {number} next */
		setWidth(next) {
			width = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, Math.round(next)));
			if (typeof localStorage !== 'undefined') {
				try { localStorage.setItem(WIDTH_STORAGE_KEY, String(width)); } catch { /* ignore */ }
			}
		},

		/** @param {boolean} v */
		setVisible(v) { visible = v; },

		toggleVisible() { visible = !visible; },

		/**
		 * @param {[number, number]} pt
		 */
		startStroke(pt) {
			if (tool === 'eraser') {
				drawing = true;
				_erased = false;
				eraseAt(pt);
				return;
			}
			activeStroke = { id: ++_seq, tool, color, width, points: [pt] };
			drawing = true;
		},

		/**
		 * @param {[number, number]} pt
		 */
		addPoint(pt) {
			if (!drawing) return;
			if (tool === 'eraser') {
				eraseAt(pt);
				return;
			}
			if (!activeStroke) return;
			const last = activeStroke.points[activeStroke.points.length - 1];
			if (Math.hypot(pt[0] - last[0], pt[1] - last[1]) < MIN_POINT_DIST) return;
			activeStroke = { ...activeStroke, points: [...activeStroke.points, pt] };
		},

		endStroke() {
			if (!drawing) return;
			drawing = false;
			if (tool === 'eraser') {
				persist();
				return;
			}
			if (!activeStroke) return;
			if (activeStroke.points.length > 0) {
				past = [...past, strokes].slice(-UNDO_LIMIT);
				future = [];
				strokes = [...strokes, activeStroke];
			}
			activeStroke = null;
			persist();
		},

		undo() {
			if (past.length === 0) return;
			future = [...future, strokes];
			strokes = past[past.length - 1];
			past = past.slice(0, -1);
			persist();
		},

		redo() {
			if (future.length === 0) return;
			past = [...past, strokes];
			strokes = future[future.length - 1];
			future = future.slice(0, -1);
			persist();
		},

		clear() {
			if (strokes.length === 0) return;
			past = [...past, strokes].slice(-UNDO_LIMIT);
			future = [];
			strokes = [];
			persist();
		},
	};
}
