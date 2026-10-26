#!/usr/bin/env python3
"""Shared utilities for the fetch_*.py scripts: throttled download with retry
on errors and a simple progress indicator.

"""
import sys
import time
import urllib.error
import urllib.request

USER_AGENT = "voynich-op1-audit/1.0 (+https://voynich.kiltau.com)"


def fetch(url, timeout=30, retries=3, backoff=2.0):
    """Fetch a URL, with retries on transient errors (backoff in seconds,
    doubling per attempt). Re-raises the last error if all attempts fail."""
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    last_err = None
    for attempt in range(1, retries + 1):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return resp.read()
        except (urllib.error.URLError, urllib.error.HTTPError) as e:
            last_err = e
            if attempt < retries:
                time.sleep(backoff * attempt)
    raise last_err


def progress(i, n, label, width=32):
    """Single-line progress bar (\\r, no external package needed)."""
    frac = i / n if n else 1.0
    filled = int(width * frac)
    bar = "#" * filled + "-" * (width - filled)
    label = (label[:46] + "...") if len(label) > 49 else label
    sys.stdout.write(f"\r[{bar}] {i:>4d}/{n:<4d}  {label:<49s}")
    sys.stdout.flush()
    if i >= n:
        sys.stdout.write("\n")


def throttled_batch(items, fn, delay=0.4, label_fn=str):
    """Call fn(item) for each item, with a delay between requests (throttling)
    and a progress display. Errors are collected, not raised immediately - a
    single failed download does not abort the rest of the run. Returns a list
    of fn results (None on error, same order as items)."""
    results = []
    errors = []
    n = len(items)
    for i, item in enumerate(items, 1):
        progress(i - 1, n, label_fn(item))
        try:
            results.append(fn(item))
        except Exception as e:  # noqa: BLE001 - collecting errors is intentional here
            errors.append((label_fn(item), str(e)))
            results.append(None)
        if i < n:
            time.sleep(delay)
    progress(n, n, "done")
    if errors:
        print(f"\n{len(errors)} errors during download:", file=sys.stderr)
        for label, err in errors:
            print(f"  {label}: {err}", file=sys.stderr)
    return results
