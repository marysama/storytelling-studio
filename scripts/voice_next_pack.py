"""Paket voice kandidat berikutnya — 2026-12-16.

User menolak ZONOS3-Mini (jelek). Dua kandidat belum dinilai dalam
format pecah per model per emosi, kalimat drama English yang sama
persis dengan Model A/B/D, 9 emosi file terpisah:

  voxcpm2 : VoxCPM2 2B (Apache-2.0) via llama.cpp-omni GGUF Q8_0,
            controllable cloning dari ref yang sama
            (voice-ab-emotion/ref-father.wav) + instruksi gaya
            dalam kurung di awal teks.
  qwen3tts: Qwen3-TTS 1.7B CustomVoice (Apache-2.0), speaker Ryan,
            instruksi emosi Bahasa Inggris. Timbre beda dari clone
            ref (CustomVoice tidak bisa clone + instruksi sekaligus).

Output: out/<model>/NN-<emosi>.wav + timings.json
Sekali generate per baris, tanpa cherry-pick.
"""
import json
import os
import subprocess
import sys
import time

MODEL = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = os.path.join(ROOT, "voice-ab-emotion", "ref-father.wav")
OUT = os.path.join(ROOT, "out", MODEL)
os.makedirs(OUT, exist_ok=True)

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


def record(slug, text_in, control, gen_s, dur_s, sr):
    report["lines"].append({
        "slug": slug, "input_text": text_in, "control": control,
        "gen_s": round(gen_s, 1), "dur_s": round(dur_s, 2), "sample_rate": sr,
    })
    print(slug, f"gen={gen_s:.1f}s dur={dur_s:.2f}s", flush=True)


def wav_info(path):
    try:
        import wave
        with wave.open(path) as w:
            return w.getnframes() / w.getframerate(), w.getframerate()
    except Exception:
        import soundfile as sf
        info = sf.info(path)
        return info.frames / info.samplerate, info.samplerate


if MODEL == "voxcpm2":
    cli = os.environ["VOXCPM_CLI"]
    base = os.environ["VOXCPM_BASE_GGUF"]
    acoustic = os.environ["VOXCPM_ACOUSTIC_GGUF"]
    report["model_id"] = ("VoxCPM2 2B GGUF Q8_0+Acoustic F16 via "
                          "llama.cpp-omni voxcpm2-cli, controllable "
                          "cloning ref-father + style prefix")
    styles = {
        "01-neutral": "calm neutral voice, steady pace",
        "02-sad": "deeply sad, heartbroken, slow, trembling voice, about to cry",
        "03-crying": "crying, sobbing, choking up, tears in his voice",
        "04-fear": "terrified, fearful, trembling whispering voice, panicking",
        "05-angry": "very angry, furious, shouting, high-pitched enraged voice",
        "06-joyful": "joyful, excited, laughing happily, energetic voice",
        "07-surprised": "shocked, surprised, stunned, gasping voice",
        "08-whisper": "whispering very quietly, hushed secretive voice",
        "09-shout": "shouting loudly, screaming, desperate loud voice",
    }
    help_out = subprocess.run([cli, "--help"], capture_output=True,
                              text=True, timeout=120)
    print("CLI HELP:\n", help_out.stdout[-3000:], help_out.stderr[-1000:],
          flush=True)
    for slug, text in LINES:
        styled = f"({styles[slug]}){text}"
        out_path = os.path.join(OUT, slug + ".wav")
        cmd = [cli, "-t", styled, "-r", REF, "-o", out_path,
               "--seed", "1234", "--cfg", "2.0", "--timesteps", "10",
               base, acoustic]
        t = time.time()
        r = subprocess.run(cmd, capture_output=True, text=True,
                           timeout=1800)
        gen = time.time() - t
        print(slug, "rc", r.returncode, r.stdout[-500:], r.stderr[-500:],
              flush=True)
        if r.returncode != 0 or not os.path.exists(out_path):
            raise SystemExit(f"voxcpm2 gagal di {slug}: rc={r.returncode}")
        dur, sr = wav_info(out_path)
        record(slug, styled, styles[slug], gen, dur, sr)

