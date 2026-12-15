"""Paket voice per emosi — 2026-12-15.

Satu suara karakter yang sama (clone ref Kokoro am_michael,
voice-ab-emotion/ref-father.wav), dipecah per emosi, file terpisah
berlabel, kalimat contoh drama English:

  cosyvoice3 : Fun-CosyVoice3-0.5B-2512, inference_instruct2,
               instruksi emosi pola resmi repo (Mandarin).
               happy/sad/angry persis instruct_list resmi; sisanya
               pola sama. Ini model utama paket emosi.
  chatterbox : Chatterbox Turbo 350M pembanding. Turbo TIDAK punya
               dial emosi/instruksi; emosi hanya tanda baca + tag
               suara resmi [gasp]/[sigh]/[laugh]/[cry]/[whisper]?
               (tag tak resmi tidak dipakai; hanya yang terbukti
               di A/B kemarin: gasp/sigh/laugh).

Output: out/<model>/NN-<emosi>.wav + out/<model>/timings.json
"""
import json
import os
import sys
import time

MODEL = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = os.path.join(ROOT, "voice-ab-emotion", "ref-father.wav")
OUT = os.path.join(ROOT, "out", MODEL)
os.makedirs(OUT, exist_ok=True)

# (slug, kalimat drama English)
LINES = [
    ("01-neutral", "My name is Daniel. I came back to this town after ten years."),
    ("02-sad", "I waited ten years for you to come home... and you never did."),
    ("03-crying", "Please, don't leave me again. I can't lose you twice."),
    ("04-fear", "Please... don't open that door. Something is standing behind it."),
    ("05-angry", "You knew the truth all along, and you said nothing!"),
    ("06-joyful", "Yes! We actually did it! Ha ha, I knew we could!"),
    ("07-surprised", "Wait... what? You're alive? But we buried you three years ago!"),
    ("08-whisper", "Listen to me. He's listening. Don't say a word."),
    ("09-shout", "Stop! Don't you dare walk away from me again!"),
]

report = {"model": MODEL, "lines": []}


def save_wav(path, wav, sr):
    import torchaudio as ta
    ta.save(path, wav, sr)


def record(slug, text_in, control, gen_s, dur_s, sr):
    report["lines"].append({
        "slug": slug, "input_text": text_in, "control": control,
        "gen_s": round(gen_s, 1), "dur_s": round(dur_s, 2), "sample_rate": sr,
    })
    print(slug, f"gen={gen_s:.1f}s dur={dur_s:.2f}s", flush=True)


def pkg_version(name):
    try:
        from importlib.metadata import version
        return version(name)
    except Exception:
        return None


if MODEL == "cosyvoice3":
    repo = os.environ["COSYVOICE_REPO"]
    sys.path[:0] = [repo, os.path.join(repo, "third_party", "Matcha-TTS")]
    import torch
    import torchaudio as ta
    from cosyvoice.cli.cosyvoice import AutoModel

    report["model_id"] = "FunAudioLLM/Fun-CosyVoice3-0.5B-2512 (inference_instruct2)"
    report["versions"] = {"torch": torch.__version__,
                          "transformers": pkg_version("transformers")}
    instructs = {
        "01-neutral": "请用平静、中性的语气说一句话。",        # calm neutral
        "02-sad": "请非常伤心地说一句话。",                    # very sadly (resmi)
        "03-crying": "请哭着、哽咽着说一句话。",               # crying, choking up
        "04-fear": "请非常害怕地说一句话。",                   # very fearfully
        "05-angry": "请非常生气地说一句话。",                  # very angrily (resmi)
        "06-joyful": "请非常开心地说一句话。",                 # very happily (resmi)
        "07-surprised": "请非常惊讶地说一句话。",              # very surprised
        "08-whisper": "请用耳语、小声地说一句话。",            # whispering softly
        "09-shout": "请大声喊叫着说一句话。",                  # shouting loudly
    }
    t0 = time.time()
    model = AutoModel(model_dir=os.environ["COSYVOICE_MODEL_DIR"])
    report["load_s"] = round(time.time() - t0, 1)
    print("load", report["load_s"], "s sr", model.sample_rate, flush=True)
    for slug, base in LINES:
        instruct = f"You are a helpful assistant. {instructs[slug]}<|endofprompt|>"
        torch.manual_seed(1234)
        t = time.time()
        chunks = [j["tts_speech"] for j in model.inference_instruct2(
            base, instruct, REF, stream=False)]
        gen = time.time() - t
        wav = torch.cat(chunks, dim=1)
        save_wav(os.path.join(OUT, slug + ".wav"), wav, model.sample_rate)
        record(slug, base, instruct, gen,
               wav.shape[1] / model.sample_rate, model.sample_rate)

elif MODEL == "chatterbox":
    import torch
    import torchaudio as ta
    from chatterbox.tts_turbo import ChatterboxTurboTTS

    report["model_id"] = "Chatterbox Turbo 350M (chatterbox-tts, ChatterboxTurboTTS)"
    report["versions"] = {"chatterbox-tts": pkg_version("chatterbox-tts"),
                          "torch": torch.__version__}
    wav, sr = ta.load(REF)
    gap = torch.zeros(1, int(0.15 * sr))
    tiled = wav
    while tiled.shape[1] / sr < 7.5:
        tiled = torch.cat([tiled, gap, wav], dim=1)
    ref_tiled = os.path.join(OUT, "_ref-tiled.wav")
    ta.save(ref_tiled, tiled, sr)

    inputs = {
        "01-neutral": LINES[0][1],
        "02-sad": "[sigh] " + LINES[1][1],
        "03-crying": LINES[2][1],
        "04-fear": "[gasp] " + LINES[3][1],
        "05-angry": LINES[4][1],
        "06-joyful": "Yes! We actually did it! [laugh] I knew we could!",
        "07-surprised": "[gasp] " + LINES[6][1],
        "08-whisper": LINES[7][1],
        "09-shout": LINES[8][1],
    }
    t0 = time.time()
    model = ChatterboxTurboTTS.from_pretrained(device="cpu")
    report["load_s"] = round(time.time() - t0, 1)
    print("load", report["load_s"], "s", flush=True)
    for slug, _base in LINES:
        text = inputs[slug]
        torch.manual_seed(1234)
        t = time.time()
        wav = model.generate(text, audio_prompt_path=ref_tiled)
        gen = time.time() - t
        save_wav(os.path.join(OUT, slug + ".wav"), wav, model.sr)
        record(slug, text, "tag suara/punctuation saja (Turbo tanpa dial emosi)",
               gen, wav.shape[1] / model.sr, model.sr)

else:
    raise SystemExit(f"model tidak dikenal: {MODEL}")

with open(os.path.join(OUT, "timings.json"), "w") as f:
    json.dump(report, f, indent=1, ensure_ascii=False)
print(json.dumps(report, indent=1, ensure_ascii=False))
