"""A/B voice test: Chatterbox Nano (CPU), tempo natural, no manual direction.
Refs are Kokoro-generated (Apache-2.0 output) pitch-shifted casting the user
approved; honest limitation: not real elderly/child recordings."""
import time
import torchaudio as ta
from chatterbox.tts_turbo import ChatterboxTurboTTS

LINES = [
    ("chatterbox-grandma.wav",
     "If you hear knocking from the well after midnight, do not answer it.",
     "voice-ab/refs/ref-grandma.wav"),
    ("chatterbox-mia.wav", "Dad? Is that you?", "voice-ab/refs/ref-mia.wav"),
    ("chatterbox-grandma-default.wav",
     "If you hear knocking from the well after midnight, do not answer it.", None),
]
t0 = time.time()
model = ChatterboxTurboTTS.from_pretrained(device="cpu", nano=True)
print("model load", round(time.time() - t0, 1), "s", flush=True)
for name, text, ref in LINES:
    t = time.time()
    wav = model.generate(text, audio_prompt_path=ref) if ref else model.generate(text)
    ta.save("voice-ab/" + name, wav, model.sr)
    print(name, "gen", round(time.time() - t, 1), "s", flush=True)
