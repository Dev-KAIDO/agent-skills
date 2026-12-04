#!/usr/bin/env python3
"""Read a reference reel the way an editor would: every few frames, with its cuts and its pace.

    python3 study_reference.py REF.mp4 OUTDIR [--every 2] [--cols 6] [--rows 4] [--width 240] [--cut 0.3]

Writes to OUTDIR:
  sheet_01.jpg ...  contact sheets of every Nth frame, stamped with time and frame number;
                    frames right after a detected cut get a red bar
  timeline.png      per-frame motion energy (white), brightness (yellow) and colourfulness (red)
                    over time, cuts as red lines: speed ramps, flashes and mono-to-colour
                    changes are visible at a glance
  beats.json        fps, duration, cuts, and per shot: start, end, brightness, colour, and how
                    the motion moves through the shot (steady, accelerates into the cut, eases out)

Sampling 15 frames of a 5 s reel shows its looks; sampling every 2nd frame shows how it moves,
which is usually what makes it good. Look at every sheet before writing a beat sheet.

Needs ffmpeg and ffprobe on PATH, numpy and Pillow.
"""
import argparse
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_packets",
                          "-show_entries", "stream=width,height,r_frame_rate,nb_read_packets:format=duration",
                          "-of", "json", path], capture_output=True, text=True, check=True).stdout
    j = json.loads(out)
    s = j["streams"][0]
    num, den = (int(x) for x in s["r_frame_rate"].split("/"))
    return {"w": int(s["width"]), "h": int(s["height"]), "fps": num / den,
            "frames": int(s.get("nb_read_packets", 0)), "duration": float(j["format"]["duration"])}


def frames(path, w, h):
    """Yield every frame as an RGB uint8 array of w x h."""
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", path, "-vf", f"scale={w}:{h}:flags=area",
                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    n = w * h * 3
    while True:
        buf = p.stdout.read(n)
        if len(buf) < n:
            break
        yield np.frombuffer(buf, np.uint8).reshape(h, w, 3)
    p.wait()


def font(size):
    try:
        return ImageFont.load_default(size=size)
    except TypeError:  # Pillow < 10.1
        return ImageFont.load_default()


