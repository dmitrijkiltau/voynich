#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
stolfi.py - shared library for Voynich project tools (Stolfi interlinear corpus).

DATA SOURCE (since the switch to collective files, API 9.13.0):
  The per-folio Stolfi TXT files (/mnt/project/fNNN[rv][N].txt) no longer exist.
  The raw transcriber layers are read from the collective files

      voynich_layers_*.tsv        # one or more files, all are merged
      header:  '# ...' comment lines
      data:    <folio>.<locus>;<siglen> TAB <raw EVA line>
               e.g.  f75r.P.1;H<TAB>k!!!chedy.kary-{figure}okeey.qokar.shy-

  The raw EVA line keeps the Stolfi markup ('!', '*', '%', {...}, '-', '=', ',').
  Everything below (tokenize, split_phrases, paragraph_consensus ...) is
  therefore unchanged from the TXT era; only the loading layer is new.

  Where the data is looked for (first hit wins):
    1. env VOYNICH_DATA or VOYNICH_CORPUS  (directory with voynich_layers_*.tsv,
       or a single .tsv file)
    2. the directory of this script
    3. the current working directory
    4. /mnt/project, /mnt/user-data/uploads
  No hit -> FileNotFoundError (never a silent empty corpus).

  voynich_konsens.tsv (API consensus export) is NOT needed for the token
  functions; load_konsens() reads it for comparisons with paragraph_consensus().

  Public API unchanged: corpus_files(), folio_file(), folio_id_of(),
  iter_locus_lines(path), tokenize(), split_phrases(), folio_phrases(),
  folio_tokens(), grep_token(), available_transcriptors(), folio_locus_texts(),
  paragraph_consensus(), is_certain().
  corpus_files()/folio_file() return opaque "paths" of the form
  '<layers.tsv>#<folio>' - pass them only to iter_locus_lines()/folio_id_of().

Project conventions (v8.8.x):
- Locus lines:  <fXv.P.1;H>  text...   (transcriptors H, C, F, V, U, K, ...)
- Token delimiters: . - =   |  Strip characters: ! { } * & , whitespace
  ('-' = Phrasenende, '=' = Paragraphenende; fuer die reine Tokenisierung
  wirken beide als Worttrenner, split_phrases()/folio_phrases() liefern
  zusaetzlich die Grenzsemantik)
