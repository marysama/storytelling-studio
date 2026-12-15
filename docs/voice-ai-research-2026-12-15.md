# Riset Voice AI Gratis / Open-Source 2025–2026 — Narasi & Drama English

**Tanggal riset:** 15 Desember 2026
**Kebutuhan:** narasi + drama English untuk YouTube Shorts / Facebook Reels termonetisasi,
emosi/intonasi bagus dan bisa dikontrol, jalan di GitHub Actions CPU (target repo publik:
4 vCPU / 16 GB RAM / 14 GB SSD), cast bisa ganti per episode/negara/tema, gratis.
**Metode:** lisensi dan fitur diverifikasi dari repo resmi / model card resmi tiap kandidat
(daftar sumber di akhir). Angka kecepatan CPU yang bukan dari sumber resmi ditandai
sebagai benchmark komunitas / estimasi dan wajib diuji ulang di runner sendiri.
Ini ringkasan teknis, bukan nasihat hukum.

> **Peringatan pola lisensi yang paling sering menjebak:** badge lisensi di GitHub
> biasanya hanya untuk *kode*. Yang menentukan boleh/tidak monetisasi adalah lisensi
> *weights* di model card, plus lisensi model dasar (mis. turunan Llama), codec, dan
> dataset suara/referensi. Beberapa kandidat di bawah berubah lisensi di 2025–2026
> (Spark, Fish, Higgs, IndexTTS, Piper) — jangan pakai ingatan lama.

**Definisi:** RTF (real-time factor) = detik komputasi per detik audio. RTF < 1 = lebih
cepat dari real-time. Untuk Short 60–90 detik, RTF 3 pun masih selesai ±3–4,5 menit
di satu job — lambat untuk iterasi, tapi layak untuk produksi batch harian.
Runner standar GitHub Actions: repo **publik** 4 vCPU/16 GB, repo **privat** hanya
2 vCPU/8 GB, disk sama-sama 14 GB. Disk 14 GB ini batas nyata: weights 3–6 GB +
PyTorch versi CUDA bisa tidak muat; pakai build CPU/ONNX/GGUF dan cache model.

---

## Rekomendasi singkat

### Utama: Chatterbox Nano (110M) — Turbo (350M) sebagai pembanding kualitas
- **Lisensi bersih:** kode + weights MIT, boleh komersial/monetisasi. Output membawa
  watermark PerTh tak terdengar (jangan dihapus).
- Satu-satunya keluarga cloning + tag paralinguistik (`[laugh]`, `[chuckle]`, `[cough]`)
  yang memang dirancang untuk CPU: Nano diklaim resmi ~3× real-time di 8 core CPU.
- Clone dari referensi ±5–10 detik → cast tua/anak/per negara ikut referensi;
  ganti cast tiap episode tinggal ganti klip referensi berlisensi jelas.
- **Risiko baru 2026:** Resemble AI memensiunkan Chatterbox sebagai riset sejak
  Agustus 2026 — tidak ada update/support. MIT tetap berlaku, tapi **pin commit dan
  simpan salinan weights sendiri** (cache/release repo) agar tidak tergantung HF.
- Model original (500M) punya slider `exaggeration`/`cfg_weight` untuk intensitas
  emosi; Turbo/Nano menggantinya dengan tag. Uji mana yang lebih natural di telinga.

