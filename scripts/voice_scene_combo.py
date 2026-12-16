"""Scene voice gabungan B+E+F — 2026-12-16.

Routing per kalimat (naskah disetujui user):
  1 CosyVoice3 standar : "In 1986, in a quiet village in Cameroon,
                          the night was completely normal."
  2 VoxCPM2 emosi tinggi: "Then the lamps went out, all of them,
                          at the same time!"
  3 Qwen3-TTS whisper  : "Listen. Don't breathe too loud.
                          Something is in the air."
  4 CosyVoice3 standar : "By morning, the village was silent,
                          and nobody knew why."

B/E clone ref yang sama (voice-ab-emotion/ref-father.wav);
F speaker Ryan (timbre beda, clone+instruksi tidak bisa bareng).
Sekali generate per kalimat, tanpa cherry-pick.
Output: out/combo-<model>/NN-*.wav + timings.json
"""
import json
import os
import subprocess
import sys
import time

MODEL = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = os.path.join(ROOT, "voice-ab-emotion", "ref-father.wav")
OUT = os.path.join(ROOT, "out", "combo-" + MODEL)
os.makedirs(OUT, exist_ok=True)

report = {"model": MODEL, "lines": []}


def record(slug, text_in, control, gen_s, dur_s, sr):
    report["lines"].append({
        "slug": slug, "input_text": text_in, "control": control,
        "gen_s": round(gen_s, 1), "dur_s": round(dur_s, 2),
        "sample_rate": sr,
    })
    print(slug, f"gen={gen_s:.1f}s dur={dur_s:.2f}s", flush=True)


def wav_info(path):
    import wave
    with wave.open(path) as w:
        return w.getnframes() / w.getframerate(), w.getframerate()


if MODEL == "cosyvoice3":
    repo = os.environ["COSYVOICE_REPO"]
    sys.path[:0] = [repo, os.path.join(repo, "third_party", "Matcha-TTS")]
    import torch
    import torchaudio as ta
    from cosyvoice.cli.cosyvoice import AutoModel

    report["model_id"] = "FunAudioLLM/Fun-CosyVoice3-0.5B-2512 (inference_instruct2)"
    lines = [
        ("01-cosyvoice3-standar",
         "In 1986, in a quiet village in Cameroon, the night was completely normal."),
        ("04-cosyvoice3-standar",
         "By morning, the village was silent, and nobody knew why."),
    ]
    instruct = ("You are a helpful assistant. "
                "请用平静、中性的语气说一句话。<|endofprompt|>")
    t0 = time.time()
    model = AutoModel(model_dir=os.environ["COSYVOICE_MODEL_DIR"])
    report["load_s"] = round(time.time() - t0, 1)
    print("load", report["load_s"], "s sr", model.sample_rate, flush=True)
    for slug, text in lines:
        torch.manual_seed(1234)
        t = time.time()
        chunks = [j["tts_speech"] for j in model.inference_instruct2(
            text, instruct, REF, stream=False)]
        gen = time.time() - t
        wav = torch.cat(chunks, dim=1)
        ta.save(os.path.join(OUT, slug + ".wav"), wav, model.sample_rate)
        record(slug, text, instruct, gen,
               wav.shape[1] / model.sample_rate, model.sample_rate)

elif MODEL == "voxcpm2":
    cli = os.environ["VOXCPM_CLI"]
    base = os.environ["VOXCPM_BASE_GGUF"]
    acoustic = os.environ["VOXCPM_ACOUSTIC_GGUF"]
    report["model_id"] = ("VoxCPM2 2B GGUF Q8_0+Acoustic F16 via "
                          "llama.cpp-omni voxcpm2-cli, controllable "
                          "cloning ref-father + style prefix")
    slug = "02-voxcpm2-emosi"
    text = "Then the lamps went out, all of them, at the same time!"
    style = ("alarmed, shocked, high-pitched urgent voice, "
             "raising his voice in alarm")
    styled = f"({style}){text}"
    out_path = os.path.join(OUT, slug + ".wav")
    cmd = [cli, "-t", styled, "-r", REF, "-o", out_path,
           "--seed", "1234", "--cfg", "2.0", "--timesteps", "10",
           base, acoustic]
    t = time.time()
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=1800)
    gen = time.time() - t
    print(slug, "rc", r.returncode, r.stdout[-500:], r.stderr[-500:],
          flush=True)
    if r.returncode != 0 or not os.path.exists(out_path):
        raise SystemExit(f"voxcpm2 gagal di {slug}: rc={r.returncode}")
    dur, sr = wav_info(out_path)
    record(slug, styled, style, gen, dur, sr)

elif MODEL == "qwen3tts":
    import torch
    import soundfile as sf
    from qwen_tts import Qwen3TTSModel

    report["model_id"] = ("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice "
                          "(speaker Ryan, instruksi whisper)")
    slug = "03-qwen3tts-whisper"
    text = "Listen. Don't breathe too loud. Something is in the air."
    instruct = ("Whisper very quietly and secretively, hushed, "
                "so nobody else can hear.")
    t0 = time.time()
    model = Qwen3TTSModel.from_pretrained(
        "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice",
        device_map="cpu", dtype=torch.float32,
        attn_implementation="eager")
    report["load_s"] = round(time.time() - t0, 1)
    print("load", report["load_s"], "s", flush=True)
    torch.manual_seed(1234)
    t = time.time()
    wavs, sr = model.generate_custom_voice(
        text=text, language="English", speaker="Ryan",
        instruct=instruct, max_new_tokens=512)
    gen = time.time() - t
    sf.write(os.path.join(OUT, slug + ".wav"), wavs[0], sr)
    record(slug, text, instruct, gen, len(wavs[0]) / sr, sr)

else:
    raise SystemExit(f"model tidak dikenal: {MODEL}")

with open(os.path.join(OUT, "timings.json"), "w") as f:
    json.dump(report, f, indent=1, ensure_ascii=False)
print(json.dumps(report, indent=1, ensure_ascii=False))
