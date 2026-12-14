#!/usr/bin/env python3
"""Upload satu Reel ke Page Facebook WhoaLab via Graph API resmi.

Jalur API murni — TIDAK PERNAH membuka facebook.com di browser, TIDAK PERNAH
login. Kredensial: Page token di ~/.facebook-whoalab/page_token.txt (0600).

Usage:
  fb_api_upload.py <video_file> <description_file> [--clip <clip_key>] [--title <title>]
                   [--schedule <unix_timestamp>]  # video_state=SCHEDULED, 10 mnt-29 hari
  fb_api_upload.py --comment <post_id> <comment_file>  # komentar pin sesudah tayang

Keluar JSON satu baris: {"ok": true, "video_id": ..., "post_id": ..., "url": ...}
Exit codes: 0 sukses; 2 sudah pernah di-post (anti-double); 1 gagal.
Berhasil -> otomatis dicatat ke data/uploads_log.jsonl (platform facebook).
"""
import json
import subprocess
import sys
import time
from pathlib import Path

PAGE_ID = "1453481987850749"
API = "https://graph.facebook.com/v21.0"
TOKEN_FILE = Path.home() / ".facebook-whoalab" / "page_token.txt"
LOG_FILE = Path(__file__).parent / "uploads_log.jsonl"


def curl(args, binary_file=None):
    cmd = ["curl", "-s"] + args
    out = subprocess.run(cmd, capture_output=True, text=(binary_file is None))
    if binary_file is not None:
        out = subprocess.run(cmd, capture_output=True, text=True)
    return out.stdout


def post_form(url, fields):
    args = ["-X", "POST", url]
    for k, v in fields:
        args += ["--data-urlencode", f"{k}={v}"] if not v.startswith("@") else ["--data-urlencode", f"{k}@{v[1:]}"]
    return curl(args)


def main():
    argv = sys.argv[1:]
    if len(argv) < 2:
        print(json.dumps({"ok": False, "error": "usage: fb_api_upload.py <file> <desc_file> [--clip X] [--title T]"}))
        return 1
    if argv[0] == "--comment":
        token = TOKEN_FILE.read_text().strip()
        msg = Path(argv[2]).read_text().strip()
        r = json.loads(post_form(f"{API}/{argv[1]}/comments",
                                 [("message", msg), ("access_token", token)]))
        print(json.dumps({"ok": "id" in r, "comment_id": r.get("id", ""), "error": r.get("error", "")}))
        return 0 if "id" in r else 1
    video_file, desc_file = argv[0], argv[1]
    clip = title = ""
    schedule = 0
    it = iter(range(2, len(argv)))
    for i in it:
        if argv[i] == "--clip":
            clip = argv[i + 1]
        elif argv[i] == "--title":
            title = argv[i + 1]
        elif argv[i] == "--schedule":
            schedule = int(argv[i + 1])

    token = TOKEN_FILE.read_text().strip()
    if not token:
        print(json.dumps({"ok": False, "error": "page token kosong"}))
        return 1

    # Anti-double: clip yang sama tidak boleh dua kali ke FB.
    if clip and LOG_FILE.exists():
        for line in LOG_FILE.read_text().splitlines():
            try:
                e = json.loads(line)
            except Exception:
                continue
            same_page = e.get("page_id") == PAGE_ID
            if e.get("platform") == "facebook" and e.get("clip") == clip and e.get("video_id") and same_page:
                print(json.dumps({"ok": False, "error": "sudah pernah diposting", "video_id": e["video_id"]}))
                return 2

    size = Path(video_file).stat().st_size

    # Fase 1: start
    r = json.loads(post_form(f"{API}/{PAGE_ID}/video_reels",
                             [("upload_phase", "start"), ("access_token", token)]))
    if "video_id" not in r:
        print(json.dumps({"ok": False, "stage": "start", "error": r}))
        return 1
    video_id, upload_url = r["video_id"], r["upload_url"]

    # Fase 2: transfer bytes
    out = subprocess.run(
        ["curl", "-s", "-X", "POST", upload_url,
         "-H", f"Authorization: OAuth {token}",
         "-H", "offset: 0", "-H", f"file_size: {size}",
         "--data-binary", f"@{video_file}"],
        capture_output=True, text=True)
    try:
        r = json.loads(out.stdout)
    except Exception:
        r = {"raw": out.stdout, "stderr": out.stderr}
    if not r.get("success"):
        print(json.dumps({"ok": False, "stage": "transfer", "error": r}))
        return 1

    # Fase 3: finish + publish (deskripsi dari file, apa adanya)
    finish = [("upload_phase", "finish"), ("video_id", video_id),
              ("video_state", "SCHEDULED" if schedule else "PUBLISHED"),
              ("description", f"@{desc_file}")]
    if title:
        finish.append(("title", title))
    if schedule:
        finish.append(("scheduled_publish_time", str(schedule)))
    finish.append(("access_token", token))
    r = json.loads(post_form(f"{API}/{PAGE_ID}/video_reels", finish))
    if not r.get("success"):
        print(json.dumps({"ok": False, "stage": "finish", "error": r}))
        return 1
    post_id = r.get("post_id", "")

    # Poll status sampai published (maks ~3 menit)
    url = f"https://www.facebook.com/reel/{video_id}/"
    published = False
    for _ in range(18):
        time.sleep(10)
        s = json.loads(curl([f"{API}/{video_id}?fields=status,permalink_url&access_token={token}"]))
        st = s.get("status", {})
        ps = st.get("publishing_phase", {}).get("publish_status")
        if ps == "published" or st.get("video_status") == "ready" or (schedule and ps == "scheduled"):
            published = True
            break
        if st.get("video_status") == "error":
            print(json.dumps({"ok": False, "stage": "processing", "error": s}))
            return 1

    entry = {
        "date": time.strftime("%Y-%m-%d"),
        "time_wib": time.strftime("%Y-%m-%d %H:%M"),
        "platform": "facebook",
        "video_id": video_id,
        "post_id": post_id,
        "page_id": PAGE_ID,
        "title": title,
        "clip": clip,
        "kind": "reels",
        "scheduled_publish_time": schedule or None,
        "via": "api-graph",
        "url": url,
    }
    LOG_FILE.parent.mkdir(parents=True, exist_ok=True)
    with open(LOG_FILE, "a") as f:
        f.write(json.dumps(entry, ensure_ascii=False) + "\n")

    print(json.dumps({"ok": True, "video_id": video_id, "post_id": post_id,
                      "url": url, "published_confirmed": published}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
