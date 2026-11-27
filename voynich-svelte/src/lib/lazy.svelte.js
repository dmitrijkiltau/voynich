/**
 * Imports a module the first time it is wanted, so that it stays out of the page's own
 * bundle. Used for the content of the archived model behind its toggle. Call it during
 * component initialisation.
 * @template T
 * @param {() => Promise<T>} load
 * @param {() => boolean} wanted
 * @returns {{ readonly current: T | null }} the module, once loaded and while wanted
 */
export function lazyModule(load, wanted) {
	let loaded = $state.raw(/** @type {T | null} */ (null));
	$effect(() => {
		if (wanted() && !loaded) load().then((module) => { loaded = module; });
	});
	return {
		get current() {
			return wanted() ? loaded : null;
		},
	};
}
