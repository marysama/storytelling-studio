#!/usr/bin/env python3
"""Mix fetched CC0 SFX into 3s proof track; synth ratchet clicks fallback
if fetch failed (labelled in manifest, never passed off as recording)."""
import pathlib, subprocess, sys
sfx = pathlib.Path(sys.argv[1]); out = sys.argv[2]
ratchet = sfx / "ratchet.mp3"
if ratchet.exists():
    subprocess.run(["ffmpeg", "-y", "-i", str(ratchet), "-t", "3",
                    "-af", "loudnorm=I=-16:TP=-1.5", out], check=True)
    print("audio: CC0 ratchet recording")
else:
    # procedural clicks fallback
    subprocess.run(["ffmpeg", "-y", "-f", "lavfi", "-i",
                    "aevalsrc='0.6*exp(-mod(t,0.25)*60)*sin(2*PI*2400*t)':s=48000:d=3",
                    "-af", "loudnorm=I=-16:TP=-1.5", out], check=True)
    print("audio: SYNTH fallback clicks (CC0 fetch failed)")
