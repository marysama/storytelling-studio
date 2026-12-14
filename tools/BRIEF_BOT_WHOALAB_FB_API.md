# Brief Bot WhoaLab — Upload Facebook via API

Buat bot/AI sebelah yang ngurus WhoaLab. Momen62 tetap dipegang sirosiro, jangan dicampur.

## Aturan main (dari bos, 14 Des 2026)
- WhoaLab Facebook: **1 post per hari, sekitar jam 02:00 WIB** (tengah malam). Jadwal ini sengaja dipilih biar nggak nabrak Momen62 yang rilis siang–malam (slot terakhir 19:30, eksekutor berhenti 22:45).
- Jalur **Graph API resmi saja**. DILARANG membuka facebook.com di browser dan DILARANG mencoba login Facebook dalam bentuk apa pun. Kalau token mati/error: berhenti, lapor ke bos, jangan "perbaiki" dengan login.
- App Meta yang dipakai sama dengan Momen62 ("Momen 62"), tapi **Page token-nya terpisah per Page** — bot WhoaLab hanya pegang Page token WhoaLab, tidak pernah token Momen62.

## Identitas Page
- Page: **WhoaLab**
- Page ID: **1453481987850749**
- Token: Page token, tidak kedaluwarsa, izin `pages_show_list`, `pages_read_engagement`, `pages_manage_posts` (sudah diturunkan & diverifikasi 14 Des 2026 dari user token bos).
- Token induk (user token) kedaluwarsa **3 Feb 2027** — sebelum itu bos perlu perpanjang, kalau tidak Page token ikut mati.

## Serah-terima token (WAJIB via file)
Token TIDAK ada di brief ini dan tidak boleh ditempel di chat (pengalaman 5 Des: dua salinan tempel-chat cacat di perjalanan, ditolak Meta). Bos yang memindahkan token sebagai file `page_token.txt` ke mesin bot WhoaLab, disimpan di:

```
~/.facebook-whoalab/page_token.txt   (chmod 600)
```

## Script upload
`fb_api_upload_whoalab.py` (lampiran terpisah) — adaptasi persis dari script Momen62 yang sudah terbukti jalan, hanya Page ID + path token + path log yang diganti. Sudah lolos cek sintaks; belum pernah dipakai upload sungguhan ke WhoaLab.

```
python3 fb_api_upload_whoalab.py <video.mp4> <deskripsi.txt> --clip <kunci_unik> --title "<judul>"
```

- Keluar JSON satu baris: `{"ok": true, "video_id": ..., "post_id": ..., "url": ...}`
- Exit 2 = clip dengan `--clip` yang sama sudah pernah diposting (anti-double, cek `uploads_log.jsonl` di folder script) — jangan paksa upload ulang.
- Script menunggu status published (poll maks ±3 menit) dan mencatat hasil ke `uploads_log.jsonl`.
- Deskripsi dibaca apa adanya dari file teks — siapkan judul/credit/hashtag di file itu sebelum jalan.

## Kalau token suatu hari harus dibuat ulang
developers.facebook.com → app "Momen 62" → Graph API Explorer → Get User Access Token → centang 3 izin Page di atas → tukar jadi long-lived → simpan ke file txt → kasih ke sirosiro/bos via file, bukan tempel chat. Langkah ini tangan bos sendiri di perangkatnya.
