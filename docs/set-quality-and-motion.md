# Set Quality & Motion Bar (adopsi StyleRicksClipskit, 14 Des 2026)

Sumber ide: Nbill27/StyleRicksClipskit (MIT) — set-quality study,
lessons/feedback, dan target geraknya diadaptasi ke pipeline three.js +
GitHub Actions kita. Yang diskip: karakter bean-head/desain kampung,
meniru gaya Ricks persis, render Blender GPU PC (.bat), voice file
manual. Atribusi di `THIRD_PARTY_NOTICES.md`.

## Set adalah atraksi utama — jangan pelit detail

1. **Arsitektur beneran, bukan kotak.** Kusen jendela + mullion, pintu
   panel, atap menjorok, tangga, balkon/teras, tekstur papan/bata/adobe.
   Tiap bangunan 6–10 bagian.
2. **Tanah tidak pernah warna flat.** Tekstur cat + clutter 3D di atasnya:
   bekas roda, rumput, kerikil, genangan, daun, lumpur.
3. **Clutter di mana-mana:** tong, peti, ember, karung, poster berlapis,
   bunting, lentera. Tidak ada lantai/dinding kosong di frame.
4. **Ada yang hidup di tiap set:** hewan, burung, serangga, warga latar,
   air mengalir, api, jam, cuaca.
5. **Atmosfer:** fog/haze menjauh, matahari rendah hangat + bayangan
   lembut panjang, DOF berat di dialog/close-up (latar jadi lukisan
   lembut), debu di berkas cahaya. Engine kita sudah punya ink outline,
   DOF, fog, glow sprite — pakai, jangan dimatikan demi cepat.
6. **Cahaya berubah mengikuti cerita** (pagi sesudah badai → festival
   siang → legenda senja). Karakter ikut tint adegan.
7. **Latar berlapis:** dekat, tengah, jauh, horizon, langit berawan.
   Interior punya jendela/pintu yang menunjukkan dunia lain.
8. **Hero prop dapat macro:** benda jangkar ditahan 1–2 detik dengan
   push lambat + glint.
9. **Tipografi di dunia:** papan nama/plakat/poster font sesuai zaman,
   terlihat usang; teks papan auto-fit, tidak meluber. Bukan teks bersih
   di persegi warna flat.

## Gerak: sesuatu bergerak tiap frame (7 layer)

Kamera terbang kontinu, komposisi baru tiap ≤2,2 detik lewat gerakan
kamera (bukan cut), hard cut ≤2 per video. Tiap shot minimal 4 layer,
selalu A atau D, plus F dan G:

- **A** aksi cerita — karakter melakukan yang baru dikatakan narator,
  persis di kata itu.
- **B** wajah — ekspresi berubah tiap 0,3–0,8 detik, mata melirik,
  mulut bergerak di kutipan dialog.
- **C** idle badan — sway, fidget, prop bergerak. (Nod/hop prosedural
  kecil tidak terbaca di 9:16 dan bukan akting — jangan andalkan.)
- **D** reaktor — karakter lain tertawa, mencondong, masuk frame, jatuh.
- **E** prop/FX — percikan, glint, asap, tuangan, glow-up. FX geometri
  3D beneran dengan ink outline; kartu 2D flat terlihat murah.
- **F** lingkungan hidup — air, cuaca, api, burung, kerumunan.
- **G** parallax — kamera meluncur melewati benda foreground.

Kamera: gerak eased cepat (0,3–0,6 detik) masuk komposisi baru, lalu
drift lambat + roll kecil; jangan parkir, jangan gerak lurus lambat.
Pakai `flightCam` di `engine/motion.js` supaya antar-shot menyambung
jadi satu penerbangan, bukan cut. Skala bergantian macro → wide → wajah;
wajah maksimal ±60% lebar frame; tidak ada frame topi-saja; two-shot
dalam ±0,5–0,7 m dari titik look (9:16 sempit).

Gate sebelum render penuh: still tengah **setiap** shot dicek di contact
sheet, lalu `python3 scripts/qa_motion.py preview.mp4` harus lolos
ambang gerak (lihat script; ambang kita lebih lunak dari target Ricks
karena atmosfer horor/science kita memang lebih lambat, tapi dead
stretch panjang tetap gagal).

## Lessons yang diadopsi (kesalahan sekali, jangan dua kali)

- Outline/limb tipis hilang di ukuran kecil; FX jangan menutupi wajah.
- Shot kosong dan kamera lurus lambat membunuh retensi.
- Jangan frame bagian badan sendirian; reveal mulai dari benda cerita
  bernama, wajah/konteks selalu di frame.
- Kamera yang dipaskan "muat semua" bisa terbang menembus dinding;
  clamp key kamera di dalam set.
- Audio: trim hanya di silence, jangan potong kata di tengah suku kata;
  musik/SFX di bawah suara (bed ±20 dB di bawah voice, SFX ±8 hit/10
  detik ±12 dB di bawah voice); suara rekaman asli berlisensi, bukan
  sintetis; jangan pakai bed yang sama berulang; jangan time-stretch
  voice — tulis script lebih pendek. Master ±-14 LUFS.
- Glow post harus terlihat: opacity 0,16 tidak terlihat, 0,4 yang benar
  (diterapkan di finish-qc.yml).
- Gerak jangan dikuantisasi kasar (langkah 0,1 = 10 lompatan terlihat);
  minimal 0,02.
- Set dibangun banyak sekaligus lalu kirim sesudah satu ronde stills =
  kualitas jatuh. Tiap set dapat detail pass penuh + bandingkan
  berdampingan dengan referensi.
- "Gas" artinya jalankan checklist dulu, baru kirim.

## Karakter terkunci: L (14 Des 2026)
User memilih opsi L ronde 3: berbadan berisi 2.5D kepala besar.
Implementasi `charL` di `engine/roman.js` (cast di `CHARL`).
Fondasi karakter semua episode berikutnya; bukan bean-head.
Pemetaan/penyebaran wajib logis: hujan menutupi seluruh frame +
cipratan genangan, ikan tersebar mengikuti jalan/genangan,
dekorasi hanya di tempatnya (bunting hanya plaza festival).
