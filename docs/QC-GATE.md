# QC Gate Otomatis — Storytelling Studio

Satu jalan: setiap MP4 final dicek otomatis sebelum publish. Tidak ada
render ulang untuk QC; QC jalan di file yang sudah jadi, di GitHub Actions.

## Repo QC yang dipakai

| Repo | Lisensi | Yang dicek |
| --- | --- | --- |
| `avqa` 0.1.0 — github.com/operatranscend/avqa | MIT | audio ada, silence gaps, loudness LUFS, true peak, black frames |
| `video-qc-gate` 0.1.1 — github.com/emreertekin/video-qc-gate | MIT | motion optical-flow (static stretch), jitter, near-black, colour jump, loudness, noise-like audio, OCR |
| Silero VAD 6.3 — github.com/snakers4/silero-vad | MIT | speech coverage % (detik berdialog / total durasi) |
| PySceneDetect 0.7.4 — github.com/Breakthrough/PySceneDetect | BSD-3 | daftar scene + durasi tiap shot |
| CLIP zero-shot — github.com/mlfoundations/open_clip (MIT) | MIT | WARN-only: "hujan di dalam ruangan" di frame interior |

Tidak ada repo siap pakai untuk "hujan di interior" atau "suara anak
kecil". Yang pertama diatasi dua lapis (cek `story.js` + CLIP WARN-only);
yang kedua hanya bisa diukur speech coverage-nya — umur suara tetap
cek telinga manusia.

## Threshold (terkalibrasi dari baseline video referensi)

Baseline: `goals/animated-storytelling-channel/files/qc-gate-baseline-referensi-2026-12-11.md`
— video referensi 138,6 dtk: 0 jeda diam ≥0,5 dtk, loudness −13,68 LUFS,
44 cut (rata-rata shot 3,1 dtk), 0 black/freeze. Tapi referensi sendiri
kena FAIL static stretch (3x) dan true peak −0,4 di kedua tool — jadi:

- **FAIL:** jeda diam ≥ 2 dtk di −45 dB (di luar intro/outro).
- **FAIL:** loudness selisih > 1,0 LUFS dari target −14.
- **FAIL:** true peak > −0,3 dBTP.
- **FAIL:** `story.js` memanggil efek hujan di shot interior.
- **FAIL:** video-qc-gate FAIL lain (mis. pix_fmt bukan yuv420p).
- **WARN:** true peak > −1,0 dBTP; static stretch; noise-like / harsh HF
  (SFX hujan/angin bisa false positive); shot > 12 dtk; speech
  coverage < 20%.
- **PASS:** resolusi 720×1280 (preset kita); avqa silence-pattern hanya
  dicatat, bukan gate (tidak andal untuk konten bermusik).

## Cara jalan

```bash
# Lokal (butuh ffmpeg + pip install avqa video-qc-gate scenedetect silero-vad)
python3 scripts/qc-auto.py path/ke/episode.mp4 --episode ep01-dont-answer-the-well --out qc-out
# Keluar 0 = PASS, 1 = FAIL. Hasil: qc-out/qc_report.md + qc_report.json
```

## GitHub Actions

- **Workflow `QC Gate (otomatis)`** (`.github/workflows/qc.yml`):
  dispatch manual dengan `finish_run_id` — unduh artifact
  `final-<episode>` dari run Finish + QC, jalankan `scripts/qc-auto.py`,
  upload artifact `qc-<episode>` (retensi 30 hari).
- **Workflow `Finish + QC`** (`.github/workflows/finish-qc.yml`): habis
  encode langsung menjalankan QC gate yang sama, dan artifact final
  menyertakan `qc_report.md/json`. Encode juga diperbaiki: filter
  `scale=in_range=full:out_range=tv` supaya pix_fmt jadi yuv420p
  (bukan yuvj420p).

## Hasil QC Episode 1 (11 Des 2026, MP4 final yang sudah ada)

Verdict **FAIL** — lokal dan artifact Actions `qc-ep01-dont-answer-the-well`:

- FAIL loudness −16,73 LUFS (target −14, selisih −2,73).
- FAIL video-qc-gate: pix_fmt yuvj420p (harus yuv420p) — sudah diperbaiki
  di `finish-qc.yml` untuk episode berikutnya, tapi MP4 Ep1 yang sudah
  ada tetap yuvj420p.
- FAIL 8 jeda diam ≥ 2 dtk di −45 dB, terpanjang 12,17 dtk (8,6–20,7 dtk;
  79,7–90,0 dtk ±10 dtk; 142,1–164,0 dtk ±22 dtk) — ini yang user
  rasakan sebagai "banyak hal gaada percakapan".
- Speech coverage (Silero VAD) hanya **12,2%** (20,7 dtk dialog dari
  170 dtk). Bandingkan video referensi: **92,2%** (127,9 dtk dari
  138,6 dtk). Target episode dialog: naikkan jauh di atas 12% — patokan
  referensi 92% itu narasi padat; episode film-dialog realistisnya
  40–60%+.
- WARN static stretch 6–8, 19–23, 32–37 dtk; noise-like / harsh HF di
  detik hujan (SFX); true peak −0,99 dBTP; 5 shot > 12 dtk (mulai 6, 20,
  34, 90, 150 dtk); PySceneDetect 24 shot (storyboard 14 shot).
- Cek `story.js` hujan-di-interior: PASS (rain hanya di shot exterior;
  "hujan di dalam rumah" yang terlihat kemungkinan hujan lewat jendela
  atau staging, bukan efek rain() di shot interior).
- CLIP hujan-di-dalam: **PASS di Actions** (43 frame dicek, 0 frame
  "hujan di dalam ruangan") — awalnya skip karena torchvision tidak
  cocok dengan torch CPU; diperbaiki dengan install torchvision dari
  index CPU PyTorch. Run QC Actions final:
  https://github.com/marysama/storytelling-studio/actions/runs/48709984219
  (artifact `qc-ep01-dont-answer-the-well`, 224 KB, berisi
  `qc_report.md/json` + `qa_sheet.jpg`). Laporan tersimpan juga di
  `docs/qc-ep01-2026-12-11.md/json`.
- Catatan perjalanan: run QC pertama (48709000446) menghasilkan laporan
  palsu (durasi 0, "tidak ada audio") karena path MP4 di artifact
  ditebak salah — diperbaiki dengan `find` MP4 + guard file-tidak-ada
  di `qc-auto.py`.
