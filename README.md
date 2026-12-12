# Lusha Office Fighter

An original 16-bit-style arcade tag-team wrestling game set in a high-tech office, starring the BI team.

- `index.html`: the playable game (single file, sprites embedded). Open it in a browser, click the screen, press Enter.
- `arena-preview.html`: the earlier ring and street preview.
- `sprites/`: fighter atlases (png + frame meta `[x,w,h,anchorX,anchorY]`) and the arena background.
- `tools/atlas.py`: turns a green-screen sprite sheet into an atlas: `python3 atlas.py sheet.png out idle,walk1,walk2,punch,grab,thrown,down,win [height]`.
- `tools/engine.src.js`: the match engine source that is assembled into `index.html`.

Controls (P1): WASD move, F strike, G grab, H run, R tag. Real people approve their own character before the game is shared.