### Cadangan 1: Qwen3-TTS 1.7B VoiceDesign / CustomVoice (Apache-2.0 bersih)
- Keunggulan unik: **desain suara dari teks** ("perempuan 70 tahun, suara serak,
  aksen…") tanpa referensi — menyelesaikan casting umur/karakter tanpa berburu klip.
  Instruksi emosi/tempo hanya di 1.7B (VoiceDesign + CustomVoice); 0.6B tidak punya.
- Bayarannya CPU lambat: benchmark komunitas 0.6B int8 RTF ±3 di 4 vCPU; 1.7B lebih
  lambat lagi. Layak batch (pre-render per baris, paralel antar-job), bukan interaktif.
- Pakai jalur GGUF/quantized komunitas hanya setelah cek lisensi runtime-nya;
  jalur resmi PyTorch di CPU jauh lebih lambat.

### Cadangan 2: CosyVoice3-0.5B (Apache-2.0 bersih)
- Instruksi bahasa natural paling kaya (emosi, kecepatan, volume, role-play) +
  tag `[laughter]`/`[breath]`, clone zero-shot. Emosi dari instruksi cenderung
  kasar/halus (terkuat di Mandarin), jadi wajib dengar sendiri untuk English drama.
- CPU resmi lambat (GPU-oriented); port komunitas melaporkan RTF ±2–4 di CPU x86.
  Sama seperti Qwen: layak batch, bukan iterasi cepat.

### Fallback cepat untuk narasi polos/quiz (bukan drama)
- **Pocket TTS (Kyutai, 100M):** cloning CPU tercepat yang bersih lisensinya
  (kode MIT, weights CC-BY-4.0 = wajib atribusi), ~6× real-time di M4 2 core,
  ±2,3–2,5× di 4 vCPU x86 menurut satu benchmark. Tapi **tidak ada kontrol emosi/tag**
  — emosi hanya ikut referensi dan tanda baca. Repo cloning-nya gated (setuju syarat
  anti-impersonasi + token HF di Actions).
- **Kokoro-82M (Apache-2.0):** preset voice English bagus dan sangat cepat CPU,
  tapi tanpa cloning dan tanpa kontrol emosi — ini yang sudah terasa kurang.
- **Supertonic 3 (99M):** ONNX CPU sangat cepat + 10 tag ekspresi (`<laugh>` dll),
  10 preset voice, tanpa cloning. Weights OpenRAIL-M (komersial boleh dengan
  batasan penggunaan + kewajiban menandai audio buatan mesin), proyek **diarsipkan**
  Juli–September 2026. Cocok diuji sebagai mesin quiz, bukan fondasi drama.

### Jangan jadikan fondasi (lisensi / hardware)
- **Ditolak monetisasi:** Spark-TTS (weights CC-BY-NC-SA), Fish S2-Pro (Research/
  non-komersial) dan S1-mini (CC-BY-NC-SA), F5-TTS (CC-BY-NC), ChatTTS (CC-BY-NC),
  XTTS-v2 (CPML non-komersial), IndexTTS-2 versi 2.0 lama (non-komersial).
- **Bersyarat/berisiko:** Higgs v2 (Community License, batas 100 ribu pengguna,
  wajib kredit), Higgs v3 (non-komersial + Creator Use Grant khusus kreator dengan
  kredit), Fish Drama 3 (Community License, gratis komersial hanya di bawah
  US$500 ribu pendapatan tahunan, bukan untuk layanan hosted), IndexTTS-2.5
  (lisensi custom bilibili + gerbang skala + isu codec NC), Orpheus & Maya1
  (kartu Apache-2.0 tapi turunan Llama-3.2 → lisensi Llama ikut berlaku, gated),
  Sesame CSM-1B (Apache-2.0 tapi gated + wording riset), Piper (GPL + lisensi
  per-voice), StyleTTS2 (weights wajib disclosure/consent).
- **Bersih tapi GPU-only, tidak realistis di Actions CPU:** Dia/Dia2, VoxCPM2,
  Zonos, Orpheus, CSM, Higgs, IndexTTS, Fish, Maya1 (semua 1B–35B, CUDA-oriented).

---

## Tabel ringkas semua kandidat

Verdik lisensi = untuk monetisasi YouTube/Facebook dengan weights resmi:
**Bersih** / **Berisiko-bersyarat** / **Ditolak**.
"Actions 4 vCPU" = kelayakan produksi Short 60–90 dtk di runner publik.

| Kandidat | Lisensi kode / weights → verdik | Kontrol emosi | Ukuran / RAM | CPU & Actions 4 vCPU | Cloning & referensi |
|---|---|---|---|---|---|
| **Chatterbox Nano 110M** | MIT / MIT → **Bersih** (watermark PerTh; proyek retired Agu 2026) | Tag `[laugh][chuckle][cough]`; emosi ikut referensi+teks | 110M; unduhan ±2 GB (komunitas) | Resmi ~3× real-time @8 core; 4 vCPU estimasi RTF 0,5–0,9 → **layak utama** | Zero-shot ±5–10 dtk bersih |
| **Chatterbox Turbo 350M** | MIT / MIT → **Bersih** | Tag sama seperti Nano | 350M; unduhan ±3 GB (komunitas) | GPU-oriented; CPU belum ada angka resmi → benchmark dulu | Zero-shot ±10 dtk |
| Chatterbox original 500M | MIT / MIT → **Bersih** | Slider `exaggeration` + `cfg_weight` | 500M | Lebih berat dari Turbo di CPU | Zero-shot 5–10 dtk |
| **CosyVoice3-0.5B** | Apache-2.0 / Apache-2.0 → **Bersih** | Instruksi natural (emosi/tempo/volume/role-play) + tag `[laughter][breath]` | 0,5B; checkpoint ±2 GB; VRAM GPU ±5,2 GB | Resmi GPU; CPU komunitas RTF ±2–4 → batch saja | Zero-shot, referensi + transkrip (mode instruct: instruksi ganti transkrip) |
| **Qwen3-TTS 0.6B** | Apache-2.0 / Apache-2.0 → **Bersih** | **Tidak ada** instruksi (Base clone / CustomVoice 9 preset) | 0,6B; file ±1,8–2,4 GB; RAM int8 ±3 GB (komunitas) | int8 komunitas RTF ±3 @4 vCPU → batch | Base: clone 3 dtk + transkrip referensi |
| **Qwen3-TTS 1.7B** | Apache-2.0 / Apache-2.0 → **Bersih** | Instruksi emosi/tempo (CustomVoice) + VoiceDesign dari deskripsi teks | 1,7B; file ±3,9–5,2 GB | Lebih lambat dari 0.6B di CPU → batch/pre-render | Base clone 3 dtk; VoiceDesign tanpa referensi |
| **Pocket TTS 100M** | MIT / CC-BY-4.0 → **Bersih + atribusi** (repo cloning gated) | Tidak ada tag/instruksi; ikut referensi | 100M; ±236 MB; RAM ±0,25 GB | ~6× real-time M4 2 core; ±2,3–2,5× @4 vCPU x86 → **sangat layak** | Zero-shot ±5 dtk (ideal 5–30 dtk bersih) |
| **Kokoro-82M** | Apache-2.0 / Apache-2.0 → **Bersih** | Tidak ada | 82M; ONNX 88–310 MB; RAM <1 GB | ±4–6× real-time CPU → sangat layak | Tidak ada; 54 preset (28 English) |
| **Supertonic 3 99M** | MIT / OpenRAIL-M → **Berisiko-bersyarat** (archived 2026) | 10 tag ekspresi `<laugh><breath><sigh>` | 99M; ONNX total ±400 MB | ONNX CPU sangat cepat → layak | Tidak ada; 10 preset F1–F5/M1–M5 |
| Dia 1.6B / Dia2 1B–2B | Apache-2.0 / Apache-2.0 → **Bersih*** (wording riset/edukasi di README) | Dialog `[S1][S2]` + tag nonverbal `(laughs)(gasps)` dll; emosi via audio prompt | 1,6B / 1–2B; VRAM ±4,4 GB bf16 (Dia) | Hanya diuji GPU / CUDA 12.8+ → tidak layak CPU | Audio prompt 5–10 dtk + transkrip; Dia2 prefix per speaker |
| VoxCPM2 2B | Apache-2.0 / Apache-2.0 → **Bersih** | Voice design + style instruction (emosi/tempo dalam kurung) | 2B; VRAM ±8 GB | CUDA ≥12, RTF 0,3 @RTX 4090 → tidak layak CPU | Clone referensi pendek; design tanpa referensi |
| Zonos v0.1 1.6B | Apache-2.0 / Apache-2.0 → **Bersih** | **Vektor emosi 8D** + rate/pitch/fmax | 1,6B; VRAM 6 GB+ | ~2× real-time @RTX 4090; CPU terukur komunitas ±0,03× → tidak layak | Clone 10–30 dtk dianjurkan |
| Orpheus 3B | Apache-2.0 / kartu Apache-2.0 tapi turunan Llama-3.2-3B, gated → **Berisiko** | Tag `<laugh><sigh><gasp>` dll (8 tag) | ±3,8B; file ±7,6–15 GB; VRAM ±10–12 GB (vLLM) | GPU/vLLM; GGUF komunitas untuk CPU belum terbukti di Actions | Zero-shot via pasangan teks+audio; 8 preset English |
| Sesame CSM-1B | Apache-2.0 / Apache-2.0, gated → **Berisiko** (wording riset; perlu akses Llama-3.2-1B juga) | Implisit dari konteks percakapan; tanpa tag/instruksi | 1B + decoder; VRAM ±2–4 GB (komunitas) | Resmi butuh CUDA → tidak layak CPU | Konteks segmen audio+transkrip; tanpa preset voice |
| Maya1 3B | Apache-2.0 / Apache-2.0 tapi base Llama-3.2-3B → **Berisiko** | Deskripsi voice XML + 20 tag emosi `<whisper><cry><angry>` dll | 3,3B; VRAM 16 GB+ bf16 (komunitas) | GPU → tidak layak CPU | Tidak ada cloning; design dari teks |
| Higgs Audio v2 3B | Apache-2.0 / Boson Community (turunan Llama 3) → **Berisiko-bersyarat** (≤100 ribu pengguna, kredit wajib) | Kontrol emosi/prosodi + dialog multi-speaker | 3B + tokenizer; VRAM besar (komunitas ≥24 GB) | GPU → tidak layak CPU | Zero-shot clone referensi |
| Higgs Audio v3 4B | Kode v2 Apache-2.0 / weights Research & Non-Commercial + Creator Use Grant → **Berisiko-bersyarat** (kreator boleh monetisasi dengan kredit; produksi/hosted perlu lisensi) | Tag emosi/style/prosodi/SFX inline | 4B, 100+ bahasa | GPU/server → tidak layak CPU | Zero-shot clone; gated |
| IndexTTS-2 / 2.5 | Lisensi custom bilibili untuk model+weights+final code → **Berisiko** (2.0 lama non-komersial; 2.5 gerbang 100 jt MAU / RMB 1 M; dependensi codec MaskGCT CC-BY-NC dilaporkan komunitas) | **Terbaik di kelasnya:** vektor emosi 8D + `emo_alpha`, audio emosi terpisah dari timbre, teks emosi via Qwen | Checkpoint ±5,5–5,9 GB; VRAM 6 GB jalan lambat, 8–12 GB nyaman | CUDA-oriented; CPU tidak terbenchmark resmi → tidak layak Actions | Clone 1 klip referensi (komunitas 5–15 dtk) |
| Fish S2-Pro 4B / Drama 3 35B-MoE | Community/Research custom → S2-Pro **Ditolak** (riset/non-komersial); Drama 3 **Berisiko-bersyarat** (<US$500 rb/thn, bukan hosted service) | S2: tag bahasa natural bebas; Drama 3: arahan bahasa biasa + tag scoped `<whisper>…</whisper>` | S2-Pro ±5B total, VRAM 24 GB resmi; Drama 3 35B/3B aktif | GPU → tidak layak CPU | Zero-shot clone |
| Spark-TTS 0.5B | Apache-2.0 / CC-BY-NC-SA-4.0 → **Ditolak** | Buat speaker virtual: gender/pitch/speed; bukan emosi | 0,5B | — | Zero-shot clone |
| Piper | GPL-3.0-or-later / per-voice dataset, proyek tidak memberi lisensi voice → **Berisiko per voice** (voice lessac research-only; ada daftar voice commercial-safe) | Tidak ada; datar | Voice ONNX ±63 MB (medium) | Sangat cepat CPU, Raspberry Pi pun bisa | Tidak ada; train/fine-tune voice |
| StyleTTS2 | MIT / weights custom disclosure+consent; phonemizer referensi GPL → **Berisiko** | Style diffusion (alpha/beta), bukan emosi terarah | Checkpoint LibriTTS ±771 MB (komunitas) | CPU bisa tapi proyek diam sejak Mar 2024 | Zero-shot style dari ±3 dtk (paper) |

\* Dia/Dia2 dan CSM: lisensi Apache-2.0 mengizinkan komersial, tetapi README
menyebut "research and educational use" dan melarang impersonasi tanpa izin.
Untuk karakter fiktif sendiri ini umumnya aman, tapi catat ketegangan wording-nya;
jangan clone orang nyata tanpa izin di model mana pun.

---

## Detail per kandidat

### 1. Chatterbox Turbo / Nano / original (Resemble AI)
- **Lisensi:** MIT untuk kode dan weights keluarga ini; komersial/monetisasi boleh.
  Setiap output disisipi watermark PerTh yang tidak terdengar dan dirancang tahan
  kompresi/editing — biarkan, jangan coba menghapus. Sejak Agustus 2026 repo
  dinyatakan *retired research*, tidak lagi dipelihara; kode/weights tetap publik
  di bawah MIT. Mitigasi: pin commit + mirror weights di cache/release sendiri.
- **Emosi/intonasi:** Turbo/Nano: tag paralinguistik native di dalam teks
  (`[laugh]`, `[chuckle]`, `[cough]`, sebagian sumber resmi juga menyebut
  `[sigh]`/`[gasp]`/`[whisper]`/`[breath]` di jalur hosted — uji di weights lokal
  sebelum mengandalkan tag di luar tiga pertama). Tag mengontrol *bunyi nonverbal*,
  bukan mood keseluruhan; mood datang dari referensi + tanda baca/kalimat pendek.
  Original 500M: slider `exaggeration` (default 0,5; dramatis ±0,7+) dan
  `cfg_weight` (default 0,5; turunkan ±0,3 untuk tempo/aksen) — kontrol intensitas
  yang tidak dimiliki Turbo/Nano.
- **English:** Turbo/Nano English-only dan memang ditargetkan untuk itu; kualitas
  English termasuk yang terkuat di kelas open-weight kecil. Multilingual V3 500M
  (23+ bahasa) tidak dibutuhkan untuk channel English.
- **Cloning:** zero-shot dari klip bersih ±5–10 detik (contoh resmi ±10 dtk);
  umur/gender/aksen cast mengikuti referensi. Simpan log lisensi tiap referensi
  (rekaman sendiri / CC0 / public domain) — lisensi model tidak membersihkan
  hak atas suara referensi.
- **Ukuran/CPU:** Nano 110M, klaim resmi 3× real-time di 8 core CPU, arsitektur dan
  tag sama dengan Turbo 350M. Di 4 vCPU Actions estimasi masih di bawah/di sekitar
  real-time — ini kandidat utama justru karena itu. Turbo di CPU belum ada angka
  resmi; benchmark sebelum memilihnya demi kualitas.

### 2. CosyVoice3-0.5B (FunAudioLLM / QwenAudio, rilis Des 2025)
- **Lisensi:** repo Apache-2.0; model card `Fun-CosyVoice3-0.5B-2512` juga
  Apache-2.0 → bersih untuk monetisasi.
- **Emosi/intonasi:** mode instruct bahasa natural (emosi, kecepatan, volume,
  dialek, role-play) dengan format awalan instruksi + `<|endofprompt|>`, plus tag
  `[laughter]`, `[breath]`, `[cough]`. Paper/repo mengklaim 100+ jenis instruksi,
  tetapi demonstrasi emosi yang terverifikasi masih kategori kasar
  (happy/sad/angry, loud/soft/fast/slow) dan terkuat di Mandarin — untuk drama
  English hasilnya bisa terlalu halus. Kontrol fonem CMU membantu nama/istilah.
- **English:** 9 bahasa termasuk English; prosodi natural dan speaker similarity
  membaik dari CosyVoice2 menurut model card. Tetap perlu uji dengar aksen/emosi.
- **Cloning:** zero-shot dari referensi; mode instruct memakai instruksi menggantikan
  transkrip referensi, klip hanya menentukan suara.
- **Ukuran/CPU:** 0,5B, checkpoint ±2 GB, pemakaian GPU ±5,2 GB VRAM. Jalur resmi
  GPU-oriented (vLLM/TensorRT-LLM); CPU PyTorch lambat. Port komunitas (Rust/ONNX)
  melaporkan RTF CPU ±2–4 — cukup untuk batch harian, menyakitkan untuk iterasi.

### 3. Qwen3-TTS 0.6B / 1.7B (Alibaba Qwen, rilis 22 Jan 2026)
- **Lisensi:** kode, tokenizer, dan kelima checkpoint resmi Apache-2.0 → bersih.
- **Emosi/intonasi:** hanya 1.7B yang punya kontrol instruksi:
  CustomVoice (9 preset voice + instruksi emosi/tempo/tone) dan VoiceDesign
  (buat suara baru dari deskripsi teks, termasuk umur/gender/aksen/peran).
  Base (0.6B & 1.7B) untuk cloning/fine-tune tanpa instruksi; CustomVoice 0.6B
  preset tanpa instruksi. Ini pembeda terbesar dibanding riset lama: casting
  tidak lagi wajib berburu referensi tua/anak.
- **English:** 10 bahasa termasuk English; streaming first-packet ±97 ms di GPU
  (tidak relevan untuk batch CPU, tapi menunjukkan arsitektur efisien).
- **Cloning:** Base zero-shot dari ±3 detik referensi + transkrip yang cocok.
- **Ukuran/CPU:** 0.6B file ±1,8–2,4 GB, 1.7B ±3,9–5,2 GB tergantung format/hitung
  tokenizer. CPU resmi PyTorch lambat; benchmark komunitas quantized int8 0.6B
  RTF ±2,85–3,17 di 4 vCPU/15 GB, dan port GGUF/C++ lain melaporkan hasil sangat
  bervariasi antar-runtime. Kesimpulan aman: 0.6B batch-layak, 1.7B batch-berat;
  keduanya harus di-benchmark dengan runtime persis yang akan dipakai, dan lisensi
  runtime komunitas dicek terpisah dari weights Apache-2.0.

### 4. Pocket TTS (Kyutai, rilis 13 Jan 2026) — kandidat baru terpenting untuk CPU
- **Lisensi:** kode MIT, weights CC-BY-4.0 (komersial boleh, wajib atribusi Kyutai).
  Repo weights cloning gated dengan syarat larangan impersonasi tanpa consent,
  misinformasi, dll; ada repo preset-only tanpa cloning yang tidak gated.
  Preset voice berasal dari dataset berbeda-beda (sebagian CC-BY-4.0) — cek per voice.
- **Emosi/intonasi:** tidak ada tag, instruksi, atau vektor emosi; jeda pun tidak
  bisa disisipkan lewat teks menurut dokumentasi komunitas. Ekspresi sepenuhnya
  dari referensi dan penulisan kalimat. Untuk drama ini kekurangan nyata.
- **English:** awalnya English, kini juga fr/de/pt/it/es/nl; kualitas English
  diposisikan tinggi untuk ukuran 100M.
- **Cloning:** zero-shot dari WAV ±5 detik (ideal 5–30 dtk bersih); kualitas ikut
  kebersihan referensi, termasuk noise-nya.
- **Ukuran/CPU:** 100M, file ±236 MB, RAM ±0,25 GB; resmi ~6× real-time di
  MacBook Air M4 dengan 2 core, first chunk ±200 ms. Satu benchmark x86 menyebut
  ±2,3–2,5× real-time di 4 vCPU. Paling nyaman di Actions di antara model cloning.

### 5. Kokoro-82M (hexgrad)
- **Lisensi:** kode dan weights Apache-2.0, dilatih dari data permissive/non-copyrighted
  menurut model card → bersih.
- **Emosi/intonasi:** tidak ada kontrol emosi/cloning; 54 preset voice (28 English
  US/UK). Intonasi rapi untuk narasi, datar untuk drama — sesuai pengalaman sekarang.
- **Ukuran/CPU:** 82M, ONNX fp32 ±310 MB / fp16 ±156 MB / int8 ±88–109 MB,
  RAM <1 GB, CPU beberapa kali real-time. Tetap berguna sebagai fallback/quiz cepat
  dan pembanding A/B.

### 6. Supertonic 3 (Supertone, Apr 2026; archived Jul–Sep 2026)
- **Lisensi:** kode MIT, weights BigScience OpenRAIL-M — komersial diizinkan dengan
  batasan penggunaan (Attachment A) dan kewajiban menandai output sebagai buatan
  mesin menurut ringkasan lisensinya. Perusahaan bubar dan repo diarsipkan 2026;
  tidak ada perbaikan bug lagi.
- **Emosi/intonasi:** 10 tag ekspresi inline (`<laugh>`, `<breath>`, `<sigh>`, dll),
  10 preset voice, 31 bahasa, output 44,1 kHz. Tanpa cloning → cast terbatas.
- **Ukuran/CPU:** ±99M ONNX (±400 MB total), dirancang on-device CPU dan sangat
  cepat. Layak diuji untuk quiz/interaksi; jangan fondasi jangka panjang.

### 7. Dia 1.6B & Dia2 1B/2B (Nari Labs, Apr & Nov 2025)
- **Lisensi:** kode + weights Apache-2.0. README menambahkan wording
  research/educational dan larangan meniru orang nyata tanpa izin — catat, tapi
  lisensinya sendiri permissive.
- **Emosi/intonasi:** spesialis dialog dua speaker `[S1]`/`[S2]` dalam satu pass,
  tag nonverbal kaya: `(laughs) (sighs) (gasps) (coughs) (screams) (chuckle)` dll
  (sebagian bisa menghasilkan output tak terduga, pakai hemat). Emosi/tone via
  conditioning audio. Untuk drama dua tokoh ini konsep paling pas — sayangnya GPU.
- **English:** English-only, kualitas dialog realistis adalah nilai jualnya.
- **Cloning:** audio prompt 5–10 dtk + transkrip; Dia2 prefix terpisah per speaker,
  tanpa prefix suara berubah tiap generasi. Dia2 maks ±2 menit per generasi.
- **Ukuran/CPU:** Dia 1,6B hanya diuji di GPU (CUDA), VRAM ±4,4 GB bf16 menurut
  benchmark komunitas; Dia2 mensyaratkan CUDA 12.8+. Tidak realistis di Actions CPU.

### 8. VoxCPM2 2B (OpenBMB, Apr 2026)
- **Lisensi:** kode + weights Apache-2.0, dinyatakan commercial-ready → bersih.
- **Emosi/intonasi:** voice design dari deskripsi (gender/umur/tone/emosi/tempo)
  dalam kurung di awal teks, controllable cloning dengan style instruction,
  30 bahasa, 48 kHz. Hasil design/style bisa bervariasi antar-run; model card
  menyarankan generate 1–3× dan pilih.
- **Cloning:** referensi pendek untuk timbre + instruksi style; mode continuation
  dengan referensi+transkrip untuk fidelitas tertinggi.
- **Ukuran/CPU:** 2B, VRAM ±8 GB, RTF 0,3 di RTX 4090, syarat CUDA ≥12.
  Varian 1.5 (0,6–0,8B, ±6 GB VRAM) dan 0.5B (±5 GB VRAM) tetap GPU-oriented.
  Simpan sebagai opsi bila suatu hari ada GPU, bukan untuk Actions CPU.

### 9. Zonos v0.1 (Zyphra, Feb 2025)
- **Lisensi:** kode + weights Apache-2.0 → bersih.
- **Emosi/intonasi:** kontrol paling eksplisit di kelas bersih-GPU: vektor emosi 8D
  (happiness, sadness, disgust, fear, surprise, anger, other, neutral) + speaking
  rate, pitch variation, max frequency, kualitas audio. Output 44 kHz, 5 bahasa.
- **Cloning:** referensi beberapa detik; dianjurkan 10–30 dtk.
- **Ukuran/CPU:** 1,6B (transformer/hybrid Mamba2), VRAM 6 GB+, ~2× real-time di
  RTX 4090. CPU resmi "jauh lebih lambat, tidak cukup interaktif"; pengukuran
  komunitas 2 vCPU ±0,03× real-time. Repo v0.1 diam sejak Mar 2025 (fokus pindah
  ke ZONOS2 yang jauh lebih besar). Tidak layak Actions.

### 10. Orpheus 3B (Canopy Labs, Mar 2025)
- **Lisensi:** kode Apache-2.0 dan model card weights menyatakan Apache-2.0,
  **tetapi** weights adalah fine-tune dari Llama-3.2-3B-Instruct dan repo HF-nya
  gated — lisensi komunitas Llama 3.2 secara substansi ikut berlaku (atribusi,
  gerbang skala sangat besar). Perlakukan sebagai berisiko, bukan Apache murni.
- **Emosi/intonasi:** 8 tag inline `<laugh> <chuckle> <sigh> <cough> <sniffle>
  <groan> <yawn> <gasp>`, 8 preset English (tara…zoe), klaim intonasi/emosi
  natural dari backbone LLM. Tag = bunyi nonverbal, bukan arahan mood bebas.
- **Cloning:** zero-shot via conditioning pasangan teks+audio pada model pretrained;
  model finetuned prod lebih untuk preset.
- **Ukuran/CPU:** ±3,8B parameter, file ±7,6 GB bf16 (unduhan fp32 ±15 GB),
  jalur resmi vLLM GPU VRAM ±10–12 GB. GGUF komunitas ada, tapi belum terbukti
  praktis di 4 vCPU/14 GB disk Actions.

### 11. Sesame CSM-1B (Mar 2025)
- **Lisensi:** Apache-2.0 untuk kode/weights, tetapi download gated dan perlu akses
  Llama-3.2-1B juga; README menyebut research/educational dan melarang impersonasi
  tanpa consent. Berisiko-administratif untuk pipeline otomatis (token + persetujuan).
- **Emosi/intonasi:** keunggulan di prosodi percakapan kontekstual (jeda, napas,
  filler) dari riwayat audio+teks; tidak ada tag/instruksi/vektor. Model base,
  tidak di-fine-tune ke suara tertentu, tanpa preset — suara acak tanpa konteks.
- **English:** English; bahasa lain tidak andal menurut FAQ resmi.
- **Cloning:** bukan fitur cloning resmi; suara mengikuti segmen konteks
  audio+transkrip yang diberikan.
- **Ukuran/CPU:** 1B backbone Llama + decoder Mimi; syarat resmi GPU CUDA.
  Tidak layak Actions CPU dan tidak cocok untuk narasi panjang terkontrol.

### 12. Maya1 3B (Maya Research, Okt–Nov 2025)
- **Lisensi:** model card Apache-2.0 dan mengklaim boleh monetisasi, tetapi
  `base_model: meta-llama/Llama-3.2-3B` — sama seperti Orpheus, perlakukan
  sebagai berisiko sampai lisensi turunan Llama dipastikan.
- **Emosi/intonasi:** deskripsi voice bahasa natural/XML + 20 tag emosi satu-token
  (`<laugh> <cry> <whisper> <angry> <scream> <sarcastic>` dll) — di atas kertas
  paling ekspresif untuk drama English. Model card sendiri mengakui eksperimental
  di deskripsi, isu pelafalan nama/angka, dan konsistensi long-form perlu dicek.
- **Cloning:** tidak ada; design dari teks saja, seed sama untuk reproduksi.
- **Ukuran/CPU:** 3,3B, GPU tunggal; komunitas menyebut VRAM 16 GB+ bf16.
  Tidak layak Actions CPU.

### 13. Higgs Audio v2 3B / v3 4B (Boson AI)
- **Lisensi:** kode repo Apache-2.0, weights **bukan** Apache. v2: Boson Higgs
  Audio 2 Community License (turunan Llama 3) — komersial boleh sampai 100 ribu
  pengguna tahunan, wajib kredit "Built with Higgs Materials…", output tidak boleh
  melatih LLM lain. v3: Research and Non-Commercial License **dengan Creator Use
  Grant** — kreator digital boleh membuat dan memonetisasi podcast/video/sosmed
  gratis asal memberi kredit Boson AI's Higgs Audio di audio atau teks pendamping;
  produksi/hosted API/produk tetap perlu lisensi komersial terpisah. Untuk channel
  ini v3 secara harfiah mengizinkan, tapi ini lisensi custom yang bisa berubah
  tafsirnya — berisiko sebagai fondasi, menarik sebagai eksperimen terpisah.
- **Emosi/intonasi:** v2 dialog multi-speaker + kontrol emosi/prosodi; v3 tag
  emosi/style/prosodi/SFX inline, 100+ bahasa, diposisikan untuk voice chat.
- **Cloning:** zero-shot in-context dari referensi; gated, consent wajib.
- **Ukuran/CPU:** v2 3B + tokenizer terpisah, kebutuhan VRAM besar; v3 4B
  standalone/server. Keduanya GPU — tidak layak Actions CPU.

### 14. IndexTTS-2 (Sep 2025) / IndexTTS-2.5 (Agu 2026) (bilibili)
- **Lisensi:** berubah dan ini yang paling sering salah dikutip. Versi 2.0 lama:
  lisensi model custom yang oleh banyak peninjau dibaca non-komersial/izin tertulis.
  Lisensi repo saat ini (era 2.5): bilibili Model Use License Agreement mencakup
  model, weights, dan final code; memberi lisensi royalty-free dengan gerbang skala
  (>100 jt MAU atau pendapatan >RMB 1 M wajib lisensi terpisah), larangan memakai
  model untuk memperbaiki AI model lain kecuali non-komersial, hukum Tiongkok
  berlaku dan versi Mandarin yang menang bila beda tafsir. Komunitas juga melaporkan
  dependensi codec MaskGCT CC-BY-NC yang membuat integrasi efektif non-komersial.
  Verdik: **berisiko** — jangan fondasi monetisasi tanpa peninjauan lisensi codec
  dan konfirmasi tertulis; README sendiri mengarahkan urusan komersial ke email tim.
- **Emosi/intonasi:** kontrol emosi terbaik di daftar ini: timbre dan emosi
  terpisah — audio emosi terpisah, vektor 8D (happy, angry, sad, afraid, disgusted,
  melancholic, surprised, calm) + `emo_alpha`, atau teks emosi bebas via Qwen.
  2.5 menambah kontrol kecepatan dan pelafalan, 5 bahasa.
- **Cloning:** satu klip referensi untuk timbre.
- **Ukuran/CPU:** checkpoint ±5,5–5,9 GB; tidak ada spek VRAM resmi, komunitas
  6 GB jalan sangat lambat, 8–12 GB nyaman, CUDA-oriented. Tidak layak Actions CPU.

### 15. Fish Audio S2-Pro / Drama 3 / S1-mini
- **Lisensi:** berubah berkali-kali. S2-Pro weights: Fish Audio Research License
  (non-komersial) → ditolak. S1-mini: CC-BY-NC-SA-4.0 → ditolak. Drama 3 +
  kode saat ini: Fish Audio Community License v1.0 — komersial gratis hanya bila
  pendapatan tahunan (termasuk afiliasi) di bawah US$500 ribu dan tidak pernah
  sebagai layanan TTS/cloning hosted. Untuk channel kecil ini secara harfiah lolos,
  tapi 35B MoE membuatnya tidak relevan di CPU.
- **Emosi/intonasi:** S2 tag ekspresi bahasa natural bebas di dalam kurung siku;
  Drama 3 arahan bahasa biasa + tag scoped per kata. Di atas kertas ideal untuk
  drama — dan memang dijual sebagai API berbayar.
- **Ukuran/CPU:** S2-Pro 4B+400M, VRAM inferensi resmi 24 GB; Drama 3 35B total/
  3B aktif. GPU saja.

### 16. Spark-TTS 0.5B
- **Lisensi:** kode Apache-2.0, weights diubah dari Apache-2.0 menjadi
  CC-BY-NC-SA-4.0 karena data latih; model card eksplisit non-komersial → **ditolak**.
- **Emosi:** pembuatan speaker virtual via gender/pitch/speaking-rate, bukan emosi.
  Clone zero-shot English/Mandarin. Tidak perlu dievaluasi lebih jauh untuk monetisasi.

### 17. Piper (OHF-Voice/piper1-gpl)
- **Lisensi:** engine sekarang GPL-3.0-or-later (repo lama rhasspy/piper MIT dan
  diarsipkan). Proyek secara eksplisit **tidak memberi lisensi atas voice model**;
  hak tiap voice mengikuti rantai dataset latihnya, termasuk voice asal fine-tune.
  Voice populer lessac berasal dari korpus Blizzard 2013 yang research-only.
  Proyek memelihara daftar voice yang seluruh rantainya commercial-safe
  (basis CC0 `nl_BE-rdh-medium`, CC BY 4.0 `en_US-hifi_tts_92-medium`, dll) dan
  banyak voice di-retrain akhir 2026 dengan nama file sama — cek `MODEL_CARD`
  salinan yang benar-benar diunduh.
- **Emosi/English:** VITS ONNX per-voice, English jelas tapi datar, tanpa cloning
  dan tanpa kontrol emosi. Sangat cepat CPU (voice medium ±63 MB).
- **Verdik:** hanya untuk kebutuhan darurat narasi polos dengan voice dari daftar
  commercial-safe; kualitas drama tidak memenuhi bar.

### 18. StyleTTS2
- **Lisensi:** kode MIT; weights pretrained (LJSpeech/LibriTTS) membawa syarat
  README: beri tahu pendengar bahwa suara disintesis kecuali punya izin suara yang
  disintesis/clone dengan consent. Checkpoint HF tanpa metadata lisensi; jalur
  inferensi referensi bergantung paket phonemizer GPL. Proyek diam sejak Mar 2024.
- **Emosi:** style diffusion alpha/beta mengatur campuran style akustik/prosodik,
  bukan emosi terarah; zero-shot style dari referensi pendek menurut paper.
- **Verdik:** berisiko dan usang; keturunannya yang bersih adalah Kokoro.

### Ditolak tanpa tabel detail
F5-TTS (kode MIT, weights CC-BY-NC-4.0), ChatTTS (weights CC-BY-NC-4.0),
XTTS-v2 (Coqui CPML non-komersial). Kualitasnya tidak mengubah verdik monetisasi.

---

## Sintesis untuk WhoaLab

1. **Emosi drama vs kecepatan CPU adalah trade-off nyata, bukan soal belum ketemu.**
   Model dengan kontrol emosi terarah terbaik (IndexTTS vektor, Zonos vektor,
   Dia dialog, Higgs/Fish tag bebas, Maya1 tag) semuanya 1B–35B dan GPU-oriented
   dan/atau lisensinya bersyarat. Yang bersih + CPU-cepat (Nano, Pocket, Kokoro,
   Supertonic) kontrol emosinya terbatas pada tag nonverbal atau tidak ada.
2. **Jalan tengah yang realistis:** Nano sebagai mesin harian (clone cast per
   episode + tag + kalimat pendek bertanda baca kuat), Qwen3-TTS 1.7B VoiceDesign
   sebagai mesin casting/emosi untuk episode yang butuh umur/karakter spesifik
   (render batch lebih awal), CosyVoice3 sebagai pembanding instruksi.
   Pocket/Kokoro/Supertonic untuk quiz dan narasi polos yang butuh cepat.
3. **Cast ganti tiap episode** paling murah dipenuhi cloning (Nano/Pocket) dengan
   bank referensi berlisensi jelas per arketipe (tua, anak, narrator pria/wanita,
   aksen per negara) atau VoiceDesign Qwen. Preset-only (Kokoro/Supertonic/Piper)
   akan terasa repetitif — risiko yang sudah ditandai untuk demonetisasi.
4. **Disk dan token adalah batas Actions yang sering dilupakan:** runner 14 GB SSD;
   weights gated (Pocket cloning, Orpheus, CSM, Higgs) butuh `HF_TOKEN` secret dan
   persetujuan syarat di akun HF. Model 3B+ dengan PyTorch CUDA tidak akan muat/
   tidak akan selesai wajar di CPU 4 vCPU.
5. **Atribusi/kredit** siapkan template deskripsi sejak awal untuk kandidat yang
   membutuhkannya (Pocket CC-BY; Higgs bila pernah dipakai eksperimen; Piper voice
   CC BY). Untuk MIT/Apache, simpan file lisensi + log referensi di repo.

## Rencana uji A/B yang disarankan (sebelum mengunci mesin)

Kalimat sama untuk semua, tanpa pengarahan tempo/pitch manual:
narrator fenomena, karakter takut, karakter skeptis tertawa, karakter tua,
karakter anak, dan satu baris quiz cepat.

1. Chatterbox Nano (clone referensi) vs Turbo (clone sama) vs original
   (`exaggeration` 0,5 dan 0,7) — ukur RTF persis di runner publik 4 vCPU.
2. Qwen3-TTS 1.7B VoiceDesign (deskripsi cast sama) + CustomVoice instruksi emosi;
   catat waktu render per baris di CPU dengan runtime yang akan dipakai produksi.
3. CosyVoice3 instruct clone referensi sama + instruksi emosi singkat.
4. Pocket TTS clone referensi sama (pembanding kecepatan/kualitas tanpa emosi).
5. Kokoro preset sekarang sebagai baseline.

Nilai: emosi terdengar tanpa lebay, umur cast terbaca, konsistensi antar-baris,
kejelasan kata (termasuk nama tempat/angka), RTF dan RAM puncak di Actions,
ukuran unduhan/cache. Pemenang drama dan pemenang quiz boleh berbeda mesin.

## Sumber resmi utama

- Chatterbox (README resmi, status retired, Nano/Turbo, tag): https://raw.githubusercontent.com/resemble-ai/chatterbox/master/README.md
- CosyVoice (repo resmi, Apache-2.0, instruct): https://github.com/QwenAudio/CosyVoice
- Qwen3-TTS (technical report resmi, Apache-2.0, varian 0.6B/1.7B): https://github.com/QwenLM/Qwen3-TTS/raw/refs/heads/main/assets/Qwen3_TTS.pdf
- Pocket TTS (model card resmi, CC-BY-4.0, 100M CPU, cloning): https://huggingface.co/kyutai/pocket-tts/blob/main/README.md
- Kokoro (repo resmi, Apache-2.0, 82M): https://github.com/hexgrad/kokoro
- Supertonic (repo arsip resmi, MIT code, OpenRAIL-M weights, tag): https://github.com/supertone-oss-archive/supertonic
- Dia (repo resmi, Apache-2.0, dialog/tag): https://github.com/nari-labs/dia
- Dia2 (repo resmi `nari-labs/dia2`, Apache-2.0, CUDA 12.8+)
- VoxCPM2 (model card resmi, Apache-2.0, 2B, ±8 GB VRAM): https://huggingface.co/openbmb/VoxCPM2/blob/32279effe8c19989596f05d353d1447f51d9e915/README.md
- Zonos (repo resmi `Zyphra/Zonos`, Apache-2.0, emosi, 6 GB+ VRAM)
- Orpheus (README resmi, Llama-3B, tag): https://github.com/canopyai/Orpheus-TTS/blob/main/README.md
- Sesame CSM (repo resmi, CUDA, base model): https://github.com/SesameAILabs/csm
- Maya1 (model card resmi, Apache-2.0, base Llama-3.2-3B, tag): https://huggingface.co/maya-research/maya1/blob/21c682a0afef8c13a89b2512733c8bf5f0c52eb7/README.md
- Higgs Audio (repo resmi, v3 non-commercial): https://github.com/boson-ai/higgs-audio
- IndexTTS (repo + lisensi resmi bilibili): https://github.com/index-tts/index-tts dan https://github.com/index-tts/index-tts/blob/main/LICENSE
- Spark-TTS (model card resmi, CC-BY-NC-SA): https://huggingface.co/SparkAudio/Spark-TTS-0.5B
- Piper lisensi voice (dokumen resmi): https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/LICENSING.md dan https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/COMMERCIAL_USE.md
- GitHub Actions runner publik 4 vCPU/16 GB/14 GB: https://docs.github.com/en/enterprise-cloud@latest/actions/reference/runners/github-hosted-runners

Angka benchmark CPU komunitas yang dikutip (Qwen int8 RTF, CosyVoice port CPU,
Pocket x86, Zonos CPU, ukuran unduhan Chatterbox) berasal dari peninjau pihak
ketiga pada 2026 dan ditandai sebagai komunitas/estimasi di teks; angka resmi
vendor ditandai sebagai klaim resmi. Semua angka wajib diukur ulang di runner
produksi sebelum keputusan final.