elif MODEL == "qwen3tts":
    import torch
    import soundfile as sf
    from qwen_tts import Qwen3TTSModel

    report["model_id"] = ("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice "
                          "(speaker Ryan, instruksi emosi)")
    instructs = {
        "01-neutral": "Speak in a calm, neutral tone at a steady pace.",
        "02-sad": "Speak in a deeply sad, heartbroken tone, slow, soft and trembling, on the verge of tears.",
        "03-crying": "Speak while crying and sobbing, choking up, voice breaking with tears.",
        "04-fear": "Speak in a terrified, trembling, panicked voice, afraid of what is behind the door.",
        "05-angry": "Speak in a furious, enraged tone, raising your voice high, shouting in anger.",
        "06-joyful": "Speak joyfully and excitedly, laughing happily with energy.",
        "07-surprised": "Speak in a shocked, stunned, gasping voice, completely surprised.",
        "08-whisper": "Whisper very quietly and secretively, hushed, so nobody else can hear.",
        "09-shout": "Shout loudly and desperately at the top of your voice.",
    }
    t0 = time.time()
    model = Qwen3TTSModel.from_pretrained(
        "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice",
        device_map="cpu", dtype=torch.float32,
        attn_implementation="eager")
    report["load_s"] = round(time.time() - t0, 1)
    print("load", report["load_s"], "s", flush=True)
    for slug, text in LINES:
        torch.manual_seed(1234)
        t = time.time()
        wavs, sr = model.generate_custom_voice(
            text=text, language="English", speaker="Ryan",
            instruct=instructs[slug], max_new_tokens=512)
        gen = time.time() - t
        sf.write(os.path.join(OUT, slug + ".wav"), wavs[0], sr)
        record(slug, text, instructs[slug], gen, len(wavs[0]) / sr, sr)

elif MODEL == "ming":
    # Ming-3.0-tts-0.5B (inclusionAI/Ant Group, MIT kode+weights),
    # #1 open-weights Controlled Voice (Artificial Analysis Okt 2026).
    # Runtime int8 komunitas (MIT) supaya cloning jalan di CPU;
    # upstream BF16 autocast hanya CUDA. Task EMOTION: label emosi
    # resmi Mandarin + clone ref yang sama. crying/whisper/shout
    # tidak ada label resmi -> dipetakan sad/fear/angry (jujur).
    sys.path.insert(0, os.environ["MING_REPO"])
    from int8_runtime import MingTTSInt8

    report["model_id"] = ("inclusionAI/Ming-3.0-tts-0.5B int8 "
                          "(ahmadw) task EMOTION, clone ref-father")
    emotions = {
        "01-neutral": "中性",
        "02-sad": "悲伤",
        "03-crying": "悲伤",
        "04-fear": "恐惧",
        "05-angry": "愤怒",
        "06-joyful": "高兴",
        "07-surprised": "惊讶",
        "08-whisper": "恐惧",
        "09-shout": "愤怒",
    }
    t0 = time.time()
    model = MingTTSInt8("ahmadw/Ming-3.0-tts-0.5B-int8", device="cpu")
    report["load_s"] = round(time.time() - t0, 1)
    print("load", report["load_s"], "s", flush=True)
    for slug, text in LINES:
        out_path = os.path.join(OUT, slug + ".wav")
        t = time.time()
        model.synthesize(
            task="EMOTION", text=text,
            controls={"emotion": emotions[slug]},
            prompt_wav_path=REF, use_spk_emb=True,
            output_path=out_path)
        gen = time.time() - t
        dur, sr = wav_info(out_path)
        record(slug, text, f"EMOTION {emotions[slug]}", gen, dur, sr)

else:
    raise SystemExit(f"model tidak dikenal: {MODEL}")

with open(os.path.join(OUT, "timings.json"), "w") as f:
    json.dump(report, f, indent=1, ensure_ascii=False)
print(json.dumps(report, indent=1, ensure_ascii=False))
