# Animation system: architecture

Status: **design, with the starter five built** (section 10). Code follows this document in small steps (see "Implementation plan").

Scope: every move in the tag-team ring mode, built so the Versus (one-on-one fighting) mode can use the same system.

## 0. Inputs and rules

**Inputs**
- Our current engine: `tools/engine.src.js`, synced into `index.html`. It already has move tables (`MOVES`), a player (`mvAt`) and a move editor (`index.html#editor`).
- The move catalog: `Wrestling-Move-Catalog.md` plus 22 short clips with `clip-index.csv` (512x288, 15 fps). Kept outside the repository as reference material. Section 10 reviews it.
- Gameplay references gathered so far: the 16-bit arcade wrestling clip, the screenshots Erez sent, and two real dropkick photos.

**How references are used**
- Videos and screenshots are **gameplay references only**. From them we take:
  - the order of a move's phases
  - roughly how long each phase lasts
  - where the two bodies are relative to each other
  - when damage lands
- We never copy their sprites, wrestlers, names, costumes, logos or layouts.
- Reference frames stay out of the repository and the game. They are attached to image prompts only as pose guides.
- All game art is original, drawn from our own fighter sprites, under the content rules in `CLAUDE.md`: real coworkers, kind roasts, no weapons, no brand logos.

**Hard limits**
- **One self-contained HTML file:** no network calls, no external scripts.
- **60 fps fixed step:** all timing is in frames, and nothing may allocate heavily per frame.
- **Ring floor:** x 34..350, y 112..198, except on a corner or the apron. Every move must leave both fighters inside it (`clampF` at the end of each step).
- **No stuck states:** every move has a finite length and a guaranteed exit state for both fighters. The soak test enforces this.

## 1. Concepts

| Term | Meaning |
|---|---|
| **Move** | One data record (`MoveDef`) that fully describes an attack, from first frame to both fighters free again. |
| **Role** | `atk` (attacker) and `def` (defender). Double-team moves add `atk2`. |
| **Phase** | One of four stages every move has, in this order: **prep** (preparation), **exec** (execution), **impact**, **recovery**. A phase holds one or more keys. |
| **Key** | One pose for each role, plus positions, held for `d` frames. Keys can glide smoothly into the next key (`tw`). Today's "step" is a key. |
| **Track** | The sequence of keys for one role. The attacker's clock drives every track, so the bodies never drift apart. |
| **Attachment** | While attached, the defender's position is relative to the attacker's (offset `dx`, height `dz`, rotation `r`). Once detached, he moves under normal physics. |
| **Event** | A one-off action fired when a key starts: `hit`, `impact`, `shake`, `sfx`, `banner`, `open`/`close` windows. |
| **Window** | A frame range in which input is read: `escape` (defender can reverse), `cancel` (attacker can chain), `break` (a partner can interrupt). |
| **Archetype** | A reusable move template (for example "lift and slam"). A concrete move is an archetype plus a few overrides. |

## 2. State model

### 2.1 Fighter states (engine level)
The existing states stay; the table groups them by who owns them.

| Group | States | Owner |
|---|---|---|
| Free | idle, walk, run, taunt, block (Versus) | player or CPU input |
| Strike | jab, kick, stomp, dropkick, twhiff | the move player (strike moves) |
| Grapple | lock (tie-up), hold (front facelock), mv (attacker running a move) | the move player |
| Controlled | held, lifted (defender during a move) | the attacker's move |
| Hurt | hit, fall, down, getup, dizzy | physics and timers |
| Pin | pin, pinned, save, savein, saveback | the pin system |
| Ring | climb, perch, dive, apron, stepin, stepout | the ring system |
| End | win, celebrate, dejected | match end |

**Rule:** a fighter in a Controlled state has exactly one owner (`F.by = attacker`). If the owner leaves `mv` for any reason, the defender is released to `down` the same frame. This one rule prevents the "stuck in held" bug class.

