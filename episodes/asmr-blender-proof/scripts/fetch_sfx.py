#!/usr/bin/env python3
"""Fetch CC0 SFX from Openverse (Freesound index), license=cc0 filter.
Writes MANIFEST.md with per-file source/license. Preview MP3s only
(original WAV needs Freesound OAuth); quality note in manifest."""
import json, pathlib, sys, urllib.parse, urllib.request

QUERIES = {
    "ratchet": "plastic ratchet",
    "plastic": "plastic crinkle",
    "cardboard": "cardboard box open",
}
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "proof/sfx")
out.mkdir(parents=True, exist_ok=True)
lines = ["# SFX manifest (Openverse, license=cc0 filter)", ""]
for name, q in QUERIES.items():
    url = "https://api.openverse.org/v1/audio/?" + urllib.parse.urlencode(
        {"q": q, "license": "cc0", "page_size": 5})
    req = urllib.request.Request(url, headers={"User-Agent": "asmr-studio-proof"})
    try:
        data = json.load(urllib.request.urlopen(req, timeout=60))
    except Exception as e:
        lines.append(f"- {name}: FETCH FAILED {e}"); continue
    got = False
    for r in data.get("results", []):
        src = r.get("url")
        if not src:
            continue
        try:
            req2 = urllib.request.Request(src, headers={"User-Agent": "asmr-studio-proof"})
            blob = urllib.request.urlopen(req2, timeout=60).read()
            if len(blob) < 5000:
                continue
            (out / f"{name}.mp3").write_bytes(blob)
            lines.append(f"- {name}: {r.get('title')} by {r.get('creator')} "
                         f"license={r.get('license')} source={r.get('foreign_landing_url')} bytes={len(blob)}")
            got = True; break
        except Exception as e:
            lines.append(f"- {name}: candidate failed {e}")
    if not got:
        lines.append(f"- {name}: NO CC0 RESULT for '{q}'")
lines += ["", "Note: Openverse does not guarantee licence accuracy; verify each source page before monetised use. Preview MP3 quality, not original WAV."]
(out / "MANIFEST.md").write_text("\n".join(lines) + "\n")
print("\n".join(lines))