def hist(f):
    q = (f // 32).astype(np.int32)
    h = np.bincount((q[..., 0] * 64 + q[..., 1] * 8 + q[..., 2]).ravel(), minlength=512).astype(np.float64)
    return h / h.sum()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("ref")
    ap.add_argument("out")
    ap.add_argument("--every", type=int, default=2, help="keep every Nth frame on the sheets")
    ap.add_argument("--cols", type=int, default=6)
    ap.add_argument("--rows", type=int, default=4)
    ap.add_argument("--width", type=int, default=240, help="thumbnail width in px")
    ap.add_argument("--cut", type=float, default=0.3, help="histogram change that counts as a cut (0..1)")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    info = probe(a.ref)
    fps = info["fps"]
    tw = a.width
    th = round(tw * info["h"] / info["w"] / 2) * 2
    aw, ah = 64, max(2, round(64 * info["h"] / info["w"] / 2) * 2)

    # one pass at analysis size for the measurements, one at thumbnail size for the sheets
    motion, luma, colour, hdist, prev, ph = [], [], [], [], None, None
    for f in frames(a.ref, aw, ah):
        g = f.astype(np.float32) / 255
        y = g @ np.array([0.2126, 0.7152, 0.0722], np.float32)
        luma.append(float(y.mean()))
        colour.append(float((g.max(axis=2) - g.min(axis=2)).mean()))
        h = hist(f)
        motion.append(0.0 if prev is None else float(np.abs(y - prev).mean()))
        hdist.append(0.0 if ph is None else float(0.5 * np.abs(h - ph).sum()))
        prev, ph = y, h
    n = len(motion)
    if n < 2:
        sys.exit("could not read frames from " + a.ref)

    # cuts: a big jump in colour distribution that is the local peak; the frame after a cut starts a shot
    cuts = []
    for i in range(1, n):
        lo, hi = max(1, i - 2), min(n, i + 3)
        if hdist[i] >= a.cut and hdist[i] == max(hdist[lo:hi]) and (not cuts or i - cuts[-1] >= 3):
            cuts.append(i)
    m = np.array(motion)
    for c in cuts:
        m[c] = np.nan  # the cut itself is not camera motion
    sm = np.convolve(np.nan_to_num(m, nan=np.nanmedian(m)), np.ones(3) / 3, mode="same")

    bounds = [0] + cuts + [n]
    shots = []
    for s0, s1 in zip(bounds, bounds[1:]):
        seg = sm[s0 + 1:s1] if s1 - s0 > 2 else sm[s0:s1]
        thirds = [float(np.mean(x)) if len(x) else 0.0 for x in np.array_split(seg, 3)]
        start, mid, end = thirds
        if end > 1.6 * max(start, mid, 1e-6):
            shape = "accelerates into the cut"
        elif start > 1.6 * max(mid, end, 1e-6):
            shape = "starts fast, eases out"
        elif max(thirds) < 0.004:
            shape = "near still"
        else:
            shape = "steady"
        shots.append({"t0": round(s0 / fps, 3), "t1": round(s1 / fps, 3), "dur": round((s1 - s0) / fps, 3),
                      "brightness": round(float(np.mean(luma[s0:s1])), 3), "colour": round(float(np.mean(colour[s0:s1])), 3),
                      "motion": [round(x, 4) for x in thirds], "shape": shape})

    # contact sheets
    keep = set(range(0, n, a.every))
    cutset = set(cuts)
    per = a.cols * a.rows
    tiles = []
    for i, f in enumerate(frames(a.ref, tw, th)):
        if i in keep:
            tiles.append((i, f))
    ft = font(max(11, tw // 16))
    sheets = 0
    for s in range(0, len(tiles), per):
        chunk = tiles[s:s + per]
        im = Image.new("RGB", (a.cols * (tw + 4) + 4, a.rows * (th + 4) + 4), (17, 17, 17))
        d = ImageDraw.Draw(im)
        for j, (i, f) in enumerate(chunk):
            x, y = 4 + (j % a.cols) * (tw + 4), 4 + (j // a.cols) * (th + 4)
            im.paste(Image.fromarray(f), (x, y))
            near_cut = any(0 <= i - c < a.every for c in cutset)
            if near_cut:
                d.rectangle([x, y, x + tw - 1, y + 5], fill=(255, 40, 40))
            d.rectangle([x, y + 6, x + tw * 2 // 3, y + 10 + max(11, tw // 16)], fill=(0, 0, 0))
            d.text((x + 4, y + 8), f"{i / fps:5.2f}s  #{i}", fill=(80, 255, 80), font=ft)
        sheets += 1
        im.save(os.path.join(a.out, f"sheet_{sheets:02d}.jpg"), quality=90)

    # timeline chart
    W, H, pad = 1400, 360, 40
    im = Image.new("RGB", (W, H), (14, 14, 14))
    d = ImageDraw.Draw(im)
    X = lambda i: pad + (W - 2 * pad) * i / max(1, n - 1)
    mmax = max(1e-6, float(np.nanmax(sm)))
    for sec in range(int(n / fps) + 1):
        x = X(sec * fps)
        d.line([x, pad, x, H - pad], fill=(45, 45, 45))
        d.text((x + 3, H - pad + 6), f"{sec}s", fill=(150, 150, 150), font=font(13))
    for c in cuts:
        d.line([X(c), pad, X(c), H - pad], fill=(220, 40, 40), width=2)
    for series, col, scale in [(sm / mmax, (255, 255, 255), 1), (np.array(luma), (255, 210, 60), 1), (np.array(colour) / max(1e-6, max(colour)), (255, 70, 70), 1)]:
        pts = [(X(i), H - pad - (H - 2 * pad) * float(v) * scale) for i, v in enumerate(series)]
        d.line(pts, fill=col, width=2)
    d.text((pad, 10), "motion (white)   brightness (yellow)   colour (red)   cuts (red lines)", fill=(200, 200, 200), font=font(14))
    im.save(os.path.join(a.out, "timeline.png"))

    beats = {"source": os.path.basename(a.ref), "fps": round(fps, 3), "duration": round(n / fps, 3), "frames": n,
             "cuts": [{"t": round(c / fps, 3), "frame": c, "score": round(hdist[c], 3)} for c in cuts], "shots": shots}
    with open(os.path.join(a.out, "beats.json"), "w") as fh:
        json.dump(beats, fh, indent=1)

    print(f"{beats['source']}: {beats['duration']} s, {n} frames at {fps:.3g} fps, {len(cuts)} cut(s), {sheets} sheet(s)")
    print(f"{'shot':>4} {'start':>6} {'end':>6} {'dur':>5}  {'bright':>6} {'colour':>6}  pace")
    for k, s in enumerate(shots, 1):
        print(f"{k:>4} {s['t0']:6.2f} {s['t1']:6.2f} {s['dur']:5.2f}  {s['brightness']:6.2f} {s['colour']:6.2f}  {s['shape']}")
    print("Cuts only catch hard cuts. Builds, wipes and dissolves show on the sheets and as slopes in timeline.png.")


if __name__ == "__main__":
    main()
