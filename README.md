# Lusha Office Fighter

An original 16-bit-style arcade tag-team wrestling game set in a high-tech office, starring the BI team.

- `index.html`: the playable game (single file, sprites embedded). Open it in a browser, click the screen, press Enter.
- `arena-preview.html`: the earlier ring and street preview.
- `sprites/`: fighter atlases (png + frame meta `[x,w,h,anchorX,anchorY]`) and the arena background.
- `tools/atlas.py`: turns a green-screen sprite sheet into an atlas: `python3 atlas.py sheet.png out idle,walk1,walk2,punch,grab,thrown,down,win [height]`.
- `tools/ring_layers.py`: cuts a generated ring picture into `sprites/ring_bg.png` (behind the fighters), `ring_ropes.png` and `ring_posts.png` (drawn over them): `python3 tools/ring_layers.py ring.webp sprites/`.
- `tools/engine.src.js`: the match engine source that is assembled into `index.html`.
- `tools/sync_engine.py`: pastes `engine.src.js` into `index.html` (`--check` only compares).
- `tools/soak.js`: headless CPU-vs-CPU soak test. `node tools/soak.js` runs 50 seeded matches and exits non-zero on a stuck fighter, NaN position, out-of-ring position, exception, or an engine block out of sync. Options: `--seeds N`, `--seed S`, `--src FILE`, `--stats`, `-v`.

Controls (P1): WASD move, F strike, G grab, H run, R tag. Real people approve their own character before the game is shared.
