#!/usr/bin/env python3
"""Public-surface time zone ban (#11666): public docs never show the Taipei time zone.

Public times are UTC (or US Pacific). Scans public content sources and, when present, the built
output for Taipei / TPE / UTC+8 / +08:00 style markers. Exit 1 with file:line per hit, 0 when clean.

  python3 scripts/tz_ban_check.py            # default public roots under the repo
  python3 scripts/tz_ban_check.py PATH...    # explicit files or directories
  python3 scripts/tz_ban_check.py --selftest # the eval: a dirty sample must fail, a clean one pass

Internal-only files (site-nimbus/test, openspec, migration notes) are not in the default roots.
"""
import os
import re
import sys

PATTERN = re.compile(
    r"(?i)(?<![A-Za-z0-9])TPE(?![A-Za-z0-9])|taipei|[台臺]北"
    r"|taiwan(?:ese)?\s+(?:standard\s+)?time"
    r"|(?:UTC|GMT)\s*[+＋]\s*0?8(?![0-9])|[+＋]08:?00(?![0-9])"
)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_ROOTS = [
    "docs", "docs-api", "blog", "static", "functions",
    "site-nimbus/src/content", "site-nimbus/src/articles", "site-nimbus/dist",
]
SKIP_DIRS = {"node_modules", ".git", ".astro"}
TEXT_EXT = {".md", ".mdx", ".html", ".json", ".txt", ".xml", ".js", ".mjs", ".ts", ".tsx", ".css", ".yml", ".yaml", ".svg", ".astro", ".csv", ".webmanifest"}


def scan_text(name, text):
    return [(name, i, line.strip()[:160]) for i, line in enumerate(text.splitlines(), 1) if PATTERN.search(line)]


def scan_paths(paths):
    hits = []
    for base in paths:
        files = []
        if os.path.isfile(base):
            files.append(base)
        else:
            for d, dirs, names in os.walk(base):
                dirs[:] = [x for x in dirs if x not in SKIP_DIRS]
                files += [os.path.join(d, n) for n in names if os.path.splitext(n)[1].lower() in TEXT_EXT]
        for f in files:
            with open(f, encoding="utf-8", errors="replace") as fh:
                hits += scan_text(os.path.relpath(f, ROOT) if f.startswith(ROOT) else f, fh.read())
    return hits


def selftest():
    bad = ["Updated 10:46 TPE", "TZ=Asia/Taipei", '"dateModified": "2026-10-06T14:59:11+08:00"', "台北時間", "UTC+8", "Taiwan time"]
    good = ["Updated 10:46 UTC", '"dateModified": "2026-10-06T06:59:11Z"', "Pacific (PT)", "STPE1 chip", "2026-10-06T14:59:11-08:00"]
    ok = True
    for s in bad:
        failed = bool(scan_text("sample", s))
        print(("FAIL(expected)  " if failed else "PASSED(WRONG)  ") + s)
        ok &= failed
    for s in good:
        clean = not scan_text("sample", s)
        print(("PASS(expected)  " if clean else "FAILED(WRONG)  ") + s)
        ok &= clean
    print("selftest " + ("ok" if ok else "BROKEN"))
    return 0 if ok else 1


def main(argv):
    if "--selftest" in argv:
        return selftest()
    paths = argv or [os.path.join(ROOT, r) for r in DEFAULT_ROOTS if os.path.exists(os.path.join(ROOT, r))]
    hits = scan_paths(paths)
    for f, n, t in hits:
        print(f"{f}:{n}: {t}")
    print(f"tz_ban_check: {len(hits)} hit(s) in {len(paths)} root(s)")
    return 1 if hits else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
