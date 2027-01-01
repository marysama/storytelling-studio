# Upward Waterfall — Kinder Downfall (desain L lama, BUKAN Roblox)

Tayang target 31 Des 2026 02:00 WIB. Fenomena 48 dtk (42–48), 1440 frame
@30fps default. Voice dikerjakan paralel — bila durasi voice final beda,
skala a/b tiap shot di story.js proporsional terhadap
`config.duration_frames` (urutan/grup beat jangan diubah; angka 1200 di
camAt = awal grup loop ikut digeser). Bahan fakta:
`~/workspace/proactivity/riset-air-terjun-naik-26-des-2026.md` cabang L.

Cast BARU pendaki Peak District (beda dari stormLead/stormPartner/natron/
safari): hikerLead (beanie mustard, kepang pirang, jaket waterproof merah
bata, ransel teal) + hikerPartner (flat cap cokelat, janggut pendek,
jaket teal, syal krem, ransel oranye). Stage `falls` x=510 di
engine/main.js: plateau peat moorland + heather ungu + sungai River
Kinder menuju tepi, tebing gritstone berlapis 30 m (skala panggung
y=4,2), kolam kaki tebing, pagar/jalur pendaki, bukit moor jauh, awan
badai abu. Hero = kolom tetesan air yang jatuh dari tepi lalu terdorong
balik naik melewati tepi (updraft), awan semburan hanyut di atas plateau.

## 8 beat (naskah kasar brief, detik @48 dtk)

1. **hook 0–3,2 dtk (f0–95)** — Frame 0 = cover/thumbnail: kolom air naik
   melewati tepi tebing di tengah, semburan di puncak, teks maks 3 kata
   **"FALLING UP?!"** besar di atas. Lead pojok kanan bawah shock+point.
   Narasi: "This waterfall is falling... up."
2. **pick 3,2–8,5 dtk (f96–255)** — Panel taruhan A GRAVITY GLITCH /
   B THE WIND / C CAMERA TRICK + PICK ONE, air tetap naik di belakang,
   dua cast pojok. Narasi: "Gravity glitch, the wind, or a camera
   trick? Pick A, B, or C."
3. **wide 8,5–14,9 dtk (f256–447)** — Wide aerial moorland: sungai kecil di
   plateau peat/heather mengalir ke tepi tebing gritstone, caption
   lokasi "KINDER DOWNFALL, ENGLAND" + kartu "30 m moorland cliff".
   Angin mulai (wind 0,45). Narasi: "Kinder Downfall, England. Thirty
   metres of water dropping off a moorland cliff."
4. **wind 14,9–21,3 dtk (f448–639)** — Kamera samping: rumput/heather miring
   satu arah, streak angin menghantam muka tebing, 3 panah updraft
   cyan/kuning membelok naik terbaca, kartu "75+ KM/H west wind".
   Wind naik 0,35→1. Narasi: "Then a west wind slams the cliff face —
   over seventy-five kilometres an hour."
5. **reveal 21,3–28,8 dtk (f640–863)** — Close tepi tebing: aliran pecah
   jadi tetesan, terdorong balik melewati tepi, semburan di puncak,
   kartu "UPDRAFT". Panah memudar. Narasi: "The air has nowhere to go
   but up. It catches the falling water and throws it back over the
   edge."
6. **spray 28,8–36,3 dtk (f864–1087)** — Zoom out: awan semburan besar di
   atas plateau, dua cast kecil di lembah (skala manusia), kartu
   "MILES — spray seen from miles away". Narasi: "Gravity never broke.
   The spray cloud can be seen from miles away."
7. **summer 36,3–42,7 dtk (f1088–1279)** — Kontras musim panas: langit
   cerah, awan badai hilang, aliran kurus trickle jatuh normal ke kolam
   (flow 0,16, wind 0), kartu "SUMMER — barely a trickle". Narasi: "In
   summer, this same fall is barely a trickle. Hawaii and India have
   their own upside-down falls."
8. **loop 42,7–48 dtk (f1280–1439)** — Balik komposisi frame 0 persis
   (kamera statis, teks "FALLING UP?!" sama) = loop mulus. Janji besok
   lewat narasi/caption: "So — gravity, wind, or camera trick?
   Tomorrow: true or false — the blood inside you is blue."

## Catatan produksi

- worldAt().falls {flow, wind, spray, arrows, cloud} — semua animasi
  air/angin deterministik per frame di engine/main.js worldState.
- SFX di kata penyebut (wind gust di "wind", spray hiss di "spray"),
  tanpa bed melodis, ±-14 LUFS, caption kuning per frasa, disclosure AI
  Yes, metadata human-editing — dikerjakan tahap voice/finish, bukan di
  sini.
- Judul usulan brief: "The Waterfall That Falls Up #Shorts".
  Pin: "You picked gravity, wind, or camera trick — which one?"
- thumbnail.jpg = frame 0 render (720×1280).
