# match-3-game-with-mini-games

A cozy, fashion-themed match-3 game that will install from the Home Screen and play offline. So far this holds the design and the 3D art samples. The first playable level is in `game/`.

- `game/`: the playable Level 24. Run `python3 -m http.server -d game` and open http://localhost:8000. Tests: `node --test game/test/rules.test.mjs`. Win rate: `node game/test/simulate.mjs`.
- `docs/`: the game design, the art style guide and `art-requests.md`, the pictures still to make
- `art/`: Python scripts that model and render the art in Blender
- `samples/`: the art sample page and its images
- `art/lane/` and `samples/lane/`: the current "Patchwork Lane" look. It replaces the older glossy samples.

## Rebuild the art

Needs Python 3.13.

```sh
python3.13 -m venv .venv && . .venv/bin/activate
pip install -r art/requirements.txt
mkdir -p renders && cd art
python pieces.py                     # board pieces
python things.py ice crate hedge stall cowfloat ufo wardrobe i_spool i_ripper i_swap m_soldier m_scout m_queen
bash batch.sh && bash batch2.sh      # houses and every avatar look, about 15 minutes
python pack.py                       # shrink into samples/img
python bundle.py                     # build the page into samples/dist
```

The Patchwork Lane look now uses the owner's own artwork in `art/original/`. To rebuild `samples/lane/img`:

1. Enlarge the four sheets with `art/original/tools/enlarge.py` (its header says what to download) into one folder as `F_0ec7.png` (screens_a), `F_0095.png` (screens_b), `F_23a1.png` (fair_island) and `F_4382.png` (rooms).
2. In `art/lane`, run `python screens.py FOLDER`, then `python assets.py` for the cutouts in `art/original/pack/`.

Which picture is used where, and the rules for new ones, are in `docs/art-style.md`.

The other scripts in `art/lane` are the earlier 3D samples.
