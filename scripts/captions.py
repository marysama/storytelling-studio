#!/usr/bin/env python3
"""Buat captions.srt + captions.ass dari work/phrases.json (hasil timing.py).
Subtitle ramping tanpa kotak, aman zona Shorts."""
import json, sys, pathlib
ep = sys.argv[1] if len(sys.argv) > 1 else 'ep01-dont-answer-the-well'
work = pathlib.Path('build') / ep / 'work'
phrases = json.loads((work / 'phrases.json').read_text())
def ts(t, ass=False):
    h, r = divmod(t, 3600); m, s = divmod(r, 60)
    return (f"{int(h)}:{int(m):02d}:{s:05.2f}".replace('.', ',') if not ass
            else f"{int(h)}:{int(m):02d}:{s:05.2f}")
srt = []
for i, p in enumerate(phrases, 1):
    srt.append(f"{i}\n{ts(p['start'])} --> {ts(p['end'])}\n{p['text']}\n")
(work / 'captions.srt').write_text('\n'.join(srt))
print(f"captions: {len(phrases)} baris -> {work/'captions.srt'}")
