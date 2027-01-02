# Dragon Blood Tree — fenomena "a tree that bleeds" (desain L)

Tayang terjadwal 3 Jan 2027 02:00 WIB (YouTube + Facebook), menepati
janji penutup kuis darah biru ("Tomorrow: a tree that bleeds.").
Fenomena 45 dtk (42–48), 1350 frame @30fps. Fakta terverifikasi malam
ini (UNESCO Socotra / Britannica dragon's blood): Dracaena cinnabari,
endemik Kepulauan Socotra, Yaman, Laut Arab; tinggi s.d. 9 m, mahkota
payung s.d. 12 m, daun hanya di ujung cabang termuda, percabangan
dikotom; resin merah gelap dari batang/cabang terluka, diperdagangkan
sejak zaman kuno (Periplus abad ke-1, Jalur Dupa) sebagai pewarna,
pigmen, obat, pernis biola (termasuk pembuat biola Italia abad ke-18);
warga lokal memakainya untuk mewarnai wol, merekatkan tembikar,
lipstik; IUCN Vulnerable; pohon nasional Yaman. Tidak mengklaim
khasiat obat, tidak menyebut getah = darah.

Cast BARU pasangan pemandu Socotra + botanis lapangan — beda total
dari labTech (kuis darah biru), hikerLead/hikerPartner (waterfall),
stormLead/stormPartner (Lightning), natronLead/natronGuide (Natron):
- socotraGuide (kiri): laki-laki kulit sawo gelap, janggut hitam,
  sorban krem berlipat, kemeja rust-oranye + selempang krem diagonal,
  lilit pinggang indigo bergaris, sandal cokelat.
- botanist (kanan): perempuan kulit sawo, rambut keriting hitam
  mengembang, kemeja lapangan olive + teropong binokular di dada,
  celana khaki, bot cokelat.
Stage baru x=570 di engine/main.js: dataran tinggi kapur arid pucat,
batu-batu kapur, semak jarang, puncak granit jauh mirip Hajhir,
pohon naga latar kecil, cahaya hangat sore. Environment beda total
dari lab mint / pantai / moorland waterfall / prairie badai / danau
soda — dicek stills side-by-side vs 3 episode terakhir saat produksi.

## 7 beat (detik @45 dtk)

1. **hook 0–3,2 (f0–95)** — Frame 0 = thumbnail: pohon payung raksasa
   di plateau kapur, takik di batang meneteskan resin merah gelap
   mengkilap, tetes raksasa, teks "IT BLEEDS?!" Cast shock+point dua
   sisi. Narasi: "Cut this tree... and it bleeds." SFX drip di
   "bleeds".
2. **bet 3,2–9 (f96–269)** — Tiga pil taruhan A REAL BLOOD /
   B RED RESIN / C PAINTED TRICK menghantam bergantian di atas pohon
   + countdown dots. Narasi: "Real blood, red resin, or a painted
   trick? Lock your answer in the comments." SFX tick tiap opsi.
3. **place 9–17,5 (f270–524)** — Pohon + siluet pulau Socotra + pin,
   banner "SOCOTRA, YEMEN", panah ukur 9 m / mahkota 12 m, pil
   "NOWHERE ELSE ON EARTH". Narasi tempat + ukuran. SFX wind gust.
4. **reveal 17,5–24,5 (f525–734)** — Close-up batang terluka: air
   mata resin merah gelap mengalir + tetes jatuh, label "NOT BLOOD"
   dicoret, pil "RED RESIN — DRAGON'S BLOOD". Narasi reveal tengah.
   SFX drip di "resin" + chime di "dragon's blood".
5. **why 24,5–31,5 (f735–944)** — Bongkahan resin + 4 ikon lingkaran
   DYE / PIGMENT / MEDICINE / VIOLIN VARNISH, judul "TRADED FOR
   2,000 YEARS". Narasi perdagangan kuno. SFX tick tiap kegunaan.
6. **twist 31,5–38 (f945–1139)** — Mahkota payung menangkap kabut:
   wisps mist masuk mahkota, tetes di daun, kerucut bayangan ke akar,
   matahari kering. Label "CATCHES MIST" + "SHADES THE ROOTS".
   Narasi twist. SFX wind + shimmer di "mist".
7. **close 38–45 (f1140–1349)** — Balik komposisi frame 0 persis
   (loop) + banner "TOMORROW: A QUIZ / YOUR EYES WILL LOSE".
   Narasi f1200: "One island. One bleeding tree. Tomorrow: a quiz
   your eyes will lose." (janji kuis 4 Jan, selang-seling).

Voice Model B CosyVoice3 (workflow voice-cosy-full.yml, tempo 1.15),
instruct emosi Mandarin per baris, ref narator sama kuis darah biru.
SFX profil "dragontree" di scripts/voice_cosy_full.py, tanpa bed
melodis, ±-14 LUFS. Caption kuning bold per frasa dibakar. Disclosure
AI Yes, metadata human-editing, thumbnail.jpg = frame 0.
Pin persis: "You picked real blood, red resin, or painted trick — which one?"
