# match-3-game-with-mini-games

A cozy, fashion-themed match-3 game that will install from the Home Screen and play offline. So far this holds the design and the 3D art samples. There is no playable game yet.

- `docs/`: the game design (draft)
- `art/`: Python scripts that model and render the art in Blender
- `samples/`: the art sample page and its images
- `art/lane/` and `samples/lane/`: the current "Patchwork Lane" painted look. It replaces the older glossy samples.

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

For the Patchwork Lane look, after the same install step:

```sh
mkdir -p renders/lane && cd art/lane
./final.sh                           # all final renders
python pack.py                       # shrink into samples/lane/img
python heroine_art.py                # the heroine, from the owner's artwork in art/original
```
