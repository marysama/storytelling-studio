# Storytelling Repo — Studio Animasi Shorts

Repo otomasi project storytelling kita: animasi kartun vertikal
(YouTube Shorts + Facebook Reels, di bawah 3 menit), karakter bean-head
2D di dunia 3D painted, dialog full English, tanpa narator.

Tujuannya satu: **mesin yang kerja keras, bukan agent-nya.**
Render, timing, captions, QC, dan laporan jalan di GitHub Actions
(repo publik = runner standar gratis tanpa batas menit), agent tinggal
menulis cerita, menyusun shot, dan menilai hasil.

## Struktur

```
engine/      Engine cartoon-short-kit (three.js, outline tinta, DOF)
tools/       render.mjs, timing.py, sheet.py, finish.sh, setup.sh
scripts/     prepare-episode, shot-matrix, captions, qc
episodes/    Satu folder per episode (story.js, script, voice, mix)
cast/        Cast fixed per cerita
assets/      Asset CC0 + SFX (catat lisensi)
.github/workflows/  Otomasi (lihat REPO-PLAN.md)
```

## Alur produksi

1. Tulis episode di `episodes/<slug>/story.js` + `script.txt`.
2. **Stills dulu** — workflow *Stills* membuat contact sheet. Nilai
   gambarnya sebelum render penuh. Jelek di still = perbaiki di still.
3. Voice + timing — workflow *Voice + timing* dari `voice.mp3` asli.
4. Captions — workflow *Captions* dari hasil timing.
5. **Render** — workflow *Render* fan-out 1 job per shot, paralel.
   Lokal 5.100 frame ≈ 17 jam; di Actions perkiraan 1–2 jam dinding.
6. Finish + QC — gabung frame, loudnorm −14 LUFS, cek black/freeze.
7. Upload terjadwal + analytics mingguan: placeholder aman, aktif
   setelah akun dihubungkan sendiri via OAuth (token = Actions Secret,
   tidak pernah di repo).

## Kredit

- Sistem karakter toon + nilai look: **mromidev**/claude-animated-shorts (MIT)
- Template cartoon-3d-short: **fahniazz**/claude-shorts-skills (MIT)
- Engine: cartoon-short-kit

Lisensi repo ini: MIT (lihat LICENSE).
