#!/usr/bin/env python3
"""Paste tools/engine.src.js into the engine block of index.html.

The block runs from the '/* ===== match engine ===== */' line to 'window.__G=G;'.
  python3 tools/sync_engine.py          # write index.html
  python3 tools/sync_engine.py --check  # exit 1 if they differ
"""
import os, sys
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
page, src = os.path.join(root, 'index.html'), os.path.join(root, 'tools', 'engine.src.js')
START, END = '/* ================= match engine ================= */', 'window.__G=G;'
html, eng = open(page, encoding='utf-8').read(), open(src, encoding='utf-8').read().rstrip('\n')
a, b = html.find(START), html.find(END)
if a < 0 or b < 0 or not eng.startswith(START) or not eng.endswith(END):
    sys.exit('engine block markers not found')
new = html[:a] + eng + html[b + len(END):]
if '--check' in sys.argv:
    if new != html:
        sys.exit('index.html engine block differs from tools/engine.src.js: run python3 tools/sync_engine.py')
    print('in sync')
else:
    open(page, 'w', encoding='utf-8').write(new)
    print('index.html updated' if new != html else 'already in sync')
