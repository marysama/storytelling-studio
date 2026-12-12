# Revisi Episode 1 "Don't Answer the Well" — Laporan (11 Des 2026)

## Hasil akhir: QC PASS
- MP4 final v5: 170,00 dtk (2:50), 720x1280 @30fps, H.264 + AAC 48 kHz, 44,99 MB
- Loudness -14,16 LUFS (target -14) — dua-pass loudnorm di finish-qc.yml
- Speech coverage 55,8% (94,9 dtk) — dari 12,2% di versi awal
- Jeda diam >= 2 dtk: 0 (versi awal: 8, terpanjang 12,17 dtk)
- 98 cue subtitle terbakar (.ass PlayRes 720x1280)
- Hujan di interior: PASS (cek story.js + CLIP)
- Run Finish + QC: https://github.com/marysama/storytelling-studio/actions/runs/48722961108
- Render matrix (frame, tidak berubah di v5): run 48716968117

## Yang diubah (commit 66e6df0c, b7a0a9be, 9803baae)
1. Dialog 11 -> 56 baris (314 kata), tiap shot ada dialog/aksi. Voice Chatterbox
   Turbo, tempo natural, tanpa pengarahan intonasi manual. Master design
   default kit + lighting mencekam dijaga.
2. Hujan: rain FX dihapus dari shot hook (interior) — hujan hanya eksterior
   (headman, flashlight, well, cliff) dan hanya terdengar lewat audio di dalam
   rumah. Gain hujan 0,05 -> 0,035, lowpass 4500 -> 3200 Hz.
3. Loudness: finish-qc.yml memakai loudnorm dua-pass (ukur mix, terapkan
   measured_* + linear=true) + -ar 48000. Single-pass lama hanya -16,6 LUFS.
4. Jeda diam: tiga putaran kejar-kejaran start baris gagal (v2 2,05 dtk,
   v3 2,43+2,51 dtk, v4 2,09+2,63 dtk) karena Chatterbox me-re-roll durasi
   tiap run. Perbaikan struktural v5: bed ambience room-tone/angin kontinu
   RMS -40 dBFS di seluruh 170 dtk (level ambience film yang wajar,
   didokumentasikan di voice_full.py) + penempatan adaptif
   max(start rencana, akhir baris sebelumnya + 0,25 dtk) + l20/l52 dirapatkan.
   Aturan tarik-ke-awal-shot sempat dicoba dan dibatalkan: simulasi membuktikan
   itu mengompres dialog ke depan shot dan membuka jeda 6 dtk di akhir shot.

## Sisa WARN (bukan FAIL, dicatat jujur)
- Static stretch 5-7, 19-23, 32-37 dtk (shot terasa foto) — butuh camera move /
  parallax / living-still layers di revisi visual berikutnya.
- Noise-like / harsh HF di detik hujan (SFX sintetis) — ganti SFX hujan
  sintetis dengan sampel berlisensi bila mau hilang.
- 5 shot > 12 dtk; motion spikes di transisi/ketukan (wajar).
- Lip-sync berbasis audio TETAP belum ada (mulut ikut ekspresi, bukan bentuk kata).

## Ep2-5 tidak dimulai.
