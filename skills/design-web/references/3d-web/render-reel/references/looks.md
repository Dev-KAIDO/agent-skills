# The looks: values and traps

Values are given for two subject sizes that were built and recorded: a 2.6 m motorcycle and the demo's 0.6 m motor. Scale anything spatial with the subject; colours, grades and timings do not change.

| | 2.6 m vehicle | 0.6 m machine |
| --- | --- | --- |
| Camera distance, hero | 5.4 | 1.45 |
| Camera distance, close-up | 1.6 to 1.8 | 0.46 to 0.5 |
| Light box x0, x1, z0, z1, h | -1.95, 2.75, -1.3, 2.3, 1.95 | -0.5, 0.7, -0.33, 0.6, 0.5 |
| Tile repeat (`tile`) | 4.8 (0.8 m tiles) | 1.2 (0.2 m tiles) |
| Grid step | 1.6 | 0.4 |
| Point size | 2.0 | 0.5 |
| Shadow camera half-size | 2.2 | 0.6 |
| Camera near plane | 0.05 | 0.01 |

Renderer: ACES filmic tone mapping, PCF soft shadows, `localClippingEnabled` on, antialias off (the composer target has 4x MSAA). Record at a device pixel ratio of 1.5 or 2 and let the encoder scale down; 1 px lines and points look much better supersampled.

## Coral light box

- Build the box smaller than you think and keep the camera outside it. The look is a lit polygon floating in black, with black above the stepped top edges and below the floor's front edge. A camera inside the box fills the frame with wall and loses the shape.
- Walls are unlit shader planes graded on world height: deep red at the floor (0.62, 0.07, 0.09), coral in the middle (0.95, 0.24, 0.22), peach at the top (1.12, 0.74, 0.58), with a soft hot spot behind the subject. Peak values well above 1 turn pink-white under ACES; keep the top near 1.1 and let bloom do the glow.
- The floor is the gradient mirror (`colorA` 0.78, 0.13, 0.15 to `colorB` 0.42, 0.04, 0.06) with reflection 0.34.
- **Silver turns rose gold** if the environment is saturated coral all round: the metal reflects mostly coral. Use `studioEnv('coral')`: coral only behind and below, desaturated, a white overhead softbox and a dim white fill from the camera side. The visible walls stay saturated because they are separate geometry.
- Upward faces reflect the top of the environment. A black sky makes every tank top and fender dark; give the dome a dim grey top and a large overhead softbox.
- Grade: saturation 1, contrast 1.04, vignette 0.25. Bloom 0.22 with threshold 0.95 (lamps and highlights only).

## Mono studio

- Floor: `studioTiles` (grout, cross marks, perforated plates, stencilled text) on the texture mirror, light pool radius about 1.4 x the subject's length, reflection 0.4, blur 1.6.
- **Reflection blur shows a screen-door pattern** when the taps are spaced wider than about 2 texels of a half-size target. Render the mirror at 1/3 size and keep `blur` near 1.5.
- Mirror the camera, not the geometry. Flipping the model upside down for the reflection pass lights its underside from above and puts the wrong highlights in the floor.
- Grid lines every two tiles, a few verticals and a ceiling frame make it read as a viewport. Hide them (and the floor) from the mirror pass.
- Environment `studioEnv('mono')`: white strip softboxes on dark grey. Key 2.0, rim 0.9.
- Grade: saturation 0, contrast 1.12, vignette 0.42, grain 0.035.

## Finish swaps

- Patch only the paint materials. `finishSweep` keeps a material's roughness map variation (it scales, not replaces, roughness).
- A swap is 0.1 to 0.12 s; 0.25 s between swaps reads as a configurator, faster reads as a glitch.
- Choose finishes that differ in value, not just hue (black, a saturated red, white, an orange, a metallic grey), so they read even on a small phone screen.
- Run the scan line from the front so it meets the camera first. Edge strength 7 with bloom gives a bright seam without a halo.

## Glass slab stack

- Three or four plates at 0.45 x the subject's length wide, standing on the floor upper right of frame, turned so the camera sees them at about 60 degrees (oblique reads as glass, face-on reads as a screen).
- Additive white drawings on a 6% grey tint plus white box edges. Section drawings (concentric rings, rows of holes, a cross) read at any size; spec text should be few lines and large.
- Slide in along the camera's right vector with `out3` easing and a 0.05 s stagger; slide out with `in3` before the floor flash.
- Place them where the camera actually sees them: compute the camera's right and forward vectors at that shot and offset from the target. Plates placed "to the right" in world space are easily off screen.

## Breakdown: wireframe and points

- Occluder off for the close-up (x-ray lines read as a drawing); on for the materialise (the unbuilt part needs a dark body).
- Build-on keys mix part height, a per-part jitter and a little per-vertex height, so whole parts pop in order with a slight wipe inside each. Fresh lines flare: the shader writes colour above 1 and bloom catches it.
- **Points burn white when re-formed.** Additive points sitting on the surface stack up; keep opacity around 0.26 to 0.3 on the surface and raise it only while dissolved.
- Drift and spread scale with the subject's size; at close range halve the count (30k is plenty for a 0.6 m subject).
- Bloom 0.55, threshold 0, radius 0.4. Saturation 0 except one red accent in the HUD.

## Materialise

- Clip every material of the subject with one plane (`materialize`) and the wireframe and its occluder with the opposite plane (`wireframe.clip`), driven by the same value, front to back in about 0.1 s with `out2`.
- Shadows are not clipped (three.js default), which keeps the ground contact during the sweep.
- Build the coral box in the same 0.15 to 0.2 s (`lightBox.build`), and fade it from deep red to the full gradient over 0.25 s (`bright`), the floor with it (`uGain`).

## Modelling traps that show up in close-ups

- Profile slabs (`ExtrudeGeometry` with a bevel and `bevelOffset = -bevel`) grow spikes at tight corners when the bevel is large relative to the shape. Keep bevels under about a quarter of the slab's smallest dimension and use straight segments (not a spline) for polygons with sharp turns.
- A cylinder with closed ends hides anything placed exactly at its end; put lenses and decals a few millimetres in front.
- Use `toCreasedNormals` on extrusions so bevels shade smoothly and flat faces stay flat.
