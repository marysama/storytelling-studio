# Investigasi skill AI / repo baru untuk kualitas referensi horror (13 Des 2026)

Pertanyaan: apakah storytelling kita butuh skill AI lain (Claude skills)
atau repo baru untuk mencapai kualitas referensi Facebook horror —
pembawaan narasi/intonasi, suasana per tema, POV, SFX/music bed natural
(tidak "note-note"), desain siluet 3D?

## Verdict singkat

**Tidak butuh skill AI lain sebagai fondasi baru. Yang kurang bukan
skill, tapi tiga bahan konkret:**

1. **SFX/ambience rekaman asli berlisensi CC0** (bukan drone nada
   sintetis — itu sumber "note-note" seperti game bounce bola).
2. **Cue sheet audio + ducking sidechain** di workflow finishing
   (SFX persis pada kata, bed dirasakan bukan didengar).
3. **Referensi suara narator + naskah performa** (kalimat pendek, jeda
   sebelum kata kunci) untuk Chatterbox yang sudah jalan di Actions.

Skill Claude yang ada (fahniazz/mromidev cartoon-3d-short) sudah jadi
fondasi kita; skill sound-design lain hanya menambah metode, bukan
kualitas suara. Repo TTS emosi yang lebih kuat (IndexTTS2) tidak jalan
di CPU Actions dan lisensinya khusus. Jadi: **pasang bahan, bukan
numpuk skill.**

## Kesenjangan kita vs referensi (dari fb-horror-patterns.md)

| Aspek referensi | Kondisi kita | Obatnya |
|---|---|---|
| Narator satu suara, tempo pelan konsisten, jeda sebelum kata kunci | Chatterbox Turbo jalan, tapi referensi clone dari Kokoro pitch-shift; emosi dari kalimat pendek | Referensi narator asli berlisensi jelas + naskah performa; A/B CosyVoice3 |
| SFX mengikuti kata, bed rendah ducking, ambience natural | Drone nada sintetis monoton ("note-note"), SFX sintetis kena WARN noise-like | Ambience/SFX rekaman CC0 (Openverse/Freesound) + cue sheet + sidechain ducking ffmpeg |
| Siluet gelap, satu cahaya hangat, POV/close-up, gerak lambat 3D | Sudah direvisi di Bloody Mary v2; shot hook masih terbaca statis | Kamera push-in/parallax lebih terasa + vignette/grain tipis dari three.js yang sudah ada |
| Hook aturan kalimat pertama, benda jangkar, cliffhanger benda | Sudah diterapkan | Disiplin storyboard, bukan repo |
| Loudness -14, jeda diam tengah nol, caption kecil | QC otomatis sudah PASS | Pertahankan gate |

## WAJIB dipasang (menambah kualitas nyata)

### 1. Perpustakaan ambience/SFX rekaman CC0 via Openverse (+ Freesound)
- Openverse API (`api.openverse.org/v1/audio/`) mengindeks Freesound,
  lisensi per item terbaca mesin dan bisa difilter `license=cc0`.
  Contoh nyata: ambience horror CC0 dari Freesound terindeks di sana.
- Freesound katalog CC0 terdalam; filter `license:"Creative Commons 0"`.
  Catatan: API Freesound untuk unduhan orisinal butuh OAuth pengguna dan
  syarat API-nya membatasi pemakaian komersial API itu sendiri — jadi
  jalur aman: temukan via Openverse, unduh dari sumber, catat lisensi
  per file di manifest repo. Hindari CC BY-NC/ND; CC BY wajib atribusi.
- Ini obat langsung "note-note": room tone kamar mandi, tetes keran,
  napas, garukan kaca, heartbeat rekaman — bukan nada sintetis.
- Biaya: nol, jalan di Actions (unduh aset sekali, simpan di repo
  dengan manifest lisensi). Lisensi: CC0 = bebas komersial tanpa
  atribusi.

