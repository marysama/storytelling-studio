# REPO-PLAN — Otomasi Storytelling di GitHub Actions

Tanggal: 2026-12-10. Status: scaffold lokal, **belum push** —
menunggu token GitHub user. Tidak ada kredensial di repo ini.

## Kenapa repo ini ada

Visual kit Drive sudah lolos >90% ekspektasi user, tapi render lokal
±12 dtk/frame: episode 2:50 (5.100 frame) ≈ **17 jam** di mesin agent
(RAM 7,8 GB, tanpa GPU). Itu blocker jadwal 2 video/hari dan bikin
agent kerja keras menunggu CPU. Solusi: pindahkan semua kerja mesin
ke GitHub Actions repo publik (runner standar gratis tanpa batas
menit, 4 vCPU/16 GB), fan-out paralel per shot. Agent tetap menulis
cerita/shot dan menilai QC — beban mikir memang tugas agent, beban
menunggu yang dibuang.

## Workflow dan beban yang dipangkas

| Workflow | Isi | Beban agent yang hilang |
|---|---|---|
| `stills.yml` | Still tengah tiap shot + contact sheet; otomatis saat story.js/engine berubah | Render still manual + sheet; gerbang bukti jalan sendiri tiap push |
| `render.yml` | Matrix 1 job per shot (dari SHOTS di story.js), artifact frame per shot, timeout 350 mnt/job | 17 jam render berurutan → ~1–2 jam dinding paralel, mesin agent bebas |
| `voice-timing.yml` | faster-whisper word timing dari voice.mp3 + script.txt → words/phrases.json | Transkripsi + alignment manual per episode |
| `captions.yml` | phrases.json → captions.srt ramping aman zona Shorts | Menyusun subtitle baris per baris |
| `finish-qc.yml` | Unduh artifact frame, encode MP4, loudnorm −14 LUFS, black/freeze detect, QA sheet | Encode + QC manual; file final + bukti QC jadi artifact |
| `upload-schedule.yml` | Placeholder aman: tanpa secret = berhenti, tidak mengunggah | Nanti: upload terjadwal 2x/hari tanpa agent bangun |
| `analytics-weekly.yml` | Laporan mingguan terjadwal (Senin 09:00 WIB), placeholder data | Nanti: rekap views/retention/subs otomatis |

Semua workflow: setup Node 22 + Python 3.12, cache npm/pip dan
browser Playwright, `scripts/prepare-episode.sh` menyiapkan engine +
three.js r160 + toon base mromidev (MIT) persis seperti setup lokal
yang terbukti jalan.

## Batas gratisan (jujur)

- **Repo publik**: runner standar gratis tanpa batas menit. Harga
  yang dibayar: engine + story terbuka dilihat orang. Engine memang
  turunan MIT; story kita yang jadi publik. Keputusan user.
- **Repo privat**: hanya ~2.000 menit/bulan — tidak cukup untuk
  render kita. Karena itu scaffold ini dirancang untuk publik.
- Satu job maksimal 6 jam; render per shot jauh di bawah itu
  (shot terpanjang ~600 frame ≈ 2 jam di kecepatan lokal, runner
  GitHub lebih besar). Matrix maksimal 256 job, kita pakai 14.
- Artifact retention dibatasi (7–14 hari render/final) supaya storage
  gratis tidak jebol; unduh final segera setelah finish.
- Actions bukan GPU: kecepatan per frame mirip CPU biasa. Keuntungan
  kita murni paralelisme + mesin lebih besar + gratis.
- Upload/analytics butuh OAuth YouTube/Facebook oleh user sendiri;
  token disimpan sebagai Actions Secrets, tidak pernah masuk repo.
  Facebook Reels API dilaporkan membatasi 3–90 detik — video kita
  2:00–2:50, rute Page-video harus diuji saat akun terhubung.

## Yang tetap kerja agent (tidak dipangkas)

Cerita, dialog, shot plan, cast/set per cerita, pengarahan voice,
SFX, penilaian still/QC, keputusan format lanjut/berhenti dari
analytics. Itu inti kemitraan; repo ini membuang kerja mesinnya saja
supaya project panjang umur selagi gratisan.

## Langkah setelah token user masuk

1. Buat repo publik, push scaffold ini.
2. Jalankan workflow Stills untuk ep01 — bukti pipa jalan di Actions.
3. Klip bukti pendek lewat Render (step preview) + Finish/QC.
4. Baru render episode penuh per shot.