### 2.2 Move player states (inside `mv`)
```
          +--------- escape window: reversal ---------+
          |                                           v
 [entry] -> prep -> exec -> impact -> recovery -> [exit]      (atk -> idle, def -> down/stagger/held)
          |          |                    ^
          |          +-- break window: partner save --> both -> hurt states
          +-- interrupted (hit by a third fighter) --> atk -> hit, def -> down
```
- **prep:** the attacker sets up the hold or wind-up. Still attached, still escapable.
- **exec:** the lift, flight or swing. Not escapable. The attacker may be airborne.
- **impact:** the frame damage lands. The defender detaches and is placed at the landing point (`dx`). Hit stop, shake and sound fire here.
- **recovery:** the attacker gets back up. Inputs open again at the end (cancel window). The defender is already in his hurt state, with its own timer.

### 2.3 Defender reaction states
The defender's poses come from a **shared reaction set** (sheet V): every fighter has the same reaction names, so any attacker's move works on any defender.

`grabbed`, `facelocked`, `flipped`, `heldflat`, `heldup` (upside down), `shoulders`, `slammed`, `headdrop`, `fallback`, `atomichit`, `sleepered`, `waistlocked`, `cameled`, `chinlocked`, `legtrapped`, `crabbed`, `dazed`, plus `hit1`, `hit2`, `down`, `getup` from sheet A.

### 2.4 Entry contexts (`ctx`)
`front` (from the facelock hold), `behind`, `running`, `down-head`, `down-legs`, `corner`, `ropes` (rebounding), `top` (perched), `apron`, `team`. The input layer picks the move from: context × button (light/heavy) × defender health tier. That is today's `GRAP` table, generalised.

## 3. Move data (`MoveDef`)

This is the existing `MOVES` format with phases and events made explicit. The fields already in the engine keep their meaning, so today's tables still load.

```js
{
  id: "backbreaker",           // unique key
  name: "CUTTING BOARD",       // shown on screen (our own name)
  arch: "liftslam",            // archetype it starts from (section 4)
  ctx: "front",                // entry context (section 2.4)
  type: "grapple",             // grapple | strike | dive | hold | pin | team
  heavy: 0,                    // 1 = longer hit stop
  dmg: [12,15,17,21,22],       // damage by health tier, or one number
  meter: 8,                    // finisher meter gained on impact
  exit: { atk: "idle", def: "down", defDur: 70 },
  windows: { escape: [0,20], break: [20,60], cancel: [-10,0] },   // frames from move start; negative = from the end
  keys: [                      // one entry per key, in order
    { ph:"prep",   d:20, a:"gr5a", af:"grab", vs:"h", dx:20, tw:1 },
    { ph:"exec",   d:22, a:"gr5a", af:"lift", vs:"l", v:"heldflat", dx:14, dz:30, tw:1 },
    { ph:"exec",   d:12, a:"gr5b", af:"lift", vs:"l", v:"heldflat", dx:8, dz:46, r:0.25, tw:1 },
    { ph:"impact", d:10, a:"gr5c", af:"getup", vs:"l", v:"slammed", dx:6, dz:20, ev:["shake"], tw:1 },
    { ph:"impact", d:18, a:"gr5c", af:"getup", ev:["impact"], dx:30, r:0.6 },
    { ph:"recovery", d:20, a:"idle" }
  ]
}
```

**Key fields**

| Field | Role | Meaning |
|---|---|---|
| `ph` | both | phase this key belongs to (new) |
| `d` | both | frames the key lasts |
| `tw` | both | glide into the next key with smoothstep easing |
| `a`, `af` | atk | the attacker's pose name (a frame of his sheet), and the pose to use if he doesn't have that frame yet |
| `az`, `ar`, `aarc` | atk | the attacker's height, rotation, and extra height in the middle of a glide |
| `adx` | atk | the attacker's own forward travel during the key (new; today only the defender moves) |
| `vs` | def | `h` held standing, `l` lifted, missing = released |
| `v` | def | defender reaction pose (section 2.3) |
| `dx`, `dz`, `r`, `arc` | def | offset from the attacker (facing right), height, rotation, extra glide height |
| `bk` | def | draw the defender behind the attacker |
| `ph`/`spin` | both | turn the pair round, in half turns |
| `vf` | def | the defender ends facing the same way as the attacker |
| `ev` | event | list: `impact`, `shake`, `hit`, `sfx:<name>`, `banner` |
| `hit`, `hx`, `hw`, `hy`, `hh`, `kind`, `dmg` | strike | hitbox and damage for strike keys (section 3.2) |

