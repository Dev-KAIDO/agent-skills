# 3D & Animated Web — Index (فهرس الويب ثلاثي الأبعاد والمتحرك)

9 skills from [`Moh4696/open-3d-skills`](https://github.com/Moh4696/open-3d-skills) (**MIT**) — one pipeline for building, verifying, and recording 3D/animated websites. Python deps in `requirements.txt` of this folder.

## Build (البناء)

| Skill | When |
|-------|------|
| `threejs-scene/index.md` | Real-time 3D site from code alone: procedural geometry, sky/sun, shadows, AO, bloom, quality tiers @60fps |
| `exploded-view/index.md` | Interactive teardown/cutaway: staged exploded view, x-ray, section cut, pinned labels, part picking |
| `scroll-film/index.md` | Scroll-scrubbed film sections (Apple-style): chained clips, pinned holds, phone versions, reduced motion |
| `cursor-rig/index.md` | Character/portrait that follows the cursor — pose grid + spring-driven canvas player, no 3D model |

## Produce (إنتاج الوسائط)

| Skill | When |
|-------|------|
| `motion-assets/index.md` | Plan + generate AI image/video assets: concept & cost upfront, one style, loop frames, model choice, prompt log |
| `alpha-cutout/index.md` | Transparent video (stacked-alpha MP4 / VP9 alpha WebM) that plays even in Safari |
| `render-reel/index.md` | Product reels in three.js cutting through render looks, timed beat-for-beat to a reference |
| `frame-capture/index.md` | Record any page to a smooth 60 fps MP4 on a virtual clock + labelled A/B comparison |

## Verify (التحقق)

| Skill | When |
|-------|------|
| `site-check/index.md` | Verify before publishing/recording: shots at 3 widths × Chromium+WebKit, frame time, draw calls, errors, overflow, reduced-motion |

**Default flow:** build → `site-check` → record (`frame-capture`) → ship.
**Cross-domain:** media-production queries also route here from `multimedia-content` (video/recording/AI-asset triggers).
