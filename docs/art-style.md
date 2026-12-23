# Patchwork Lane art style

The owner's paintings and asset pack set the style. Everything new must look like it came from the same set.

## Which source is used

| Used for | Source | Why |
|---|---|---|
| Five pieces, four items, hedge, cow, balloon, chests | `art/original/pack/match-three` | Clean edges and real fabric and wood texture |
| Mira's three outfits and seven accessories | `pack/wardrobe`, `pack/accessories` | **The definitive Mira.** Real outfits on one shared 532 x 1044 canvas |
| Ten fairground icons, navigation and decor | `pack/fairground`, `pack/navigation`, `pack/decor` | Only source |
| App icon | `pack/scenes/Home_Screen_icon.png` | Only source |
| Street, map, fairground, island and eight rooms | `screens_a`, `screens_b`, `fair_island`, `rooms`, enlarged 4x | Same paintings as the pack's scenes, but sharper |
| Mira's portraits, chin on hand | `heroine_happy`, `heroine_hopeful` | Expressions for the level and goals screens |
| Lamb, hydrangea | Cut from the enlarged screens | Not in the pack |
| Panels, buttons, plaques | Built in CSS to match the painted ones | The pack's are flat and can't show stitching |
| Not used | The pack's `prototype-symbols` and `ui` folders | Emoji and flat shapes clash with the paintings |

## Rules for new art

- **Look:** hand-painted storybook. Soft three-quarter view for objects, front view for board pieces. Not glossy plastic, not flat, not photographic.
- **Material:** every object is made of something: felt, linen, satin, oak, brass, stone or leaves. Show the grain or weave. Cream or gold running stitches on cloth.
- **Light:** warm, from the upper left. Soft shading inside the object. No hard black outline and no shadow baked under it.
- **Colors:** burgundy `#6d1a3f`, berry `#93254f`, deep teal `#1f6a6c`, cream `#f1e0c3`, brass `#c98f2e`, oak `#8f5a30`, leaf `#4f7a2c`, hydrangea pink `#e58bb0` and lilac `#9d7fd0`.
- **Motifs:** eight-point quilt star, leaf sprigs, hydrangeas, bunting, scissors, thread.
- **Board pieces:** a distinct outline and a distinct color, readable at 44 pixels. Color must never be the only difference.
- **Mira:** always match the three pictures in `pack/wardrobe`: the same face, deep brown skin, brown eyes, big loose dark curls, warm closed-mouth smile, full bust, defined waist and wide hips. New outfits are cut to fit that figure, and keep her pose and the 532 x 1044 canvas so every accessory still fits.
- **Files:** transparent PNG, no words or numbers painted in, at least 512 pixels on the long side for objects and 2000 for Mira. Backgrounds at least 1300 x 2200 with no buttons.

## Still needed

- Broken versions of seven rooms (the sewing room has half of one)
- Street, map and level backgrounds without words or buttons
- Boss: moths attacking the wardrobe
- Trampoline mini-game, brick-and-gate puzzle with keys, and word puzzle art
- Mira cheering, worried and surprised, matching the definitive Mira
- Golden needle, pincushion and quilt star board pieces