### 3.1 Positioning rules
- **Origin:** the attacker's feet. +x is the direction the attacker faces. The defender's world position = attacker position + `f*dx`, height `dz`; depth (y) = attacker y + 0.5 (or −0.5 when `bk`).
- **Draw order:** by y. A lifted defender in front of the attacker sorts 2 px forward so his limbs overlap correctly.
- **Room check (new):** before a move starts, test that its widest landing offset (`max |dx|` over impact keys) stays inside the ring floor. If it doesn't, the attacker steps toward the centre during prep (`adx`), or the move turns round (`vf`). This replaces clamping at impact, which can teleport a body.
- **Corners and ropes:** moves with `ctx: "corner"` or `"ropes"` use the corner or rope anchor as their origin instead of the attacker.

### 3.2 Hitboxes and damage
- **Strike keys** (`hit:1`): a box in front of the attacker, `hx..hx+hw` forward and `hy..hy+hh` above the floor. In the ring it connects when the defender's middle is inside the forward range and within 12 px of depth. In Versus the height range is checked against the defender's hurtbox too.
- **Hurtboxes (Versus):** one box per pose: standing 0..96, crouching 0..60, airborne follows `z`, down 0..20. Store them in the atlas metadata as `[x,y,w,h]` per frame, defaulting by pose group.
- **Grapples:** no hitbox. Damage lands on the `impact` event. Contact is decided when the move starts (a range check in `lock`/`hold`).
- **Damage:**
  - `damage = round(base[tier] × (0.85 + 0.05 × power))`. The tier comes from the defender's health: healthy, hurt, hurt-forward, weak, weak-forward.
  - `heavy` adds hit stop (12 frames) and a stronger shake.
  - A hit while `whipped` adds +6 and forces `down`.
- **Hit kinds:**
  - `light`: flinch, `hit1`, 10 frames
  - `stagger`: `hit2`, pushed back, 18 frames
  - `down`: `fall`, then `down`
  - `stun` (Versus): `dazed`, opens a free combo

## 4. Archetypes

Each archetype is a ready-made set of keys. A move picks one and changes only what differs: names, durations, offsets, poses, damage.

For each archetype, the table lists, per phase, the attacker / defender poses, the positions, and the events. The asset column names the original frames each fighter needs.

### A1. Strike (jab, chop, kick, elbow)
| Phase | Attacker | Defender | Position | Events |
|---|---|---|---|---|
| prep | wind-up (`<m>1`) | free | none | none |
| exec | extended (`<m>2`), 3..6 frames | free | none | `hit` key: box in front |
| impact | hold extended | `hit1`/`hit2` | knock-back 2..6 px | damage, hit stop 4, small shake |
| recovery | return to `idle` | hurt timer | none | cancel window: the last 6 frames chain to the next strike |

Transitions: a hit during exec → defender `hit`; a miss → attacker `twhiff` (open to a counter).
Assets: 2 attacker frames per strike. The defender uses shared `hit1`/`hit2`.

### A2. Running strike (dropkick, clothesline, tackle, crossbody)
| Phase | Attacker | Defender | Position | Events |
|---|---|---|---|---|
| prep | `run1`/`run2` loop, rope rebound | free | speed 3.2 px/frame | none |
| exec | take-off (`dkjump`), then airborne (`dropkick`) | free | jump `vz` 5.6, peak ~47 px | `hit` while `z ≥ 30` (feet at chest height) |
| impact | contact pose | `fall` backward | defender knocked 20..40 px | damage, shake 4 |
| recovery | lands in `down`, then `getup` | `down` | none | the attacker is open on the mat (risk) |

Assets: take-off, airborne, landed. The defender uses `fallback`.

### A3. Throw (hip toss, arm drag, headscissors)
prep: grab (`a`), defender `grabbed`. exec: rotate the pair, defender `flipped`, arcing over (`arc` 26..34). impact: defender lands at `dx` 52..58, `down`. recovery: attacker crouch, then `idle`.
Assets: 3 attacker frames (grab, turn, finish). The defender uses shared `flipped`.

