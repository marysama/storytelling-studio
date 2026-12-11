# Episode 1 "Don't Answer the Well" — Laporan Produksi (11 Des 2026)

## File final
- `ep01-dont-answer-the-well.mp4` — 46,87 MB, 170,00 detik (2:50), 720x1280 @30fps
  (preset 720 yang sudah terukur; target 1080x1920 tidak dipakai), H.264 + AAC stereo
- `qa_sheet.jpg` — QA sheet dari finish-qc
- `captions.srt` + `captions.ass` — 21 cue, subtitle dibakar ke video (ASS, PlayRes 720x1280)

## Verifikasi (ffprobe/ffmpeg, file final v2)
- Durasi 170,000 dtk; 5100 frame tepat; 0 span black/freeze
- Audio: mean -21,9 dB, max -1,1 dB; loudness terpadu -16,6 LUFS (target loudnorm -14)
- Segmen audio: ketukan hook -1,3 dB; dialog nenek -1,6 dB; jeda diam -91 dB;
  ketukan ketiga -1,4 dB; "Is that you?" -2,3 dB
- Subtitle: ke-21 cue dicek per titik tengah — semua tampil, posisi bawah-tengah,
  ukuran terbaca, maks 2 baris; cue "Is that you?" yang hilang di v1 kini tampil

## Waktu GitHub Actions (WIB, 11 Des 2026)
- Stills ronde 1: run 48681112093, sukses ~1 mnt
- Stills ronde 2: run 48681610694, sukses
- Voice-full (Chatterbox Turbo): 3x gagal lalu sukses run 48682836475 (~4 mnt generate)
- Voice+timing: run 48683599490, sukses ~1 mnt
- Captions: 2x gagal lalu sukses run 48684011067; re-run 48687272804 sukses
- Render matrix 14 shot: run 48684084186, 00:43:31–00:53:38 (~10 mnt dinding)
- Finish+QC v1: run 48685571297, sukses ~3 mnt (subtitle rusak — lihat bawah)
- Finish+QC v2: run 48687357788, 01:06:17–01:09:20 (~3 mnt)

## Perbaikan stills yang diterapkan (dicek di stills ronde 2)
- Koridor: preset cahaya khusus `corridor` (hemi 0,75) + kamera lebih dekat — Mia terbaca
- Beam senter: opacity kerucut 0,16→0,30, radius minimum, spot dikecilkan — pool cahaya di sumur terlihat
- Sumur: fog rain-night 50→85, fog overlay 0,16→0,10, hujan 0,5→0,4 — masih terang tapi batu terbaca
- Framing: headman/warning/answer/morning ditarik mundur + FOV naik — ibu/ayah/Mia tidak lagi terpotong tepi
- Interior golden: oranye dikurangi (sun, fog, gain, sat 1,08→1,0) — dinding kini krem, masih hangat
- Bambu: rumpun daun memanjang + miring acak — kurang lollipop

## Masalah yang ditemui & diperbaiki (dari log nyata)
1. Voice-full: ref ayah/ibu/kepala desa <5 dtk → Chatterbox menolak; ref di-tile ke ~7,5–11 dtk
2. Voice-full: `ta.save` butuh Tensor, bukan numpy float32
3. Voice-full: runner tidak punya ffmpeg → install ffmpeg di workflow (juga voice-timing)
4. GITHUB_TOKEN ditolak push (403) → `permissions: contents: write` di workflow; voice.mp3/mix.mp3 sempat di-push via API
5. captions.py: phrases.json itu dict `{phrases:[...]}`, kunci waktu `s`/`e` (bug laten scaffold)
6. Finish v1: filter `subtitles` dari .srt memakai PlayRes default 384x288 → teks raksasa di atas frame
   dan cue "Is that you?" hilang → captions.py kini menulis .ass eksplisit PlayRes 720x1280, finish bakar .ass

## Kekurangan jujur
- Engine ini TIDAK punya lip-sync berbasis audio: mulut karakter hanya ikut ekspresi
  (talk/neutral/dll), bukan bentuk kata dari voice. Dialog terdengar sinkron kasar
  dengan gerakan karena penempatan per shot, bukan sinkron bibir.
- Timing caption dari silence-align (cost 0,94), bukan faster-whisper word timestamps
  (whisper tidak menghasilkan word timing di run ini) — tapi frasa cocok dengan
  line-timings hasil generate (dicek per cue).
- Loudness -16,6 LUFS, bukan -14 (dialog jarang + banyak hening; loudnorm LRA 7).
- Audio keluar 96 kHz (loudnorm), bukan 48 kHz — valid, tapi tidak standar.
- Suara clone dari ref Kokoro (output Apache-2.0, pitch-shift), bukan rekaman
  nenek/anak asli — umur suara tetap batas Kokoro; Chatterbox hanya menambah naturalitas.
- Generasi Chatterbox non-deterministik: durasi baris berubah tiap run (mis. l01 3,36→2,84 dtk).
- Tutup sumur masih bagian paling terang di shot sumur (pool senter); interior masih hangat;
  di shot morning boneka kelinci di kursi keempat tampak menempel di dada ayah (kursi terhalang ayah).
- Target 1080x1920 belum dicoba — render ini preset 720 sesuai keputusan.

## Tidak dikerjakan
- Episode 2–5 tidak dimulai.
