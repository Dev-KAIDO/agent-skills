# Reading a reference reel

The person who sends a reference has already decided what they like about it, but they rarely say. Your job is to find it. In motion pieces it is almost always timing and transitions, which a few sampled frames cannot show.

## Getting the frames

**A file you have.** Run `scripts/study_reference.py ref.mp4 study/ --every 2`. For anything over ten seconds use `--every 3` or `4` for the first pass, then rerun on the interesting stretch (trim it with `ffmpeg -ss 3.0 -t 1.5 -i ref.mp4 part.mp4`).

**A clip that only plays on a web page** (Pinterest, Dribbble, Instagram). Ask before downloading anything; you can usually study it in a browser without saving the file:

1. Open the page and find the `<video>`. Sites stream adaptively and often start at their lowest rendition (240 px wide), which is too small to read. List the page's media requests (`performance.getEntriesByType('resource')`) to find the stream playlist (`.m3u8`); its master playlist names every rendition, and the largest one is often a single fragmented MP4 that can be fetched into a `Blob` and played from an object URL at full size.
2. Seek that video frame by frame and draw each frame onto a canvas (`ctx.drawImage(video, ...)` after the `seeked` event), tiling 12 to 16 frames per canvas with the time written on each tile.
3. Show the canvas as an `<img>` (`canvas.toDataURL`) sized to the viewport and screenshot it. Some pages fight overlays and keep canvases small; an image in a fixed, top-level element is reliable.
4. Draw at the rendition's real size. `drawImage(video, x, y)` without a width and height draws at the current stream's size, which may be a fraction of `videoWidth`.

Study it; do not republish it.

## What to write down

For every shot:

| Field | Example |
| --- | --- |
| Start, end | 0.00 to 0.88 s |
| Look | coral light box, low worm's-eye angle |
| Camera | slow turn (about 10 degrees), then a push-in that accelerates into the cut |
| Inside the shot | none |
| Hand-over | hard cut on the fastest frame of the push-in |

Then the transitions and devices that recur, and anything that loops.

## The reference this skill was built from

A 4.64 s, 25 fps, 720 x 960 reel of a mountain bike ("3D Motion in process"), read every second frame:

| Time | What happens |
| --- | --- |
| 0.00 to 0.60 | Coral light box, stepped walls with dark red cards. Low angle; the bike turns slowly |
| 0.60 to 0.88 | Push-in accelerates hard; the box walls swing past. Hard cut on the fastest frame |
| 0.88 to 1.50 | Mono studio. Opens low on the flank with a bright, high-key floor; cranes up and back fast, decelerating; the floor dims to a spotlit dark |
| 1.50 to 3.08 | Camera nearly locked. The bike swaps model and finish every 0.25 to 0.3 s with short blends (red, orange, white, black, black and red). A stack of glass slabs with wheel drawings slides in from the right at 1.7 s and out at 3.0 s. The floor brightens in the last few frames |
| 3.10 to 3.45 | Hard cut to black. White wireframe draws on part by part, top first (bars, then frame, then wheels), in a close low angle |
| 3.45 to 3.85 | Parts break into particles; a code block types out with one value in red; a big mono label types in |
| 3.85 to 4.36 | Particles re-form into the whole bike as the camera pulls back; a red arc draws across |
| 4.36 to 4.64 | The wireframe turns solid while the coral box builds behind in stepped red blocks that brighten into the gradient. Lands on frame 0, so it loops |

A first build that copied only the four looks, with gentle eased drifts and hard cuts, came out flat; `study_reference.py` on it reports its shots as `near still` and `steady`. The rebuild on the table above reports `accelerates into the cut` and `starts fast, eases out` where the reference does, and that is the difference people see.

## Devices worth recognising

- **Speed ramp into a cut**: motion energy climbs through the end of a shot, the cut lands on its peak. On `timeline.png`, a white spike right before a red line.
- **Ease-out opening**: the next shot starts at speed and settles; a spike right after the red line that decays.
- **Configurator hold**: a flat, low motion line with regular spikes (each swap), often with colourfulness stepping up.
- **Light as transition**: brightness ramps up just before a cut (a flash or a flooded floor), or a shot opens bright and dims.
- **Build-on, dissolve, materialise**: no cut is detected; motion rises smoothly and the sheets show parts appearing.
- **Loop seam**: the last frame matches the first; check by placing them side by side.
