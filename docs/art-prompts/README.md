# Art prompts

Prompts for the fighters' sprite sheets, ready to paste into an image generator. Attach the fighter's reference sprite each time.

## Phase method: don't let the AI guess
Split every move into its key phases and give the generator a real picture for each phase, instead of describing the whole move in words and hoping:
1. **Name the phases.** Most slams have 4: GRAB (the hold is set), TURN or LIFT (the opponent leaves the floor), LANDING (the back hits the mat), IMPACT (the ring shakes, both settle). Strikes have 3: WIND-UP, CONTACT, RECOVERY. Dives have 3: PERCH or TAKE-OFF, AIR, IMPACT.
2. **One frame per phase, both fighters in the same frame**, so the hands really touch. Same camera, same size and same floor line in every frame.
3. **Attach a reference picture for each phase** (a real match photo, or a frame from a wrestling game), next to the two fighter sprites, with the line: `The extra images are pose references only, one per phase, in order: copy body positions and technique, not the people, costumes, logos or background.`
4. In the game, each phase is one step of the move table, so the engine holds each phase for the right time and moves smoothly between them. Fewer, correct frames beat many guessed ones.

`shahar-prompts.md` has the first phase strip (GRILL SLAM) as a test.

**Pose guides.** `pose-guides/` has our own stick-figure phase sheets (blue attacker, red opponent), made with `tools/pose_guide.py`. Attach one as the pose reference when no real photo fits. So far: `running-power-slam.png` (HOT PLATE / STAGE CRASH) and `backbreaker.png` (CUTTING BOARD). Make one with `python3 tools/pose_guide.py <move> <out.png>`.

## Reference pack (from the 16-bit arcade wrestling clip)
Frames cut from the clip you recorded, one picture per phase of each move. They stay on our side as pose references for the image generator: never put them in the game, and never copy their wrestlers, names, costumes or logos. Each fighter's move table has a **Reference pictures** column that says which ones to attach for each move.

| Move type | Files to attach, in phase order |
|---|---|
| Tie-up | lockup-1, lockup-2 |
| Front facelock, suplex set-up | facelock-piledriver-setup-1, facelock-piledriver-setup-2 |
| Suplex | facelock-piledriver-setup-1, suplex-air, backbreaker-4-mat-contact |
| Slam (lift and drop) | backbreaker-1-grab, backbreaker-2-lift, backbreaker-3-mid-turn, backbreaker-4-mat-contact |
| Running power slam | running-powerslam-1, running-powerslam-2 |
| Powerbomb, piledriver | tombstone-1-setup, tombstone-2-lift, tombstone-3-drop |
| DDT, bulldog, neckbreaker | neckbreaker-1 to neckbreaker-4 |
| Sleeper | sleeper |
| Leg holds (figure-four, crab) | leg-lock |
| Elbow, knee and leg drops | elbow-drop-pointing, flying-elbow-impact |
| Splashes, sentons | body-splash-1, body-splash-2, sitdown-splash |
| Top rope | top-rope-perch, flying-elbow-air, flying-elbow-impact, diving-headbutt, flying-headbutt-1, top-rope-crossbody |
| Running crossbody, tackle | flying-crossbody, running-powerslam-1 |
| Double team | double-team-1, double-team-2 |
| Getting up | get-up |

What the clip shows about poses, now written into every prompt: bodies look heavy and planted (wide stance, knees bent, hips low), holds are interlocked so you can read the grip, and each move has 3 or 4 clear phases rather than many in-between poses.

## Keep it realistic, not cartoonish
Every prompt now asks for real wrestling technique, real proportions and serious faces. Two more things help a lot:
- **Attach a real photo of the move as a second image** (for example a screenshot of a real dropkick), and add this line to the prompt: `Use the second image only as a pose reference for body position and technique; do not copy the people, costumes, logos or background.`
- **Generate one or two poses at a time** for important moves instead of the full 10-pose sheet. Fewer poses per image come out less stiff and less cartoonish. Keep the same green background and spacing.

- `shared-prompts.md`: the same prompt for every fighter. Sheets A (core moves), D (pins and kick-outs), V (reactions), C2 (entering the ring), T (asking for the tag). Do these first.
- `<fighter>-prompts.md`: each fighter's own sheets. B (grapple and slams), E (opponent down), F (running), G (behind the opponent), H (taunts and finisher), with a table of his moves.

**Start with Step 0 in `shared-prompts.md`:** a new realistic base sprite per fighter, attached to every later prompt instead of the old one.

Sheet C (top rope) is already in the game for Erez, Lahav, Shahar and Yair.

Rules the slicing tool depends on: flat #00FF00 background, the exact pose count and grid, poses evenly spaced and never touching, one character only, no props in match sheets. Name the result `<fighter>_<sheet>.png` (for example `lahav_A.png`).
