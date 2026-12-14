#!/usr/bin/env python3
"""QA motion gate — implementasi sendiri, konsep diadopsi dari
StyleRicksClipskit (MIT, lihat THIRD_PARTY_NOTICES.md).

Ukur gerak frame-per-frame dari preview/render sebelum render penuh:
berapa persen frame yang bergerak, dead stretch terpanjang, dan seberapa
sering komposisi berubah. Ambang kita lebih lunak dari target Ricks
karena atmosfer horor/science kita memang lebih lambat, tapi frame mati
berkepanjangan tetap gagal — itu yang bikin penonton swipe.

Usage: python3 scripts/qa_motion.py preview.mp4
Exit 0 kalau lolos, 1 kalau ada FAIL. Butuh ffmpeg + numpy.
"""
import subprocess
import sys

import numpy as np

W, H, FPS = 72, 128, 30


def load_frames(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path,
         "-vf", f"fps={FPS},scale={W}:{H}:flags=area", "-pix_fmt", "gray",
         "-f", "rawvideo", "-"],
        capture_output=True).stdout
    n = len(raw) // (W * H)
    if n < 2:
        print("FAIL  video terlalu pendek / tidak terbaca")
        sys.exit(1)
    return np.frombuffer(raw[:n * W * H], np.uint8).reshape(n, H, W).astype(np.float32)


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    v = load_frames(sys.argv[1])
    diff = np.abs(np.diff(v, axis=0))            # per-pixel |Δ| antar frame
    moving_frac = (diff > 4).mean(axis=(1, 2))  # fraksi piksel bergerak
    mean_diff = diff.mean(axis=(1, 2))
    dead = moving_frac <= 0.002
    runs, r = [], 0
    for x in dead:
        r = r + 1 if x else 0
        runs.append(r)
    # perubahan komposisi: histogram frame ini vs 8 frame lalu
    hist = np.stack([np.histogram(f, 16, (0, 256))[0] for f in v]).astype(np.float32)
    hist /= hist.sum(axis=1, keepdims=True)
    d8 = np.abs(hist[8:] - hist[:-8]).sum(axis=1)
    d1 = np.abs(hist[1:] - hist[:-1]).sum(axis=1)
    events, cuts, i = 0, 0, 0
    while i < len(d8):
        if d8[i] > 0.12:
            j = i
            while j < len(d8) and d8[j] > 0.12:
                j += 1
            seg = d1[i:j + 8]
            cuts += seg.max() / max(seg.sum(), 1e-6) > 0.5
            events += 1
            i = j + 8
        else:
            i += 1
    dur = len(v) / FPS
    checks = [
        ("frame bergerak %", 100 * float((~dead).mean()), ">=", 90),
        ("dead stretch terpanjang (dtk)", max(runs) / FPS, "<=", 1.0),
        ("area bergerak rata-rata %", 100 * float(moving_frac.mean()), ">=", 1.5),
        ("komposisi berubah tiap (dtk)", dur / max(events, 1), "<=", 4.0),
        ("hard cut", float(cuts), "<=", 8),
    ]
    fails = 0
    for name, val, op, tgt in checks:
        good = val >= tgt if op == ">=" else val <= tgt
        fails += not good
        print(f"{'PASS' if good else 'FAIL'}  {name:34s} {val:8.2f}  (target {op} {tgt})")
    print("RESULT:", "PASS" if not fails else
          f"{fails} FAIL — tambah aksi cerita/reaktor/lingkungan hidup/parallax, "
          "bukan cuma kamera digoyang")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
