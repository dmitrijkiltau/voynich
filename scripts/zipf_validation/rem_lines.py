#!/usr/bin/env python3
"""Read ReM CorA-XML files as scribal lines of words (see fetch_rem.py).

Layout of a CorA file: <layoutinfo> lists <line range="t1_d1..t13_d1"> in text order; each <token>
holds one or more <tok_dipl> (the word forms as written). A word divided at a line break has two
<tok_dipl>; the line ranges usually end with the first part and skip the second, which stands at the
start of the following line. A part that no range covers is therefore assigned to the next line.

Two readings of divided words:
  split="as_written"  each part stays on its own line, as on the page (fragments count as words)
  split="joined"      all parts of a corpus word are joined (also parts the scribe wrote apart within
                      one line) and the word counts on the line where it begins
Punctuation tokens are left out. Word forms are the `utf` forms, lower-cased, without the line-end
hyphen; no other normalisation. Excerpts ("extract" in the header) are read as they follow each other.
"""
import xml.etree.ElementTree as ET

HYPHENS = "⸗=-"
SPLITS = ("as_written", "joined")


def header(path):
    """Header fields of a file as a dict (title, genre 'P'/'V'/'U', topic, medium, extract, ...)."""
    root = ET.parse(path).getroot()
    return {c.tag: (c.text or "").strip() for c in root.find("header")}


def read(path, split="as_written"):
    """List of lines (document order), each a list of word strings; lines without a word are dropped."""
    if split not in SPLITS:
        raise ValueError(split)
    root = ET.parse(path).getroot()
    tokens = list(root.iter("token"))
    order = [d.get("id") for t in tokens for d in t.findall("tok_dipl")]
    position = {d: i for i, d in enumerate(order)}
    ranges = root.find("layoutinfo").findall("line")
    line_of = {}
    for n, line in enumerate(ranges):
        ends = line.get("range").split("..")
        for d in order[position[ends[0]]:position[ends[-1]] + 1]:
            line_of[d] = n
    current = 0
    for d in order:                       # a part outside every range starts the line after the last one seen
        if d in line_of:
            current = line_of[d]
        else:
            line_of[d] = min(current + 1, len(ranges) - 1)
    lines = [[] for _ in ranges]
    for t in tokens:
        if t.get("type") == "punc":
            continue
        parts = [(line_of[d.get("id")], (d.get("utf") or "").strip()) for d in t.findall("tok_dipl")]
        if split == "joined" and parts:
            parts = [(parts[0][0], "".join(w.rstrip(HYPHENS) for _, w in parts))]
        for n, w in parts:
            w = w.strip(HYPHENS).lower()
            if any(ch.isalpha() for ch in w):
                lines[n].append(w)
    return [l for l in lines if l]
