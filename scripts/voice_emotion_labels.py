"""Label suara untuk reel A/B emosi 2026-12-15 (Chatterbox Turbo, voice bawaan).
Output out/labels/<slug>.wav — dirakit lokal jadi reel gabungan."""
import os
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "out", "labels")
os.makedirs(OUT, exist_ok=True)

LABELS = {
    "intro": "Voice emotion test. Same sentences, five emotions, three models. "
             "First, Chatterbox Turbo. Then, Cosy Voice 3. Then, Qwen 3 T T S.",
    "model-chatterbox": "Model one. Chatterbox Turbo.",
    "model-cosyvoice3": "Model two. Cosy Voice 3.",
    "model-qwen3tts": "Model three. Qwen 3 T T S.",
    "01-neutral": "Neutral narration.",
    "02-fear": "Fear.",
    "03-angry": "Angry.",
    "04-sad": "Sad.",
    "05-joyful": "Joyful, with a light laugh.",
}

import torch
import torchaudio as ta
from chatterbox.tts_turbo import ChatterboxTurboTTS

t0 = time.time()
model = ChatterboxTurboTTS.from_pretrained(device="cpu")
print("load", round(time.time() - t0, 1), "s", flush=True)
for slug, text in LABELS.items():
    torch.manual_seed(7)
    wav = model.generate(text)
    ta.save(os.path.join(OUT, slug + ".wav"), wav, model.sr)
    print(slug, round(wav.shape[1] / model.sr, 2), "s", flush=True)
