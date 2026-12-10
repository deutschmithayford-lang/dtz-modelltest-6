#!/usr/bin/env python3
"""Erzeugt Erklärvideos (MP4 + WebVTT) aus data/videoN.json.

Schritte je Sachgebiet:
 1. Sprechertext satzweise mit Piper (Stimme de_DE-thorsten-high) vertonen
 2. Pro Satz eine Folie (1920x1080) in den YAPA-Farben rendern (render_slides.cjs)
 3. Folien + Ton mit ffmpeg zu videos/sachgebiet-N.mp4 zusammensetzen,
    Untertitel als videos/sachgebiet-N.vtt
Aufruf: python3 video-tool/make_videos.py VOICE.onnx [N ...]
"""
import json, re, subprocess, sys, wave, shutil
from pathlib import Path
from piper import PiperVoice

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "videos"
WORK = Path(sys.argv[3] if len(sys.argv) > 3 and not sys.argv[3].isdigit() else "/tmp/yapa-video-work")
PAUSE_SENT, PAUSE_SCENE, LEAD = 0.35, 0.9, 0.6

def sentences(text):
    parts = re.split(r'(?<=[.!?])\s+(?=[A-ZÄÖÜ0-9„])', text.strip())
    return [p.strip() for p in parts if p.strip()]

def highlights(visual):
    q = re.findall(r'[„\'‚"]([^“\'‘"]{3,90})[“\'‘"]', visual)
    return [h for h in q if not h.lower().startswith("sachgebiet")][:3]

def ts(t, vtt=True):
    h, r = divmod(t, 3600); m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{s:06.3f}"

def main():
    voice = PiperVoice.load(sys.argv[1])
    areas = [int(a) for a in sys.argv[2:] if a.isdigit()] or list(range(1, 8))
    OUT.mkdir(exist_ok=True)
    for n in areas:
        d = json.loads((ROOT / f"data/video{n}.json").read_text())
        w = WORK / f"a{n}"; shutil.rmtree(w, ignore_errors=True); w.mkdir(parents=True)
        rate = voice.config.sample_rate
        pcm = bytearray(); t = 0.0
        def silence(sec):
            nonlocal t
            pcm.extend(b"\x00\x00" * int(rate * sec)); t += sec
        slides, cues = [], []
        silence(LEAD)
        nsc = len(d["scenes"])
        for sc in d["scenes"]:
            sents = sentences(sc["narration"])
            hl = highlights(sc["visual"])
            for i, s in enumerate(sents):
                tmp = w / "tmp.wav"
                with wave.open(str(tmp), "wb") as wf:
                    voice.synthesize_wav(s, wf)
                with wave.open(str(tmp), "rb") as wf:
                    data = wf.readframes(wf.getnframes())
                start = t
                pcm.extend(data); t += len(data) / 2 / rate
                last = (i == len(sents) - 1)
                silence(PAUSE_SCENE if last else PAUSE_SENT)
                cues.append((start, t - (PAUSE_SCENE if last else PAUSE_SENT), s))
                slides.append({"file": f"s{len(slides):04d}.png", "start": start, "end": t,
                               "area": n, "areaTitle": d["title"], "scene": sc["nr"], "scenes": nsc,
                               "title": sc["title"], "text": s, "hl": hl,
                               "progress": (i + 1) / len(sents)})
        slides[0]["start"] = 0.0
        silence(LEAD); slides[-1]["end"] = t
        with wave.open(str(w / "audio.wav"), "wb") as wf:
            wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(rate); wf.writeframes(bytes(pcm))
        (w / "slides.json").write_text(json.dumps(slides, ensure_ascii=False))
        subprocess.run(["node", str(ROOT / "video-tool/render_slides.cjs"), str(w)], check=True)
        with open(w / "list.txt", "w") as f:
            for sl in slides:
                f.write(f"file '{sl['file']}'\nduration {sl['end'] - sl['start']:.3f}\n")
            f.write(f"file '{slides[-1]['file']}'\n")
        vtt = ["WEBVTT", ""]
        for k, (a, b, s) in enumerate(cues, 1):
            vtt += [str(k), f"{ts(a)} --> {ts(b)}", s, ""]
        (OUT / f"sachgebiet-{n}.vtt").write_text("\n".join(vtt), encoding="utf-8")
        mp4 = OUT / f"sachgebiet-{n}.mp4"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "list.txt",
                        "-i", "audio.wav", "-vf", "fps=10,format=yuv420p", "-c:v", "libx264", "-preset", "medium",
                        "-tune", "stillimage", "-crf", "26", "-c:a", "aac", "-b:a", "96k", "-ac", "1",
                        "-shortest", "-movflags", "+faststart",
                        "-metadata", f"title=Sachgebiet {n}: {d['title']} – YAPA Sachkunde-Trainer § 34a",
                        str(mp4)], cwd=w, check=True)
        print(f"Sachgebiet {n}: {t/60:.1f} min, {len(slides)} Folien, {mp4.stat().st_size/1e6:.1f} MB", flush=True)

if __name__ == "__main__":
    main()
