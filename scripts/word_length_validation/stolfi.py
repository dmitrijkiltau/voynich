#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
stolfi.py - shared library for Voynich project tools (Stolfi interlinear corpus).

Project conventions (v8.8.x):
- Corpus files: fNNN[rv][N].txt (Stolfi interlinear, zero-padded), searched in
  VOYNICH_CORPUS (environment variable) or, if unset, in this file's own
  directory
- Locus lines:  <fXv.P.1;H>  text...   (transcriptors H, C, F, D, U, N, ...)
- Token delimiters: . - =   |  Strip characters: ! { } * & , whitespace
  ('-' = end of phrase, '=' = end of paragraph; for plain tokenization both
  act as word separators, split_phrases()/folio_phrases() additionally
  provide the boundary semantics)
- {...} inline comments act as word separators (e.g. {plant}, {figure}, {star},
  {root}, {fold}, {gap}, {pond}, {label ...}, {Grove's #N}) - exceptions: {.} (Grove's
  "detachable initials") and {&letters} ligature codes (e.g. {&T}, {&S}, {&K})
  are part of the word and are only stripped, not treated as separators.
"""
import os, re, sys, glob
from collections import defaultdict

CORPUS_DIR = os.environ.get("VOYNICH_CORPUS", os.path.dirname(os.path.abspath(__file__)))

LOCUS_RE = re.compile(r"^<(f\d+[rv]\d*)\.([^;>]+);([A-Z])>\s*(.*)$")
BRACE_RE = re.compile(r"\{[^}]*\}")
INTRAWORD_BRACE_RE = re.compile(r"\{\.\}|\{&[A-Za-z][A-Za-z']*\}")  # {.} and {&letters} ligatures: part of the word, not a separator
STRIP_CHARS = "!*&, \t\r\n"

def corpus_files():
    """All folio transcription files in canonical manuscript order."""
    files = glob.glob(os.path.join(CORPUS_DIR, "f*.txt"))
    def key(p):
        b = os.path.basename(p)
        m = re.match(r"f(\d+)([rv])(\d*)", b)
        if not m:
            return (9999, "z", 99, b)
        return (int(m.group(1)), m.group(2), int(m.group(3) or 0), b)
    return sorted(files, key=key)

def folio_file(folio):
    """Path to a folio's file. Accepts 'f4v', 'f04v', 'f004v', '4v', 'f72r2'."""
    f = folio.lower().lstrip("f")
    m = re.match(r"(\d+)([rv])(\d*)$", f)
    if not m:
        raise ValueError(f"Invalid folio specifier: {folio!r}")
    num, side, panel = m.groups()
    name = f"f{int(num):03d}{side}{panel}.txt"
    path = os.path.join(CORPUS_DIR, name)
    if not os.path.exists(path):
        # Fallback: unpadded / combined files (e.g. f85v_f86r.txt)
        cands = [p for p in corpus_files()
                 if re.search(rf"f0*{int(num)}{side}{panel or ''}(\.|_)", os.path.basename(p))]
        if cands:
            return cands[0]
        raise FileNotFoundError(f"No corpus file found for {folio} ({name})")
    return path

def folio_id_of(path):
    """'f004v.txt' -> 'f4v' (EVA short form as used in locus tags)."""
    b = os.path.basename(path)
    m = re.match(r"f(\d+)([rv])(\d*)", b)
    return f"f{int(m.group(1))}{m.group(2)}{m.group(3)}" if m else b

_CONTINUATION_RE = re.compile(r"^[A-Za-z0-9!*&,.\-={}\\\s]*$")

def _looks_like_continuation(line):
    """Heuristic: Stolfi token continuation lines consist only of EVA characters,
    delimiters and {...} comments - no whitespace-separated prose outside {...}
    (e.g. editorial notes like 'some copies unreadable.')."""
    if not line.strip():
        return False
    stripped_braces = BRACE_RE.sub("", line)
    if " " in stripped_braces.strip():
        return False
    return bool(_CONTINUATION_RE.match(line))

def iter_locus_lines(path):
    """Yield (folio, locus, transcriptor, text) for each locus line.
    Also handles folios where the text is on the following line, as well as
    multi-line continuations without a repeated locus tag (even when the
    tagged line already contains text)."""
    with open(path, encoding="utf-8", errors="replace") as fh:
        lines = fh.readlines()
    i = 0
    pending = None  # (folio, locus, tr) of the last seen tagged line
    while i < len(lines):
        line = lines[i].rstrip("\r\n")
        m = LOCUS_RE.match(line)
        if m:
            folio, locus, tr, text = m.groups()
            if not text.strip():
                # Format variant: text on the next line (no tag, no comment)
                j = i + 1
                while j < len(lines):
                    nxt = lines[j].rstrip("\r\n")
                    if nxt.strip() and not nxt.startswith("#") and not LOCUS_RE.match(nxt):
                        text = nxt.strip()
                        i = j
                        break
                    if LOCUS_RE.match(nxt):
                        break
                    j += 1
            pending = (folio, locus, tr)
            yield folio, locus, tr, text
        elif line.strip() and not line.startswith("#") and pending is not None:
            if _looks_like_continuation(line):
                folio, locus, tr = pending
                yield folio, locus, tr, line
            # otherwise: prose/editorial comment -> discard, 'pending' is kept
        i += 1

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

    Stolfi semantics: '-' = end of phrase, '=' = end of paragraph.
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
    '-' (end of phrase), '=' (end of paragraph) or None (no marker).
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
# under "Known limitations" as accepted for single-layer token extraction.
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
    voting, see paragraph_consensus()). Runs keep '*'/'?' placeholder chars
    (illegible/uncertain glyphs, per is_certain()) and are flagged uncertain
    accordingly. Mirrors parseEvaLineRuns() in eva-utils.js.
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
        if t and not all(c in "*?" for c in t):
            if runs:
                boundaries.append(pending or "hard")
            runs.append(t)
            uncertains.append(force_uncertain or pending_uncertain or "*" in t or "?" in t)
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
