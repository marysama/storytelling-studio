# QC Gate — yoro-fish-rain-v2

**Verdict: PASS** — yoro-fish-rain-v2.mp4
Durasi 80.0 dtk, 720x1280, loudness -14.13 LUFS (target -14.0)

## FAIL (tidak ada)
- (tidak ada)

## WARN
- video-qc-gate WARN: motion spikes at 15.8s, 22.3s, 46.5s, 63.5s (ok if transition/impact/source dolly; else jitter)
- video-qc-gate FAIL->WARN (kalibrasi baseline): audio is noise-like (hiss/white-noise character) at seconds [9, 10, 11, 12, 21, 24, 27, 30, 37, 38] - use real licensed samples, not synthesised noise
- 2 shot > 12 dtk: [0.0, 63.47]

## Angka kunci
- Jeda diam >= 2 dtk di -45 dB: 0 (terpanjang 0 dtk)
- Speech coverage (Silero VAD): 64.9% (51.9 dtk)
- Shot (PySceneDetect): 8 shot, 2 shot > 12 dtk
- Story.js hujan di interior: PASS
- CLIP hujan-di-dalam: PASS

Detail lengkap: qc_report.json
