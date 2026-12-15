# QC Gate — lake-nyos

**Verdict: PASS** — lake-nyos.mp4
Durasi 86.0 dtk, 720x1280, loudness -13.83 LUFS (target -14.0)

## FAIL (tidak ada)
- (tidak ada)

## WARN
- video-qc-gate WARN: motion spikes at 6.2s, 9.3s, 73.5s, 76.8s (ok if transition/impact/source dolly; else jitter)
- video-qc-gate FAIL->WARN (kalibrasi baseline): audio is noise-like (hiss/white-noise character) at seconds [0, 1, 4, 5, 8, 10, 25, 27, 28, 30] - use real licensed samples, not synthesised noise
- video-qc-gate FAIL->WARN (kalibrasi baseline): harsh high-frequency energy at seconds [4, 61, 73] (ear-piercing)

## Angka kunci
- Jeda diam >= 2 dtk di -45 dB: 0 (terpanjang 0 dtk)
- Speech coverage (Silero VAD): 80.3% (69.1 dtk)
- Shot (PySceneDetect): 0 shot, 0 shot > 12 dtk
- Story.js hujan di interior: PASS
- CLIP hujan-di-dalam: PASS

Detail lengkap: qc_report.json