### 2. Cue sheet audio + sidechain ducking di finishing (ffmpeg yang sudah ada)
- Pola dari skill sound-design yang diteliti: "voiceover dominan, SFX
  memberi tanda baca, bed dirasakan bukan didengar"; duck bed 8–15 dB
  di bawah suara; mix offline dari cue list; loudnorm dua-pass di file
  final.
- Implementasi tanpa repo baru: `sidechaincompress` ffmpeg (bed turun
  otomatis saat narator bicara) + cue JSON per episode (waktu, file,
  gain, lisensi) + loudnorm -14 LUFS yang sudah ada di finish-qc.yml.
- Menambah kualitas: SFX persis pada kata jadi terukur, bed tidak lagi
  bersaing dengan narasi. CPU: sepele di Actions.

### 3. Referensi suara narator + naskah performa untuk Chatterbox
- Chatterbox (Resemble AI) MIT, Turbo 350M sudah terbukti jalan di
  Actions kita; Nano 110M CPU ~3x realtime di 8 core. Tag
  paralinguistik `[sigh]`, `[chuckle]`, `[cough]`; model original punya
  dial `exaggeration`/`cfg_weight` untuk dramatis vs tempo.
- Catatan jujur: per Agustus 2026 Chatterbox retired/tidak dirawat,
  tapi kode+weights tetap MIT dan bekerja. Pin versi di workflow.
- Yang menaikkan kualitas bukan ganti mesin, tapi referensi clone
  narator asli (5–10 detik, berlisensi jelas, mis. public domain/
  LibriVox atau rekaman sendiri) + naskah kalimat pendek dengan jeda
  sebelum kata kunci. Tanpa itu, umur/emosi suara mewarisi batas
  referensi Kokoro lama.

## OPSIONAL (uji A/B dulu, jangan langsung fondasi)

### 4. CosyVoice3-0.5B — cadangan TTS emosi
- Instruksi satu kalimat untuk emosi/kecepatan/volume, clone zero-shot,
  Inggris bisa. CPU bisa tapi lambat: laporan pihak ketiga ~34–50
  detik per baris ~6–8 detik di laptop 6-core; di Actions paralel per
  baris masih masuk akal untuk episode 60–90 detik.
- Lisensi: kode Apache-2.0 dan weights ditandai Apache-2.0 di Hugging
  Face, **tetapi** ada pemberitahuan "academic use only" yang tidak
  sepakat — komersial belum bersih. Verifikasi lisensi weights sebelum
  dipakai monetisasi. Emosi dari instruksi dilaporkan tipis oleh
  penguji; referensi rekaman menentukan tempo/nada.
- Keputusan: A/B satu kalimat sama vs Chatterbox hanya bila narator
  Chatterbox dinilai kurang setelah referensi asli dipasang.

### 5. Stable Audio 3 Small-SFX — generator ambience/SFX CPU
- Model SFX 433M jalan CPU, output stereo 44.1 kHz, sampai 2 menit —
  cocok membuat ambience per tema (kamar mandi, hutan, kos) yang tidak
  ada di katalog CC0.
- Lisensi Stability AI Community: komersial gratis di bawah US$1 juta
  pendapatan tahunan, di atasnya enterprise; weights gated (login +
  terima syarat), text encoder ikut syarat Gemma. Bukan MIT bersih.
- Risiko kualitas: hasil generatif bisa kembali terasa sintetis;
  wajib dengar dan kurasi per file, simpan sebagai aset tetap, jangan
  generate ulang tiap episode. Pakai hanya untuk lubang katalog CC0.

### 6. Skill metode: SoundExpert / sound-design / animating-with-code
- `atomcut/soundexpert`: skill sound design agent (spot momen, cue
  sheet berlisensi, sync ke frame, mix LUFS), butuh Python+ffmpeg.
  Repo sangat baru (Des 2026), lisensi belum terverifikasi di
  investigasi ini — baca metodenya, jangan install membabi buta.
- `salomonMuriel/media-production-skills` sound-design: prinsip ducking
  8–15 dB, cue list, loudnorm dua-pass — sudah kita ambil polanya di
  poin 2 tanpa memasang skill-nya.
