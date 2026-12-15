"""A/B proof emosi voice AI — 2026-12-15.

Kalimat English yang sama, 5 emosi, 3 model (job Actions terpisah per model):
  chatterbox : Chatterbox Turbo 350M (pipeline produksi kita), clone ref
               Kokoro am_michael (voice-ab-emotion/ref-father.wav).
               Turbo TIDAK punya dial emosi/instruksi (exaggeration/cfg
               diabaikan); emosi hanya dari tanda baca + tag suara resmi
               [gasp]/[sigh]/[laugh]. Itu yang diuji apa adanya.
  cosyvoice3 : Fun-CosyVoice3-0.5B-2512, inference_instruct2, clone ref sama.
               Instruksi emosi pola resmi repo (Bahasa Mandarin, format
               "You are a helpful assistant. ...<|endofprompt|>").
               Angka 1986 dieja "nineteen eighty-six" khusus model ini
               (frontend tanpa ttsfrd tidak jamin normalisasi angka Inggris);
               bunyi kalimat sama.
  qwen3tts   : Qwen3-TTS-12Hz-1.7B-CustomVoice, speaker Ryan (English male),
               instruksi emosi Bahasa Inggris. 0.6B CustomVoice tidak punya
               instruction control, jadi yang diuji 1.7B. Timbre beda dari
               dua model clone di atas — yang dibandingkan kontrol emosinya.

Output: out/<model>/NN-<emosi>.wav + out/<model>/timings.json
(waktu load + generate per baris, versi paket/model).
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

# (slug, emosi, kalimat dasar)
LINES = [
    ("01-neutral", "In 1986, in a small town in Cameroon, a lake exploded without fire."),
    ("02-fear", "Please... don't open that door. Something is standing behind it."),
    ("03-angry", "You knew the truth all along, and you said nothing!"),
    ("04-sad", "I waited ten years for you to come home."),
    ("05-joyful", "Yes! We actually did it! Ha ha, I knew we could!"),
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


if MODEL == "chatterbox":
    import torch
    import torchaudio as ta
    from chatterbox.tts_turbo import ChatterboxTurboTTS

    report["model_id"] = "Chatterbox Turbo 350M (chatterbox-tts, ChatterboxTurboTTS)"
    report["versions"] = {"chatterbox-tts": pkg_version("chatterbox-tts"),
                          "torch": torch.__version__}
    # Ref 4,18 dtk < syarat Turbo >5 dtk: tile + jeda 0,15 dtk seperti
    # pipeline produksi (scripts/voice_full.py ref_path).
    wav, sr = ta.load(REF)
    gap = torch.zeros(1, int(0.15 * sr))
    tiled = wav
    while tiled.shape[1] / sr < 7.5:
        tiled = torch.cat([tiled, gap, wav], dim=1)
    ref_tiled = os.path.join(OUT, "_ref-tiled.wav")
    ta.save(ref_tiled, tiled, sr)

    # Tag suara resmi Turbo menggantikan bunyi non-kata; kalimat kata sama.
    inputs = {
        "01-neutral": LINES[0][1],
        "02-fear": "[gasp] " + LINES[1][1],
        "03-angry": LINES[2][1],
        "04-sad": "[sigh] " + LINES[3][1],
        "05-joyful": "Yes! We actually did it! [laugh] I knew we could!",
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

elif MODEL == "cosyvoice3":
    repo = os.environ["COSYVOICE_REPO"]
    sys.path[:0] = [repo, os.path.join(repo, "third_party", "Matcha-TTS")]
    import torch
    import torchaudio as ta
    from cosyvoice.cli.cosyvoice import AutoModel

    report["model_id"] = "FunAudioLLM/Fun-CosyVoice3-0.5B-2512 (inference_instruct2)"
    report["versions"] = {"torch": torch.__version__,
                          "transformers": pkg_version("transformers")}
    # Instruksi pola resmi cosyvoice/utils/common.py instruct_list;
    # happy/sad/angry persis dari daftar resmi, neutral/fear pola sama.
    instructs = {
        "01-neutral": "请用平静、中性的语气说一句话。",      # calm, neutral tone
        "02-fear": "请非常害怕地说一句话。",                  # very fearfully
        "03-angry": "请非常生气地说一句话。",                  # very angrily (resmi)
        "04-sad": "请非常伤心地说一句话。",                    # very sadly (resmi)
        "05-joyful": "请非常开心地说一句话。",                 # very happily (resmi)
    }
    texts = {slug: base for slug, base in LINES}
    texts["01-neutral"] = ("In nineteen eighty-six, in a small town in Cameroon, "
                           "a lake exploded without fire.")
    t0 = time.time()
    model = AutoModel(model_dir=os.environ["COSYVOICE_MODEL_DIR"])
    report["load_s"] = round(time.time() - t0, 1)
    print("load", report["load_s"], "s sr", model.sample_rate, flush=True)
    for slug, _base in LINES:
        instruct = f"You are a helpful assistant. {instructs[slug]}<|endofprompt|>"
        torch.manual_seed(1234)
        t = time.time()
        chunks = [j["tts_speech"] for j in model.inference_instruct2(
            texts[slug], instruct, REF, stream=False)]
        gen = time.time() - t
        wav = torch.cat(chunks, dim=1)
        save_wav(os.path.join(OUT, slug + ".wav"), wav, model.sample_rate)
        record(slug, texts[slug], instruct, gen,
               wav.shape[1] / model.sample_rate, model.sample_rate)

elif MODEL == "qwen3tts":
    import torch
    import soundfile as sf
    from qwen_tts import Qwen3TTSModel

    report["model_id"] = "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice (speaker Ryan)"
    report["versions"] = {"qwen-tts": pkg_version("qwen-tts"),
                          "torch": torch.__version__,
                          "transformers": pkg_version("transformers")}
    instructs = {
        "01-neutral": "Speak in a calm, neutral documentary narration tone, at a steady pace.",
        "02-fear": "Speak in a frightened, tense, trembling voice, terrified of what is behind the door.",
        "03-angry": "Speak in a very angry, accusing tone, raising your voice.",
        "04-sad": "Speak in a deeply sad, heartbroken tone, slow and soft.",
        "05-joyful": "Speak joyfully and excitedly, with a light laugh.",
    }
    t0 = time.time()
    # CPU: float32 (bf16 jauh lebih lambat di CPU), attention eager (tanpa flash-attn).
    model = Qwen3TTSModel.from_pretrained(
        "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice",
        device_map="cpu", dtype=torch.float32, attn_implementation="eager")
    report["load_s"] = round(time.time() - t0, 1)
    print("load", report["load_s"], "s", flush=True)
    for slug, base in LINES:
        torch.manual_seed(1234)
        t = time.time()
        wavs, sr = model.generate_custom_voice(
            text=base, language="English", speaker="Ryan",
            instruct=instructs[slug], max_new_tokens=512)
        gen = time.time() - t
        sf.write(os.path.join(OUT, slug + ".wav"), wavs[0], sr)
        record(slug, base, instructs[slug], gen, len(wavs[0]) / sr, sr)

else:
    raise SystemExit(f"model tidak dikenal: {MODEL}")

with open(os.path.join(OUT, "timings.json"), "w") as f:
    json.dump(report, f, indent=1, ensure_ascii=False)
print(json.dumps(report, indent=1, ensure_ascii=False))
