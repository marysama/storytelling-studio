#!/usr/bin/env python3
"""Buat captions.srt + captions.ass dari work/phrases.json (hasil timing.py).
Subtitle ramping tanpa kotak, aman zona Shorts."""
import json, sys, pathlib
ep = sys.argv[1] if len(sys.argv) > 1 else 'ep01-dont-answer-the-well'
# 1) hasil timing di build/ (fresh run) atau 2) yang sudah di-commit di episodes/
work = pathlib.Path('build') / ep / 'work'
if not (work / 'phrases.json').exists():
    work = pathlib.Path('episodes') / ep / 'work'
data = json.loads((work / 'phrases.json').read_text())
# timing.py menulis dict {"phrases": [...], ...}; terima juga list polos.
phrases = data["phrases"] if isinstance(data, dict) else data
def ts(t, ass=False):
    h, r = divmod(t, 3600); m, s = divmod(r, 60)
    return (f"{int(h)}:{int(m):02d}:{s:05.2f}".replace('.', ',') if not ass
            else f"{int(h)}:{int(m):02d}:{s:05.2f}")
srt = []
for i, p in enumerate(phrases, 1):
    # timing.py menulis kunci 's'/'e' (bukan 'start'/'end')
    s0, e0 = p.get('s', p.get('start')), p.get('e', p.get('end'))
    srt.append(f"{i}\n{ts(s0)} --> {ts(e0)}\n{p['text']}\n")
text = '\n'.join(srt)
# tulis ke build/ (artifact) dan ke repo (finish-qc membakarnya ke MP4)
build_cap = pathlib.Path('build') / ep / 'work' / 'captions.srt'
build_cap.parent.mkdir(parents=True, exist_ok=True)
build_cap.write_text(text)
repo_cap = pathlib.Path('episodes') / ep / 'captions.srt'
repo_cap.write_text(text)
print(f"captions: {len(phrases)} baris -> {build_cap} + {repo_cap}")
