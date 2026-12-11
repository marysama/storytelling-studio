# Voice A/B — 2026-12-10 (tempo natural, TANPA pengarahan intonasi manual)

Kalimat nenek: "If you hear knocking from the well after midnight, do not answer it."
Kalimat Mia: "Dad? Is that you?"

Urutan reel-perbandingan.wav:
1. Kokoro nenek (bf_emma pitch -3) — mesin sekarang
2. Chatterbox Turbo nenek (clone ref Kokoro pitch -3)
3. Chatterbox Turbo nenek (voice bawaan, tanpa ref)
4. Kokoro Mia (af_sky pitch +2)
5. Chatterbox Turbo Mia (clone ref Kokoro pitch +2)

Cara jalan: install lokal gagal (download torch putus-putus), jadi Chatterbox
dijalankan di GitHub Actions workflow voice-ab.yml, run 48618633397 sukses
(~4,5 menit termasuk install). Versi terinstall tidak punya kwarg nano,
jadi yang teruji Turbo 350M CPU, bukan Nano 110M.
CosyVoice3 tidak diuji: deps/model jauh lebih berat, menyusul hanya bila
Chatterbox dinilai kurang.

Jujur soal referensi: belum ada rekaman nenek/anak asli berlisensi jelas.
Ref clone = output Kokoro (Apache-2.0) dari casting yang user setujui,
di-pitch-shift. Jadi umur suara mewarisi batas Kokoro; yang teruji di sini
naturalitas/emosi model Chatterbox vs Kokoro. Casting umur sungguhan butuh
referensi tua/anak berlisensi jelas (mis. LibriVox public domain) — langkah
berikutnya bila Chatterbox menang.
