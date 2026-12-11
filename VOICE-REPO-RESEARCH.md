# Riset Repo Suara TTS — 2026-12-10

Masalah: casting Kokoro oke, tapi di video kurang; pengarahan intonasi manual
(tempo/jeda/pitch) malah lebay dan tidak konsisten. Butuh TTS yang emosinya
natural dari model, casting umur (nenek tua, anak), lisensi monetisasi aman,
jalan CPU di GitHub Actions 4 vCPU/16GB atau lokal 7.8GB.

## Tabel kandidat

| Model | Lisensi kode / weights | CPU | Kontrol emosi | Suara tua/anak |
|---|---|---|---|---|
| Chatterbox Nano 110M / Turbo 350M (Resemble) | MIT / MIT, output watermark PerTh | Nano ~4 dtk/baris laptop CPU, Turbo ~9 dtk; klaim 3x realtime 8 core | Turbo tag [laugh][chuckle][cough]; original exaggeration dial | Clone dari referensi 5-10 dtk: tua/anak ikut referensi |
| CosyVoice3-0.5B / CosyVoice2 (FunAudioLLM) | Apache-2.0 / Apache-2.0 | CPU 34-50 dtk/baris 6-8 dtk audio (6 core); Actions 4 vCPU lebih lambat, batch paralel per karakter | Instruksi bahasa natural: emosi, kecepatan, volume, role-play + tag [laughter][breath] emphasis | Clone 3-10 dtk; instruksi peran membantu |
| Qwen3-TTS 0.6B/1.7B | Apache-2.0 / Apache-2.0 | 0.6B CPU 27-29 dtk/baris; RAM int8 ~3GB (0.6B) | Instruksi emosi hanya 1.7B CustomVoice; VoiceDesign 1.7B desain suara dari teks | VoiceDesign bisa minta "perempuan 70 tahun" / anak; 9 suara bawaan |
| IndexTTS2 | Kode Apache, weights bilibili Model Use License + codec CC-BY-NC | CUDA-oriented, CPU tidak terbenchmark | Terbaik: vektor emosi 8 dimensi, pisah emosi-timbre | Clone referensi |
| F5-TTS | MIT / CC-BY-NC-4.0 | CPU sangat lambat 5-15x realtime | Ikut referensi | Clone |
| Spark-TTS 0.5B | Apache / CC-BY-NC-SA-4.0 | CPU lambat | Gender/pitch/speed creation | Creation terbatas |
| XTTS-v2 | MPL / Coqui CPML non-komersial | CPU di bawah realtime | Ikut referensi | 58 speaker + clone |
| VoxCPM2 2B | Apache-2.0 | ~8GB VRAM, CPU tidak realistis | Voice design teks | Ya, tapi berat |
| Fish Speech | Community/Research license bersyarat | GPU | Tag emosi kuat | Clone |
| StyleTTS2 | MIT, weights disclosure+consent | CPU RTF 1.5-2.5 | Style diffusion alpha/beta | Clone lemah |
| Piper | GPL engine, voice per dataset | Sangat cepat CPU | Datar | Terbatas |
| Kokoro-82M (sekarang) | Apache-2.0 | Cepat CPU | Tidak ada; manual = lebay | Tidak ada suara tua |

Ditolak monetisasi: F5, Spark, XTTS (NC/CPML). IndexTTS2 emosi terbaik tapi
lisensi weights khusus + codec NC + CUDA: risiko, bukan fondasi.
VoxCPM/Fish terlalu berat/bersyarat untuk CPU Actions.

## Rekomendasi

**Utama: Chatterbox Nano (clone) + Turbo bila perlu tag tawa.**
MIT bersih, paling cepat CPU, emosi dari model bukan pengarahan manual.
Kunci casting: referensi suara tua/anak dari sumber berlisensi jelas
(public domain/CC0, mis. LibriVox) atau rekaman sendiri yang diolah;
simpan log lisensi per referensi. Watermark PerTh tidak terdengar.

**Cadangan: CosyVoice3-0.5B.** Apache bersih, instruksi emosi/role-play
paling kaya, clone bagus; bayarannya lambat CPU — di Actions jalankan
paralel per karakter/baris, tetap gratis repo publik. Qwen3-TTS 1.7B
VoiceDesign jadi opsi ketiga bila casting referensi susah.

## Rencana uji A/B (kalimat sama, tempo natural, tanpa pengarahan manual)

Kalimat uji: nenek "If you hear knocking from the well after midnight,
do not answer it." / Mia "Dad? Is that you?" / ayah tertawa skeptis /
ibu cemas / kepala desa tegas.
1. Chatterbox Nano clone referensi tua/anak/dewasa.
2. CosyVoice3 clone referensi sama + instruksi emosi singkat.
3. Kokoro casting sekarang sebagai pembanding.
Nilai: umur terdengar, emosi natural tidak lebay, konsistensi tempo,
kejelasan. Pemenang jadi mesin voice workflow Actions; yang kalah dibuang.
Tidak install sebelum user setuju uji ini.
