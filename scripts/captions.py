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
# ASS eksplisit: filter subtitles (SRT->ASS otomatis) memakai PlayRes default
# 384x288 sehingga FontSize/MarginV diskalakan ~4,4x — subtitle jadi raksasa di
# atas frame dan satu cue pendek ("Is that you?") hilang. ASS ini PlayRes-nya
# 720x1280, jadi ukuran/margin persis piksel output. finish-qc memakai .ass.
ass_lines = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 720", "PlayResY: 1280",
             "ScaledBorderAndShadow: yes", "",
             "[V4+ Styles]",
             "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
             "Style: Default,DejaVu Sans,40,&H00FFFFFF,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,2,0,2,40,40,170,1", "",
             "[Events]",
             "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
for p in phrases:
    s0, e0 = p.get('s', p.get('start')), p.get('e', p.get('end'))
    ass_lines.append(f"Dialogue: 0,{ts(s0, True)},{ts(e0, True)},Default,,0,0,0,,{p['text']}")
ass_text = '\n'.join(ass_lines) + '\n'
build_ass = pathlib.Path('build') / ep / 'work' / 'captions.ass'
build_ass.write_text(ass_text)
repo_ass = pathlib.Path('episodes') / ep / 'captions.ass'
repo_ass.write_text(ass_text)
print(f"captions: {len(phrases)} baris -> {build_cap} + {repo_cap} + {repo_ass} (.ass)")