- `oaustegard/claude-skills` animating-with-code (MIT): storyboard
  "reads" per shot (satu hal yang harus dipahami penonton per rentang
  waktu) + stills sebelum gerak. Berguna sebagai disiplin storyboard
  POV kita, bukan mesin baru.
- `CloudAI-X/threejs-skills` threejs-postprocessing (MIT): EffectComposer,
  DOF, film grain, vignette. Engine kita sudah punya ink/DOF/vignette;
  yang kepakai hanya grain tipis + vignette bila shot terasa foto.
  Bloom/glow dilarang untuk horror kita (jadi slop).

## DITOLAK (numpuk atau merugikan)

- **IndexTTS2**: emosi terbaik (vektor 8 emosi, pisah timbre/emosi),
  tapi butuh GPU NVIDIA ~6–12 GB VRAM, checkpoint ~5,9 GB, lisensi
  bilibili Model Use khusus (bukan Apache bersih). Tidak jalan di
  Actions CPU. Simpan sebagai opsi bila suatu hari ada GPU.
- **AudioGen/AudioCraft (Meta)**: kode MIT tapi weights CC BY-NC —
  non-komersial, tidak aman monetisasi.
- **Skill sound-design berbasis ElevenLabs** (mis.
  mrpaidsocial-video-editor-agent): butuh API key berbayar; prinsip
  mix-nya bagus tapi melanggar arah gratis/open-source kita.
- **automatic-storyteller-animate**: gaya whiteboard/neon, bukan siluet
  horror; auto-install paket tanpa izin — bertabrakan aturan kita.
- **Skill cartoon baru / ganti renderer (Remotion/HyperFrames)**:
  fahniazz `claude-shorts-skills` (MIT, SFX rekaman CC0 bukan sintetis,
  shot plan + QA) dan upstream mromidev sudah fondasi kita. Ganti
  renderer tidak memperbaiki narasi/SFX; itu numpuk.
- **Drone/music bed nada sintetis apa pun**: sudah terbukti slop
  ("note-note" bounce bola). Bed = ambience rekaman atau tidak ada.

## Rencana pasang (sekali jalan, semua di GitHub Actions)

1. Manifest aset audio CC0 di repo (file, sumber, lisensi, atribusi
   bila CC BY) — ambience per tema + SFX kunci (garukan, ketukan,
   heartbeat, tetes, pintu).
2. Cue JSON per episode + sidechain ducking + loudnorm -14 di
   finish-qc.yml; QC otomatis tetap gate (jeda diam, loudness, speech
   coverage).
3. Referensi narator asli + naskah performa; pin versi Chatterbox.
4. Bukti dulu: klip pendek Bloody Mary dengan audio baru, user nilai,
   baru episode penuh. CosyVoice3/Stable Audio hanya bila klip itu
   masih kurang, dengan A/B terukur.

## Sumber utama
- Referensi pola: docs/fb-horror-patterns.md, docs/fb-reference-analysis.md
- fahniazz/claude-shorts-skills (MIT, SFX rekaman CC0): https://github.com/fahniazz/claude-shorts-skills
- Chatterbox (MIT, Turbo/Nano, retired Aug 2026): https://github.com/resemble-ai/chatterbox
- CosyVoice3 CPU/emosi/lisensi: https://terryl.in/en/blog/cosyvoice-3-voice-cloning dan https://duowave.live/models/cosyvoice
- Openverse/Freesound CC0: https://github.com/samsurya561/sun-plugin/blob/HEAD/docs/DEVELOPMENT-ASSET-SOURCES.md
- Stable Audio 3 Small-SFX CPU + lisensi: https://stability.ai/explainers/ai-sound-effects-for-games-film-apps-guide
- SoundExpert skill: https://github.com/atomcut/soundexpert
- Ducking/loudnorm ffmpeg: https://github.com/sebduffy-prog/sebduffy/blob/HEAD/skills/media/audio-loudness-ducking/SKILL.md
- IndexTTS2 emosi/GPU/lisensi: https://tts.wiki/index.php/IndexTTS2
