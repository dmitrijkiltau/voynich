"""Repository paths shared by the word-order test packages of 2026-11-23/24.

Packages: head_removal_test, word_codebook_test, copy_mechanism_test, slot_dependency_test,
line_order_model_test, section_replication_test. Import this module first: it puts the toolkits on
`sys.path` (stolfi, hapax_name_test, zipf_reference, reference_texts, head_removal) and points the
consensus loader at `workfiles/`.

Output lock: every measurement is meant to run once. `out_path()` refuses to overwrite an existing
result file; to reproduce a run, set `VOYNICH_REPRO_OUT=<folder>`, the results are then written
to `<folder>/<package>/...` and the frozen files stay untouched.
"""
import os, sys

T = os.path.dirname(os.path.abspath(__file__))             # scripts/hypothesis_tests
ROOT = os.path.dirname(os.path.dirname(T))                 # repository root
WORKFILES = os.path.join(ROOT, 'workfiles')                # voynich_konsens.tsv, layers, voynich_folio_meta.json
CORPORA = os.path.join(ROOT, 'reference_corpora')          # downloaded, git-ignored (AGENTS.md)
AUDIT_TOOLS = os.path.join(ROOT, 'scripts', 'audit_tools')           # stolfi.py, hapax_name_test.py
ZIPF_VALIDATION = os.path.join(ROOT, 'scripts', 'zipf_validation')   # zipf_reference.py, reference_texts.py
FOLIO_META = os.path.join(WORKFILES, 'voynich_folio_meta.json')

os.environ.setdefault('VOYNICH_DATA', WORKFILES)           # read by stolfi._find_data_dir()
for _d in (os.path.join(T, 'head_removal_test'), AUDIT_TOOLS, ZIPF_VALIDATION):
    if _d not in sys.path:
        sys.path.insert(0, _d)


def _repro_dir():
    return os.environ.get('VOYNICH_REPRO_OUT')


def out_path(here, name):
    """Where a script writes `name`: next to the script, or under VOYNICH_REPRO_OUT (never over a frozen file)."""
    out = _repro_dir()
    if out:
        folder = os.path.join(out, os.path.relpath(here, T))
        os.makedirs(folder, exist_ok=True)
        return os.path.join(folder, name)
    path = os.path.join(here, name)
    if os.path.exists(path):
        raise SystemExit(f'{path} exists (frozen result). To reproduce, set VOYNICH_REPRO_OUT=<folder> and run again.')
    return path


def in_path(here, name):
    """A result file to read: the reproduction (if VOYNICH_REPRO_OUT holds one), else the frozen file."""
    out = _repro_dir()
    if out:
        path = os.path.join(out, os.path.relpath(here, T), name)
        if os.path.exists(path):
            return path
    return os.path.join(here, name)


def load_lib(package, script='run_test.py'):
    """Namespace of another package's runner with its final `main()` call removed (functions and constants only)."""
    path = os.path.join(T, package, script)
    with open(path, encoding='utf-8') as fh:
        src = fh.read().replace('\nmain()\n', '\n')
    ns = {'__file__': path}
    exec(compile(src, path, 'exec'), ns)
    return ns