- {...} inline comments act as word separators (e.g. {plant}, {figure}, {star},
  {root}, {fold}, {gap}, {pond}, {label ...}, {Grove's #N}) - exceptions: {.} (Grove's
  "detachable initials") and {&letters} ligature codes (e.g. {&T}, {&S}, {&K})
  are part of the word and are only stripped, not treated as separators.
"""
import os, re, sys, glob
from collections import defaultdict, OrderedDict

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
LAYER_GLOB = "voynich_layers_*.tsv"
KONSENS_NAME = "voynich_konsens.tsv"


def _find_data_dir():
    env = os.environ.get("VOYNICH_DATA") or os.environ.get("VOYNICH_CORPUS")
    if env:
        return env
    for d in (SCRIPT_DIR, os.getcwd(), "/mnt/project", "/mnt/user-data/uploads"):
        if glob.glob(os.path.join(d, LAYER_GLOB)):
            return d
    return SCRIPT_DIR


# Kept under the old name: a directory (or a single .tsv file) with the collective files.
CORPUS_DIR = _find_data_dir()

# '<folio>.<locus>;<siglen>\t<raw EVA line>'   folio = everything before the first '.'
LOCUS_RE = re.compile(r"^([^.;\s]+)\.([^;\t]+);([A-Z0-9])\t(.*)$")
BRACE_RE = re.compile(r"\{[^}]*\}")
INTRAWORD_BRACE_RE = re.compile(r"\{\.\}|\{&[A-Za-z][A-Za-z']*\}")  # {.} and {&letters} ligatures: part of the word, not a separator
STRIP_CHARS = "!*&, \t\r\n"

# ── loading layer ───────────────────────────────────────────────────────────

def _layer_files():
    p = CORPUS_DIR
    if os.path.isfile(p):
        return [p]
    files = sorted(glob.glob(os.path.join(p, LAYER_GLOB)))
    if not files:
        raise FileNotFoundError(
            f"No {LAYER_GLOB} in {p!r}. Put the collective files next to the scripts "
            f"or set VOYNICH_DATA=<directory with voynich_layers_*.tsv>.")
    return files


def _folio_key(fid):
    m = re.match(r"f(\d+)([rv])(\d*)$", fid.lower())
    if not m:
        return (9999, "z", 99, fid)   # non-numeric ids (e.g. fRos) last, as in the TXT era
    return (int(m.group(1)), m.group(2), int(m.group(3) or 0), fid)


_cache = {"sig": None, "data": None, "src": None}


def _load():
    """{folio: [(locus, siglen, text), ...]} in manuscript order; cached per file stamp."""
    files = _layer_files()
    sig = tuple((f, os.path.getmtime(f), os.path.getsize(f)) for f in files)
    if _cache["sig"] == sig:
        return _cache["data"], _cache["src"]
    raw = defaultdict(list)
    src = {}
    seen = {}
    for path in files:
        with open(path, encoding="utf-8", errors="replace") as fh:
            for ln, line in enumerate(fh, 1):
                line = line.rstrip("\r\n")
                if not line or line.startswith("#"):
                    continue
                m = LOCUS_RE.match(line)
                if not m:
                    print(f"[stolfi] {os.path.basename(path)}:{ln}: Zeile nicht im Format "
                          f"'folio.locus;siglen<TAB>text' - uebersprungen", file=sys.stderr)
                    continue
                folio, locus, tr, text = m.groups()
                k = (folio, locus, tr)
                if k in seen:
                    if seen[k] == text:
                        continue          # exact duplicate (same locus in two files)
                    print(f"[stolfi] {os.path.basename(path)}:{ln}: {folio}.{locus};{tr} doppelt "
                          f"mit abweichendem Text - als Fortsetzung angehaengt", file=sys.stderr)
                seen[k] = text
                raw[folio].append((locus, tr, text))
                src.setdefault(folio, path)
    data = OrderedDict((f, raw[f]) for f in sorted(raw, key=_folio_key))
    _cache.update(sig=sig, data=data, src=src)
    return data, src


def _norm_folio(spec):
    s = spec.strip().lower()
    m = re.fullmatch(r"f?0*(\d+)([rv])(\d*)", s)
    if m:
        return f"f{int(m.group(1))}{m.group(2)}{m.group(3)}"
    return s if s.startswith("f") else "f" + s


def corpus_files():
    """All folios in canonical manuscript order, as opaque '<layers.tsv>#<folio>' paths."""
    data, src = _load()
    return [f"{src[f]}#{f}" for f in data]


def folio_file(folio):
    """Opaque path of a folio. Accepts 'f4v', 'f04v', 'f004v', '4v', 'f72r2', 'fRos'
    (case-insensitive, zero padding irrelevant)."""
    data, src = _load()
    byn = {_norm_folio(f): f for f in data}
    for cand in re.split(r"_", folio):          # legacy combined name 'f85v_f86r'
        n = _norm_folio(cand)
        if n in byn:
            return f"{src[byn[n]]}#{byn[n]}"
    n = _norm_folio(folio)
    near = [f for f in data if f.lower().startswith(re.sub(r"\d*$", "", n))][:12]
    raise FileNotFoundError(
        f"Folio {folio!r} ({n}) steht in keiner Layers-Datei."
        + (f" Aehnliche IDs: {', '.join(near)}" if near else ""))


def folio_id_of(path):
    """'<layers.tsv>#f75r' -> 'f75r'."""
    return path.rsplit("#", 1)[1] if "#" in path else os.path.basename(path)


def iter_locus_lines(path):
    """Yield (folio, locus, transcriptor, text) for each locus line of a folio path
    (as returned by corpus_files()/folio_file()). A bare .tsv path yields the whole file."""
    data, _ = _load()
    if "#" in path:
        folios = [path.rsplit("#", 1)[1]]
    else:
        folios = [f for f in data if os.path.abspath(_load()[1][f]) == os.path.abspath(path)]
    for fol in folios:
        for locus, tr, text in data.get(fol, []):
            yield fol, locus, tr, text


def base_lines(path, transcriptor="H"):
    """Locus lines of the base reading: the `transcriptor` layer (default H). A folio without that
    layer at all (fRos has only U and V) falls back to the best available layer per locus, ranked
    by _SIGLEN_PREFERRED. Folios that have the layer are returned exactly as iter_locus_lines()
    filtered to it, so corpus-wide numbers change only by the folios that were missing entirely.
    Yields (folio, locus, transcriptor, text)."""
    by_folio = defaultdict(list)
    for row in iter_locus_lines(path):
        by_folio[row[0]].append(row)
    for rows in by_folio.values():
        if any(r[2] == transcriptor for r in rows):
            yield from (r for r in rows if r[2] == transcriptor)
            continue
        by_locus = defaultdict(list)
        for r in rows:
            by_locus[r[1]].append(r)
        for lrows in by_locus.values():
            best = min({r[2] for r in lrows}, key=lambda t: (_priority(t), t))
            yield from (r for r in lrows if r[2] == best)


# ── tokenization (unchanged) ────────────────────────────────────────────────

def tokenize(text):
    """Locus text -> cleaned token list (project schema)."""
    text = INTRAWORD_BRACE_RE.sub("", text)  # {.} / {&T} etc.: strip only, no split
    text = BRACE_RE.sub(".", text)           # remaining {...} annotations act as separators
    raw = re.split(r"[.\-=]+", text)
    out = []
    for t in raw:
        t = t.strip(STRIP_CHARS).replace("!", "").replace(",", "")
        if t and not all(c in "*?" for c in t):
            out.append(t)
    return out

def split_phrases(text):
    """Locus text -> list of (tokens, boundary) phrase segments.

    Stolfi semantics: '-' = Phrasenende, '=' = Paragraphenende.
    boundary is '-' or '=' for marked phrase/paragraph ends, or None for the
    trailing segment of a locus line without a marker (line continues or no
    marker in the source). Token cleaning is identical to tokenize(); empty
    segments (e.g. from a line-final marker) are dropped.
    """
    text = INTRAWORD_BRACE_RE.sub("", text)   # {.} / {&T} etc.: strip only
    text = BRACE_RE.sub(".", text)            # remaining {...} act as separators
    out = []
    for m in re.finditer(r"([^\-=]*)([\-=]+|$)", text):
        seg, delim = m.group(1), m.group(2)
        if not seg and not delim:
            continue
        toks = []
        for t in re.split(r"[.]+", seg):
            t = t.strip(STRIP_CHARS).replace("!", "").replace(",", "")
            if t and not all(c in "*?" for c in t):
                toks.append(t)
        boundary = delim[0] if delim else None
        if "=" in delim:
            boundary = "="            # '=' dominates in mixed runs like '-='
        if toks:
            out.append((toks, boundary))
        if not delim:                 # end of string reached
            break
    return out

def folio_phrases(folio, transcriptor=None, layer_prefix=None):
    """Phrase-segmented tokens of a folio (Stolfi '-'/'=' aware).

    Returns a list of (locus, transcriptor, phrase_index, tokens, boundary)
    where phrase_index counts phrases within the locus line (1-based),
    tokens is the cleaned token list of the phrase and boundary is
    '-' (Phrasenende), '=' (Paragraphenende) or None (kein Marker).
    Sanity: the concatenation of all phrase token lists of a locus line is
    identical to tokenize(text) - segmentation is unchanged, only boundary
    information is added.
    """
    path = folio_file(folio)
    result = []
    for fol, locus, tr, text in iter_locus_lines(path):
        if transcriptor and tr != transcriptor:
            continue
        if layer_prefix and not locus.startswith(layer_prefix):
            continue
        for pidx, (toks, boundary) in enumerate(split_phrases(text), 1):
            result.append((locus, tr, pidx, toks, boundary))
    return result

def is_certain(token):
    """True if the token contains no uncertain characters (* ?)."""
    return "*" not in token and "?" not in token

def folio_tokens(folio, transcriptor=None, layer_prefix=None):
    """All tokens of a folio. transcriptor='H' for H-layer only.
    layer_prefix e.g. 'P' for paragraph loci only."""
    path = folio_file(folio)
    result = []  # (locus, transcriptor, token, position)
    for fol, locus, tr, text in iter_locus_lines(path):
        if transcriptor and tr != transcriptor:
            continue
        if layer_prefix and not locus.startswith(layer_prefix):
            continue
        for pos, tok in enumerate(tokenize(text), 1):
            result.append((locus, tr, tok, pos))
    return result

def grep_token(token, files=None, exact=True):
    """Standalone occurrences of a token in the corpus (no substring matches).
    Returns a list of (folio, locus, transcriptor, position)."""
    hits = []
    for path in (files or corpus_files()):
        for fol, locus, tr, text in iter_locus_lines(path):
            for pos, tok in enumerate(tokenize(text), 1):
                if (tok == token) if exact else (token in tok):
                    hits.append((fol, locus, tr, pos))
    return hits

def available_transcriptors(folio):
    """Sorted set of transcriptor codes present in the folio."""
    return sorted({tr for _, _, tr, _ in iter_locus_lines(folio_file(folio))})

# ── Majority-consensus tokenization (cross-transcriptor) ───────────────────
# tokenize()/folio_tokens() above operate on ONE transcriptor's own text and
# always strip '!' unconditionally - a deliberate simplification, documented
# under "Bekannte Grenzen" as accepted for single-layer token extraction.
# paragraph_consensus() below is the real cross-transcriptor counterpart: it
# mirrors deriveParagraphInfo()/parseEvaLineRuns() in the Svelte app's
# eva-utils.js. '!' marks an uncertain glyph-join in the source - it never
# splits a word on its own, but two transcriptors may disagree on whether a
# given join is certain ('.', a real word break) or uncertain ('!', a merge
# candidate). This resolves that per-boundary by majority vote instead of
# assuming either transcriptor's reading is authoritative.

_SIGLEN_PREFERRED = ["H", "F", "N", "C", "D", "U", "X"]

def _priority(s):
    """Tiebreak rank for majority votes (lower = higher priority); see SIGLEN_PREFERRED."""
    return _SIGLEN_PREFERRED.index(s) if s in _SIGLEN_PREFERRED else 99

def _parse_runs(text):
    """Parse locus text into atomic letter-runs, split on every separator
    ('.', ',', '-', '=', '!' and hard annotations alike - never merged into
    one run), plus the boundary type between each consecutive pair of runs:
    'hard' for '.'/','/'-'/'='/annotations (a certain word break) or 'soft'
    for '!' (an uncertain glyph-join - a merge candidate under majority
    voting, see paragraph_consensus()). '*'/'@' (illegible/uncertain glyphs,
    per is_certain()) are stripped from the run and flag it uncertain; a run
    that is not purely [a-z] afterwards (e.g. '%%%%') is dropped. Mirrors
    parseEvaLineRuns() in eva-utils.js.
    Returns (runs, uncertains, boundaries).
    """
    text = INTRAWORD_BRACE_RE.sub("", text)  # {.} / {&T} etc.: strip only, no split
    text = BRACE_RE.sub(".", text)           # remaining {...} annotations act as hard separators
    runs, uncertains, boundaries = [], [], []
    buf = ""
    pending = None            # 'hard' | 'soft' | None (boundary before the *next* run)
    pending_uncertain = False  # set by a standalone '!' prefix (e.g. ".!olaiin"), flags next run

    def flush(force_uncertain=False):
        nonlocal buf, pending, pending_uncertain
        t = buf.strip(" \t\r\n&")
        word = t.replace("*", "").replace("@", "").lower()
        if re.fullmatch(r"[a-z]+", word):  # runs with other chars (%%%%, ?, digits) are placeholders, not words
            if runs:
                boundaries.append(pending or "hard")
            runs.append(word)
            uncertains.append(force_uncertain or pending_uncertain or word != t.lower())
            pending = None
        buf = ""
        pending_uncertain = False

    for ch in text:
        if ch in ".,-=":
            if buf:
                flush()
            pending = "hard"
        elif ch == "!":
            if buf:
                # Genuine glyph-join ambiguity between two runs - a merge candidate.
                flush(force_uncertain=True)
                pending = "soft"
            else:
                # Standalone prefix marker - flags the upcoming run, not this boundary.
                pending_uncertain = True
        elif ch in " \t\r\n":
            continue
        else:
            buf += ch
    if buf:
        flush()
    return runs, uncertains, boundaries

def folio_locus_texts(folio):
    """{locus: {transcriptor: raw_text}}, concatenating continuation lines with '.'
    (forces a hard boundary between physical-line fragments of the same locus,
    consistent with tokenize()'s per-line behavior elsewhere in this module)."""
    m = defaultdict(lambda: defaultdict(list))
    for fol, locus, tr, text in iter_locus_lines(folio_file(folio)):
        m[locus][tr].append(text)
    return {locus: {tr: ".".join(parts) for tr, parts in trs.items()} for locus, trs in m.items()}

_ROUND_LOOKAHEAD = 4  # see paragraph_consensus(): bounded lookahead for absorbing a lone unshared extra split

def paragraph_consensus(variants):
    """Majority-consensus tokens for one locus from its transcriptor variants
    (transcriptor -> raw text, e.g. one entry of folio_locus_texts()'s result).

    Parses each transcriptor with _parse_runs() (atomic letter-runs, never
    pre-merged words) and walks all transcriptors in lockstep, one output
    "round" per step. Each round's text is the plurality vote among
    transcriptors' *current* run; a transcriptor whose current run doesn't
    match that text gets a bounded lookahead (_ROUND_LOOKAHEAD) to see if
    concatenating its next few runs reconstructs it - absorbing a lone
    unshared extra split (e.g. one transcriptor alone reading "qoka!m" where
    every other transcriptor reads plain "qokaim") without needing every
    transcriptor's *total* run count to match. A transcriptor whose current
    run doesn't match at all (real content disagreement, e.g. "sal" vs "ar")
    still keeps its own boundary opinion for the *next* vote, as long as it
    consumed exactly one run this round.

    Only transcriptors that actually WON a round's content vote (directly or
    via absorption) get to vote on the boundary to the next round - one that
    was outvoted has no bearing on what follows the *consensus* word there.
    Boundary type ('hard' word-break vs 'soft' uncertain glyph-join) is then
    majority-decided per boundary; rounds joined by a winning 'soft' boundary
    merge into one output token, marked uncertain - so e.g. H:"s.air" /
    C:"s!air" / F:"s!air!ain" (2 of 3 directly read a soft join between
    s/air) consensus to a single uncertain "sair" token, not H's "s"+"air".

    A single trailing round solely "won" by one transcriptor that was NOT a
    winner of the round right before it is dropped as debris from a rejected
    alternate reading (that transcriptor's lone leftover run has nobody left
    to vote against and would otherwise trivially "win" its own bogus final
    token) - but a transcriptor that genuinely diverges for a longer stretch
    keeps its (uncorroborated but real) content.
    Mirrors deriveParagraphInfo() in eva-utils.js.
    Returns a list of (token, uncertain) pairs.
    """
    ordered = [s for s in _SIGLEN_PREFERRED if s in variants] + \
              [s for s in variants if s not in _SIGLEN_PREFERRED]
    parsed = {s: _parse_runs(variants[s]) for s in ordered}  # s -> (runs, uncertains, boundaries)
    if not parsed:
        return []

    ptr = {s: 0 for s in ordered}

    def try_absorb(s, text):
        runs = parsed[s][0]
        acc = ""
        n = 1
        while n <= _ROUND_LOOKAHEAD and ptr[s] + n - 1 < len(runs):
            acc += runs[ptr[s] + n - 1]
            if acc == text:
                return n
            if len(acc) >= len(text):
                break
            n += 1
        return 0

    rounds = []  # each: {"text", "uncertain", "winners": set, "local_idx": {s: idx}, "end_idx": {s: idx}}
    while any(ptr[s] < len(parsed[s][0]) for s in ordered):
        votes = defaultdict(list)
        for s in ordered:
            runs = parsed[s][0]
            if ptr[s] < len(runs):
                votes[runs[ptr[s]]].append(s)
        text = sorted(votes.items(), key=lambda kv: (-len(kv[1]), min(_priority(s) for s in kv[1])))[0][0]

        winners, local_idx, end_idx = set(), {}, {}
        content_uncertain_votes = content_voter_count = 0
        uncertain = False
        for s in ordered:
            runs, uncertains, _ = parsed[s]
            if ptr[s] >= len(runs):
                continue
            if runs[ptr[s]] == text:
                local_idx[s] = ptr[s]
                winners.add(s)
                end_idx[s] = ptr[s]
                content_voter_count += 1
                if uncertains[ptr[s]]:
                    content_uncertain_votes += 1
                ptr[s] += 1
            else:
                n = try_absorb(s, text)
                if n > 0:
                    winners.add(s)
                    end_idx[s] = ptr[s] + n - 1
                    if any(uncertains[ptr[s]:ptr[s] + n]):
                        uncertain = True
                    ptr[s] += n
                else:
                    local_idx[s] = ptr[s]  # content mismatch - outvoted on content, still votes on boundary
                    ptr[s] += 1
        if content_voter_count > 0 and content_uncertain_votes > content_voter_count / 2:
            uncertain = True

        rounds.append({"text": text, "uncertain": uncertain, "winners": winners,
                        "local_idx": local_idx, "end_idx": end_idx})

    # Drop a single trailing round solely won by a transcriptor absent from the round right
    # before it (see docstring) - deliberately narrow to exactly one round, not an open-ended run.
    if len(rounds) > 1 and len(rounds[-1]["winners"]) == 1:
        (sole,) = rounds[-1]["winners"]
        if sole not in rounds[-2]["winners"]:
            rounds.pop()

    boundary_votes = []
    for i in range(len(rounds) - 1):
        soft = hard = 0
        for s in rounds[i]["winners"]:
            idx = rounds[i]["end_idx"].get(s)
            if idx is None or rounds[i + 1]["local_idx"].get(s) != idx + 1:
                continue
            b = parsed[s][2][idx]
            if b == "soft":
                soft += 1
            elif b == "hard":
                hard += 1
        boundary_votes.append("soft" if soft > hard else "hard")

    tokens = []
    i = 0
    while i < len(rounds):
        text = rounds[i]["text"]
        uncertain = rounds[i]["uncertain"]
        winners = set(rounds[i]["winners"])
        j = i
        while j < len(rounds) - 1 and boundary_votes[j] == "soft":
            j += 1
            text += rounds[j]["text"]
            uncertain = True
            winners &= rounds[j]["winners"]
        tokens.append((text, uncertain))
        i = j + 1
    return tokens


# ── consensus export (voynich_konsens.tsv) ──────────────────────────────────
# Line:   <folio>.<locus> TAB <token> <token> ...
# Token:  word[?][:agreed/total][!][-...|=...][{marker}]   (Endmarker koennen wiederholt auftreten: '---')
#         ?  uncertain consensus reading   !  not citable (no strict majority)
#         -  line/phrase end               =  paragraph end
_KONS_TOKEN_RE = re.compile(
    r"^(?P<w>[^\s:?!{}=]+?)(?P<q>\?)?(?::(?P<a>\d+)/(?P<t>\d+))?(?P<b>!)?(?P<e>[-=]+)?(?P<m>\{[^}]*\})?$")


def konsens_path():
    p = CORPUS_DIR
    d = p if os.path.isdir(p) else os.path.dirname(os.path.abspath(p))
    for cand in (os.path.join(d, KONSENS_NAME), os.path.join(SCRIPT_DIR, KONSENS_NAME)):
        if os.path.isfile(cand):
            return cand
    raise FileNotFoundError(f"{KONSENS_NAME} nicht gefunden (gesucht in {d!r}).")


def load_konsens(path=None):
    """{'f75r.P.1': [dict(word, uncertain, agreed, total, citable, end)], ...} plus a list
    of unparsable tokens: returns (data, bad)."""
    path = path or konsens_path()
    data, bad = {}, []
    with open(path, encoding="utf-8") as fh:
        for ln, line in enumerate(fh, 1):
            line = line.rstrip("\r\n")
            if not line or line.startswith("#") or "\t" not in line:
                continue
            loc, body = line.split("\t", 1)
            toks = []
            for raw in body.split():
                m = _KONS_TOKEN_RE.match(raw)
                if not m:
                    bad.append((ln, loc, raw))
                    continue
                toks.append({
                    "word": m["w"], "uncertain": bool(m["q"]),
                    "agreed": int(m["a"]) if m["a"] else None,
                    "total": int(m["t"]) if m["t"] else None,
                    "citable": not m["b"], "end": ("=" if "=" in m["e"] else "-") if m["e"] else None, "marker": m["m"],
                })
            data[loc] = toks
    return data, bad
