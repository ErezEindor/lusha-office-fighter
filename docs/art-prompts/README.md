# Art prompts

Prompts for the fighters' sprite sheets, ready to paste into an image generator. Attach the fighter's reference sprite each time.

## Keep it realistic, not cartoonish
Every prompt now asks for real wrestling technique, real proportions and serious faces. Two more things help a lot:
- **Attach a real photo of the move as a second image** (for example a screenshot of a real dropkick), and add this line to the prompt: `Use the second image only as a pose reference for body position and technique; do not copy the people, costumes, logos or background.`
- **Generate one or two poses at a time** for important moves instead of the full 10-pose sheet. Fewer poses per image come out less stiff and less cartoonish. Keep the same green background and spacing.

- `shared-prompts.md`: the same prompt for every fighter. Sheets A (core moves), D (pins and kick-outs), V (reactions), C2 (entering the ring), T (asking for the tag). Do these first.
- `<fighter>-prompts.md`: each fighter's own sheets. B (grapple and slams), E (opponent down), F (running), G (behind the opponent), H (taunts and finisher), with a table of his moves.

Sheet C (top rope) is already in the game for Erez, Lahav, Shahar and Yair.

Rules the slicing tool depends on: flat #00FF00 background, the exact pose count and grid, poses evenly spaced and never touching, one character only, no props in match sheets. Name the result `<fighter>_<sheet>.png` (for example `lahav_A.png`).