### A4. Lift and slam (side slam, power slam, backbreaker, body slam)
| Phase | Attacker | Defender | Position | Events |
|---|---|---|---|---|
| prep | arms around waist (`a`), knees bent | `grabbed` | dx 16..20 | escape window |
| exec | lift to chest (`a`), then high (`b`) | `heldflat` | dz 20 → 46, small rotation | none |
| impact | drop: to a knee (backbreaker), forward onto him (power slam) or standing (body slam) (`c`) | `slammed` | lands at dx 30..42 | `shake` on contact, `impact` |
| recovery | `getup`, then `idle` | `down` | none | none |

Assets: 3 attacker frames (grab, lift, contact). The defender uses `heldflat`, `slammed`.

### A5. Suplex (vertical, snap, back, belly-to-belly)
prep: front facelock or waistlock (`a`), defender `facelocked`. exec: lift to vertical, defender `heldup`, `dz` up to 44, the attacker leans back. impact: both fall backward; the defender lands **behind** the attacker (`dx` −38..−46), `r` −1.1. recovery: attacker `down`, then `getup`.
Assets: 3 attacker frames (set, vertical, fallen back). The defender uses `heldup`.

### A6. Head drop (DDT, bulldog, neckbreaker)
prep: headlock (`a`), defender `facelocked`. exec: the attacker falls back or twists (`b`); the defender tips over (`headdrop` for a DDT, `slammed` for a neckbreaker). impact: the defender's head or neck reaches the mat. Short and sharp: exec is 10..14 frames, with a heavy shake. recovery: attacker seated, then `getup`.
Assets: 3 attacker frames. The defender uses `headdrop` or `slammed`.

### A7. Piledriver and powerbomb (heavy)
| Phase | Attacker | Defender | Position | Events |
|---|---|---|---|---|
| prep | bent over the defender (`a`) | `grabbed` | dx 14..18 | escape window, longest of all moves |
| exec | lift: upside down (piledriver) or onto the shoulders (powerbomb) (`a`/`b`) | `heldup` / `shoulders` | dz up to 60 | crowd build-up, banner |
| impact | drop to the knees (piledriver) or slam forward (powerbomb) (`c`) | `headdrop` / `slammed` | dx 18..36 | `shake`, then `impact`, hit stop 12 |
| recovery | `getup` | `down`, long timer | none | pin opportunity |

Assets: 3 attacker frames. The defender uses `heldup`, `shoulders`, `slammed`, `headdrop`.

### A8. Ground strike (elbow, knee or leg drop, stomp)
ctx: defender `down`, head or legs end (whichever is nearer). prep: stand over him, point or signal (`a`). exec: drop, attacker airborne 6..12 px. impact: `hit` key with the box low (`hy` 0, `hh` 14), `down:1`. recovery: `getup`.
Assets: 2..3 attacker frames. The defender stays `down` and bounces 2 px.

### A9. Hold / submission (sleeper, chinlock, camel clutch, figure-four, crab)
| Phase | Attacker | Defender | Position | Events |
|---|---|---|---|---|
| prep | apply (`a`) | goes into the hold pose | locked offset | none |
| exec (loop) | squeeze loop (`a` ↔ `b`, 16-frame cycle) | hold pose, struggle shake | fixed | damage tick every 30 frames; the defender's button-mash meter |
| impact | none (holds end by escape, rope break or referee check) | none | none | `escape`: both to `idle`/`down`. `ropebreak`: within 18 px of the ropes. Referee checks the arm 3 times |
| recovery | release, then `idle` | `down` or `dazed` | none | none |

Transitions: the loop is the only phase that can last an unbounded time, so it has a hard cap (8 s), after which the hold ends as "referee forces a break". This keeps the no-stuck-state rule.
Assets: 2 attacker frames plus 1 defender hold frame per hold (shared sheet V).

### A10. Dive (top-rope elbow, splash, crossbody, headbutt)
ctx: perched on a corner (`perch`). prep: climb (`climb`), then balance (`perch`, a short taunt). exec: leap (`leap`), flight along a parabola from the post to the target, `z` 42 → 0. impact: hits if the target is in range when `z` reaches 0; otherwise the attacker `crash`es (self-damage). recovery: `getup`.
Assets: `climb`, `perch`, `leap`, the move's flying pose, `crash`. The defender uses `down` or `fallback`.

### A11. Pin and roll-up
Already built (the pin system): a cover with the referee's count, kick-out mashing and partner saves. Animation states: `cover`/`coverhook`/`rollup` for the attacker, `pinned`/`rolledup`/`kickout` for the defender, the referee's `kneel`/`slap`. Listed here so new moves can end in an automatic pin (`exit.pin: true`).

### A12. Double team
Two attackers share one clock. `atk2` has its own track with offsets from `atk`. Entry: the partner is on the apron and gets tagged, or the defender is in the partner's corner. Example: one partner holds the opponent up on his shoulders (A7 exec) while the other dives (A10 exec); the shared impact deals combined damage. Exit: the illegal partner returns to the apron (`stepout`).
Assets: per-move frames for both partners (sheet T and C2 for the partner's ring entry and exit).

## 5. Catalog CSV (input format)

The catalog's CSV index should carry (or be mapped to) these columns. A build script reads it and writes the `MoveDef` list.

| Column | Example | Notes |
|---|---|---|
| `id` | backbreaker | unique, lowercase |
| `move_type` | backbreaker | the generic wrestling name (not ours) |
| `archetype` | liftslam | A1..A12 |
| `context` | front | section 2.4 |
| `ref_files` | backbreaker-1.png;backbreaker-2.png | reference frames, phase order |
| `ref_video` | clip.mp4@0:47-0:54 | video and time range |
| `prep_f`, `exec_f`, `impact_f`, `recovery_f` | 20,34,28,20 | phase lengths at 60 fps, measured from the reference |
| `atk_states` | grab;lift;knee | attacker pose per phase |
| `def_states` | grabbed;heldflat;slammed;down | defender pose per phase |
| `land_dx` | 30 | where the defender lands, px in front (negative = behind) |
| `peak_dz` | 46 | the highest lift |
| `damage` | 17 | base damage at the "hurt" tier |
| `heavy` | 0 | longer hit stop |
| `escape` | 1 | has an escape window |
| `notes` | | free text |

Measuring from video: phase boundaries are taken at the frames where the motion clearly changes (grab set, feet leave the floor, back touches the mat, both settle). Frame counts are converted to 60 fps and then rounded to multiples of 2.

## 6. Transitions

**Between keys:** smoothstep glide when `tw:1`, otherwise a hard cut. Pose changes cut on key boundaries (pixel art, no tweening of the images themselves). Positions and rotations glide.

**Into a move:** from `lock` (tie-up won), `hold` (facelock), a strike state, `run`, or near a downed opponent. The first key's offsets must match the entry state's spacing, so the bodies don't jump. The move editor flags any jump over 6 px.

**Out of a move:**

| End | Attacker | Defender |
|---|---|---|
| normal | `idle` (via `getup` if his last pose was low) | `down` with `defDur`, or `held`/`dazed` for chains |
| escape (reversal) | `hit` or `held` (the roles swap) | `idle` |
| partner break | `hit` | `down` |
| interrupt (third fighter) | `hit`/`down` | released to `down` |
| pin follow-up | `cover` | `pinned` |

**Chains:** a move whose exit is `def: held` can feed straight into a second move (for example lift, then a choice of slam or drop), using the same clock reset.

**Interrupts are always allowed** during prep and recovery, never during exec (no mid-air cancels). Matches still end correctly.

## 7. Assets

### 7.1 Naming
- **Attacker frames:** `<moveid>_<phase><n>` for moves with their own art (`backbreaker_prep1`), or today's sheet-B slots `gr<tier><beat>`. The build keeps a map from move id to frame names.
- **Fallback chain:** frame → `af` → archetype default (`grab`, `lift`, `down`, `idle`). Every move is playable before its art exists.
- **Defender frames:** the shared reaction set (section 2.3). One sheet per fighter covers every move.

### 7.2 Per-fighter sheets
| Sheet | Contents | Status |
|---|---|---|
| A | core: hits, kick, run, dropkick, stomp, get-up, block, taunt | done for 3 of 4; dropkick redo prompt ready |
| B, B5 | grapple attacker frames, 3 per move (grab, lift or turn, contact) | Lahav done; others pending |
| V | defender reactions (17 poses) | done for 3 of 4 |
| D | pins and kick-outs | done for 3 of 4 |
| C, C2 | top rope; entering and leaving the ring | done |
| T | asking for the tag | done for 3 of 4 |
| E, F, G, H | down attacks, running attacks, behind attacks, taunts and finisher | pending |

**Art rules** (from `docs/art-prompts/`):
- realistic, grounded poses with serious faces, not cartoonish
- one reference picture attached per phase
- green background with a fixed grid, one character per sheet
- `tools/atlas_grid.py` cuts sheets and `tools/clean_atlas.py` fixes the palette and anchors

### 7.3 Size budget
About 150 frames per fighter at about 90×100 px, packed in one atlas per fighter, all in one palette of up to 96 colours. The page is 2.5 MB today. The budget is 4 MB, so each new sheet's size is checked before it goes in.

## 8. Implementation plan

Each step is small, testable and leaves the game working.

1. **Phases and events in the data.** Add `ph` to every existing key, plus `ev` lists, and keep reading the old fields. No visible change. Soak frame counts must stay identical.
2. **Owner rule and room check.** Add `F.by`, release on owner loss, and the pre-move room check with an attacker shuffle. Soak: new invariant "no Controlled fighter without an owner".
3. **Windows.** Escape (reversals) and break (partner saves during moves) use the windows from the data. Soak counts reversals and saves.
4. **Archetype templates.** Generate moves from `arch` plus overrides. Existing moves are rewritten as archetype instances, and the editor shows the phase bands.
5. **Holds (A9) and double team (A12)** on the shared player.
6. **CSV import.** `tools/moves_from_csv.py` reads `references/wrestling/*.csv` and writes `MOVES`. The editor fine-tunes, and "Copy all moves" exports back.
7. **Versus:** hurtboxes per frame, the `stun` kind, cancel windows for combos.

**Tests for every step:**
- `node tools/soak.js` (50 and 200 seeds) passes.
- New invariants hold: every move ends within its declared length plus 2 frames; both fighters stay inside the ring floor; no NaN positions.
- Move-editor screenshots for any move whose keys changed.

## 9. Open questions
1. The catalog's CSV has only file, timestamps and notes. The extra columns in section 5 (archetype, phase lengths, poses, damage) are filled in by us, starting with section 10.
2. Reversals: should every grapple be escapable in prep, or only when the defender has more health than the attacker?
3. Holds: decided, a submission wins the match when the defender taps out at 0 HP.
4. Erez still uses his older move code. Moving him onto move tables (step 4) changes how his moves feel, so he needs a playtest.

## 10. Catalog review and the starter five

### 10.1 What the catalog contains
22 clips cut from one gameplay trailer (`clip-index.csv`: file, source start and end, notes). Several are mixed or partial (01, 02, 19). The clips map onto the archetypes like this:

| Clip | Move (catalog label) | Archetype | Our move using it |
|---|---|---|---|
| 03, 05 | backbreaker | A4 lift and slam | CUTTING BOARD (Shahar) |
| 04 | collar-and-elbow tie-up, then neckbreaker | lock-up; A6 head drop | tie-up; HUMMUS DIP (Lahav) |
| 06 | flying elbow drop from the corner | A10 dive | top-rope elbow (everyone) |
| 07, 21 | neckbreaker, then a post-move taunt | A6; taunt | HUMMUS DIP; taunts |
| 08 | double-team drop | A12 double team | planned |
| 09 | running power slam | A4, running entry | HOT PLATE (Shahar), STAGE CRASH (Yair) |
| 10, 11 | seated splash, body splash | A10 / A8 splash | TAHINI SPLASH (Lahav); planned for others |
| 12, 20 | flying crossbody | A10 dive | top-rope crossbody (everyone) |
| 13, 17 | diving headbutt, flying headbutt | A10 dive | planned |
| 14 | diving crossbody from the top ("Bombs Away") | A10 dive | covered by the crossbody |
| 15 | standing sleeper | A9 hold | sleepers (Erez, Shahar, Yair), waistlock (Lahav) |
| 16 | leg lock | A9 hold | figure-four / crab (sheet E) |
| 18 | piledriver | A7 heavy | FINAL CHORUS (Yair) |
| 22 | corner taunt and dive | taunt; A10 | taunt; dives |

### 10.2 Timings measured (clip frames at 15 fps, times 4 for our 60 fps)
These are the reference's rhythm, used as a starting point; our own timings are designed independently and tuned in the move editor.

| Move | Reference | Our design |
|---|---|---|
| Tie-up | about 0.5 s to set, a long struggle, about 1 s to turn it into a hold | lock 60 frames, struggle decided by the mash, then the hold |
| Running power slam | carry about 0.6 s, fall about 0.3 s, both down about 0.7 s | carry 28, fall 12, impact 26, recovery 22 frames |
| Crossbody from the top | flight about 0.9 s, both down about 0.9 s | climb 22, perch up to 70, flight 24, down 20 frames |
| Sleeper | a held loop with the referee checking the arm | apply 16, loop up to 420 frames, damage every 30, tap-out win at 0 HP |
| Taunt | about 2.5 s | 44 frames (it is a risk: the opponent can roll you up) |

### 10.3 The starter five (built)
All of their numbers live in one configurable object, `ACT` in `tools/engine.src.js`, next to the keyframe tables (`MOVES`). It holds damage, cooldowns, interruption rules and hit ranges, so they can be tuned without touching the logic.

| Move | Entry | Phases | Hit detection | Damage | Cooldown | Interrupted by |
|---|---|---|---|---|---|---|
| **Lock-up** | grab near a standing opponent | prep: step together; exec: struggle (both mash, the pair sways toward the loser); impact: winner takes the facelock; recovery: none | range 38 px, depth 12 px | none | none | nothing: the mash decides |
| **Power slam** (running) | RUN, then grab near a standing opponent (Shahar, Yair) | prep: catch and carry (attacker keeps running, `adx`); exec: lift high; impact: fall forward, opponent lands 30 px ahead; recovery: get up | reach 40 px, depth 14 px | 16, heavy hit stop | none | nothing once lifted |
| **Aerial** (top-rope crossbody / elbow) | TAUNT next to a turnbuckle, then attack | prep: climb 22, perch up to 70; exec: flight 24 along an arc; impact: lands on a standing (crossbody) or downed (elbow) opponent; recovery: down | reach 30 px, depth 16 px at landing | 13 / 14; a miss costs the diver 6 | none | a strike knocks him off the perch; a target that moves away makes him crash |
| **Submission** (sleeper) | DOWN+grab from the facelock | prep: apply 16; exec: hold loop, damage tick every 30 frames; impact: none; recovery: release | contact from the hold | 3 per tick; at 0 HP the defender taps out and his team loses | 5 s | defender's escape mash (harder when hurt), rope break near the ropes, referee break at 7 s |
| **Taunt** | TAUNT away from corners | prep: none; exec: pose 44 frames; impact: +10 meter at frame 22; recovery: none | none | none | 1 s | a roll-up by the opponent |

New engine pieces that came with them:
- `startTable()`: starts any keyframe move, used by holds and by the running power slam
- `adx`: an attacker's own travel during a key
- per-move damage in the table (`dmg`)
- per-fighter cooldowns (`cdOk`/`cdSet`)
- the submission states `sub`/`subbed`, which follow the owner rule
- soak test limits and an owner check for the hold

Art each needs (prompts in `docs/art-prompts/`):
- lock-up: `lockup`, `lockwin`, `locklose` (sheet B)
- power slam: `gr` frames of sheet B, and `heldflat`, `slammed` (sheet V)
- aerial: `climb`, `perch`, `leap`, `crossbody`, `crash` (sheet C)
- submission: `sleeper` (attacker, sheet G) and `sleepered` (defender, sheet V)
- taunt: `taunt` (sheet A)
