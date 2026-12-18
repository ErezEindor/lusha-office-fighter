# SHAHAR "Medium Rare": personal sheets
Attach Shahar's reference sprite, paste the prompt and the negative prompt. Do the shared sheets first (especially V).

## His moves
| Sheet | Slot | Move | Victim (V) |
|---|---|---|---|
| B | healthy | FLIP THE PATTY (hip toss) | flipped |
| B | hurt STRIKE | SIDE B SUPLEX (vertical suplex) | held upside down, slammed |
| B | hurt GRAB | GRILL SLAM (side slam) | held flat, slammed |
| B | weak | WELL DONE (powerbomb) | on shoulders, slammed |
| E | head STRIKE | SIZZLE ELBOW | down |
| E | head GRAB | THE MARINADE (seated chinlock) | chinlocked |
| E | legs STRIKE | NEEDLE DROP (knee drop) | down |
| E | legs GRAB | SPIN THE RECORD (giant swing) | held flat |
| F | standing STRIKE | SIDE B SPIN (spinning elbow) | knocked flat back |
| F | standing GRAB | FLIP SIDE (running bulldog) | head drop |
| F | down STRIKE | DROP THE NEEDLE (running elbow) | down |
| F | down GRAB | ON THE GRILL (running leg drop) | down |
| G | behind STRIKE | PAN FLIP (atomic drop) | atomic hop |
| G | behind GRAB | REWIND (back suplex) | held upside down, slammed |
| G | hold | LOW AND SLOW (sleeper) | sleepered |

## Sheet B: grapple and slams
Poses 1-4 are the lock-up set (the same for everyone), then two beats (start, finish) for each move by the opponent's health.
Save as: `shahar_B.png`

**Prompt:**
```
16-bit HD pixel art sprite sheet in the exact style of the attached fighter sprite: same person, same face, hair, beard, clothes and colors (glasses only if he wears them in the attachment), detailed small crisp pixels, soft shading, dark outline. Realistic wrestling: every pose looks like a freeze-frame from a real televised pro wrestling match, with correct technique, weight and balance, real physics and natural joint angles. Realistic adult proportions (about 7 heads tall, head not oversized), real muscle and cloth folds. Serious faces: focused, strained, intense or hurt. No cartoon or comic expressions, no big grins, no rubbery or bendy limbs, no exaggerated squash and stretch. Side view, facing RIGHT, full body.
Pure flat #00FF00 green background. 1800x1000. Exactly 12 separate poses in 2 rows of 6, evenly spaced, never touching, same scale. Only this one character: no opponent, no partner (mime any hold as if someone were there).
No ground, no shadow, no effects, no text, no labels, no numbers, no green on the character.
No instruments and no props: no guitar, no bass, no strap across the chest, nothing on the back. Empty hands.

Top row, left to right:
1. LOCK-UP, EVEN: collar-and-elbow tie-up with an invisible opponent in front of him: leaning forward, right hand gripping behind the neck at head height, left hand gripping the elbow at chest height, knees bent, straining.
2. LOCK-UP, WINNING (on top): same grip, standing taller and leaning over the invisible opponent, pushing him down and back, back leg straight and driving, confident gritted teeth.
3. LOCK-UP, LOSING (underneath): same grip, bent backward and pushed lower, knees buckling, leaning back on his heels, straining face.
4. FRONT FACELOCK: standing tall, one arm wrapped down around the head of an invisible opponent bent over in front of him at waist height, forearm under the chin, other hand pressing on the opponent's back.
5. FLIP THE PATTY start: hip pushed out, arm around an invisible waist, twisting to throw.
6. FLIP THE PATTY finish: follow-through, arm sweeping forward like flipping a spatula.
Bottom row, left to right:
7. SIDE B SUPLEX start: arms locked around an invisible waist, lifting it overhead.
8. SIDE B SUPLEX finish: falling backward, arms locked overhead.
9. GRILL SLAM start: lifting an invisible body sideways at chest height.
10. GRILL SLAM finish: dropping to one knee, slamming it down beside him.
11. WELL DONE start: arms raised holding the legs of an invisible person sitting on his shoulders.
12. WELL DONE finish: dropped to both knees, arms driving down.
```
**Negative prompt:** `second character, opponent, props, instrument, guitar, bass, strap, text, numbers, labels, ground, shadow, green, cartoon, chibi, big head, comic expression, big grin, goofy, exaggerated pose, rubbery limbs, squash and stretch`

Frame names (for cutting, in order): `lockup,lockwin,locklose,facelock,gr1a,gr1b,gr2a,gr2b,gr3a,gr3b,gr4a,gr4b`

## Sheet E: opponent down (head and legs)
Slots 1-4 at the head, 5-8 at the legs, 9 pulling up, 10 ankle drag.
Save as: `shahar_E.png`

**Prompt:**
```
16-bit HD pixel art sprite sheet in the exact style of the attached fighter sprite: same person, same face, hair, beard, clothes and colors (glasses only if he wears them in the attachment), detailed small crisp pixels, soft shading, dark outline. Realistic wrestling: every pose looks like a freeze-frame from a real televised pro wrestling match, with correct technique, weight and balance, real physics and natural joint angles. Realistic adult proportions (about 7 heads tall, head not oversized), real muscle and cloth folds. Serious faces: focused, strained, intense or hurt. No cartoon or comic expressions, no big grins, no rubbery or bendy limbs, no exaggerated squash and stretch. Side view, facing RIGHT, full body.
Pure flat #00FF00 green background. 1600x1000. Exactly 10 separate poses in 2 rows of 5, evenly spaced, never touching, same scale. Only this one character: no opponent, no partner (mime any hold as if someone were there).
No ground, no shadow, no effects, no text, no labels, no numbers, no green on the character.
No instruments and no props: no guitar, no bass, no strap across the chest, nothing on the back. Empty hands.

Top row, left to right:
1. SIZZLE ELBOW: elbow raised high, other hand fanning like steam.
2. falling sideways, elbow down.
3. THE MARINADE: kneeling behind an invisible seated opponent, arms locked around the neck.
4. squeezing, chef's-kiss face.
5. NEEDLE DROP: jumping, one knee pointed down like a record needle.
Bottom row, left to right:
6. landed on one knee.
7. SPIN THE RECORD: leaning back, two invisible ankles locked under his arms, starting to spin.
8. spinning hard, leaning far back.
9. pulling an invisible opponent up by both wrists.
10. dragging an invisible opponent by the ankles, walking backward to the LEFT.
```
**Negative prompt:** `second character, opponent, props, instrument, guitar, bass, strap, text, numbers, labels, ground, shadow, green, cartoon, chibi, big head, comic expression, big grin, goofy, exaggerated pose, rubbery limbs, squash and stretch`

## Sheet F: running attacks
Slot 1 hitting the ropes, 2-5 opponent standing, 6-9 opponent down, 10 missed.
Save as: `shahar_F.png`

**Prompt:**
```
16-bit HD pixel art sprite sheet in the exact style of the attached fighter sprite: same person, same face, hair, beard, clothes and colors (glasses only if he wears them in the attachment), detailed small crisp pixels, soft shading, dark outline. Realistic wrestling: every pose looks like a freeze-frame from a real televised pro wrestling match, with correct technique, weight and balance, real physics and natural joint angles. Realistic adult proportions (about 7 heads tall, head not oversized), real muscle and cloth folds. Serious faces: focused, strained, intense or hurt. No cartoon or comic expressions, no big grins, no rubbery or bendy limbs, no exaggerated squash and stretch. Side view, facing RIGHT, full body.
Pure flat #00FF00 green background. 1600x1000. Exactly 10 separate poses in 2 rows of 5, evenly spaced, never touching, same scale. Only this one character: no opponent, no partner (mime any hold as if someone were there).
No ground, no shadow, no effects, no text, no labels, no numbers, no green on the character.
No instruments and no props: no guitar, no bass, no strap across the chest, nothing on the back. Empty hands.

Top row, left to right:
1. back into the ropes, leaning back, arms spread gripping an invisible rope at hip height.
2. SIDE B SPIN: spinning, one elbow swinging out.
3. elbow extended, follow-through.
4. FLIP SIDE: leaping forward, arm hooking an invisible head.
5. falling face-first, arm locked.
Bottom row, left to right:
6. DROP THE NEEDLE: diving forward, elbow pointed down.
7. landed on the elbow.
8. ON THE GRILL: jumping, sitting in the air, leg straight out.
9. landed sitting, leg out.
10. stumbling forward off balance, arms windmilling.
```
**Negative prompt:** `second character, opponent, props, instrument, guitar, bass, strap, text, numbers, labels, ground, shadow, green, ropes, speed lines, cartoon, chibi, big head, comic expression, big grin, goofy, exaggerated pose, rubbery limbs, squash and stretch`

## Sheet G: behind the opponent (8 poses)
Waistlock, his two moves from behind, his hold, a shove.
Save as: `shahar_G.png`

**Prompt:**
```
16-bit HD pixel art sprite sheet in the exact style of the attached fighter sprite: same person, same face, hair, beard, clothes and colors (glasses only if he wears them in the attachment), detailed small crisp pixels, soft shading, dark outline. Realistic wrestling: every pose looks like a freeze-frame from a real televised pro wrestling match, with correct technique, weight and balance, real physics and natural joint angles. Realistic adult proportions (about 7 heads tall, head not oversized), real muscle and cloth folds. Serious faces: focused, strained, intense or hurt. No cartoon or comic expressions, no big grins, no rubbery or bendy limbs, no exaggerated squash and stretch. Side view, facing RIGHT, full body.
Pure flat #00FF00 green background. 1600x1000. Exactly 8 separate poses in 2 rows of 4, evenly spaced, never touching, same scale. Only this one character: no opponent, no partner (mime any hold as if someone were there).
No ground, no shadow, no effects, no text, no labels, no numbers, no green on the character.
No instruments and no props: no guitar, no bass, no strap across the chest, nothing on the back. Empty hands.

Top row, left to right:
1. rear waistlock, arms locked around an invisible waist.
2. PAN FLIP: lifting an invisible body, knee raised.
3. dropping it onto the knee, hands up like tossing a pan.
4. REWIND: arms locked around an invisible waist, lifting.
Bottom row, left to right:
5. arching backward high, feet leaving the mat.
6. LOW AND SLOW: arm around an invisible neck from behind, other hand on the back of the head, calm.
7. squeezing harder, eyes closed.
8. shoving forward with both palms.
```
**Negative prompt:** `second character, opponent, props, instrument, guitar, bass, strap, text, numbers, labels, ground, shadow, green, cartoon, chibi, big head, comic expression, big grin, goofy, exaggerated pose, rubbery limbs, squash and stretch`

## Sheet H: taunts and finisher
3 taunts, then his finisher beat by beat.
Save as: `shahar_H.png`

**Prompt:**
```
16-bit HD pixel art sprite sheet in the exact style of the attached fighter sprite: same person, same face, hair, beard, clothes and colors (glasses only if he wears them in the attachment), detailed small crisp pixels, soft shading, dark outline. Realistic wrestling: every pose looks like a freeze-frame from a real televised pro wrestling match, with correct technique, weight and balance, real physics and natural joint angles. Realistic adult proportions (about 7 heads tall, head not oversized), real muscle and cloth folds. Serious faces: focused, strained, intense or hurt. No cartoon or comic expressions, no big grins, no rubbery or bendy limbs, no exaggerated squash and stretch. Side view, facing RIGHT, full body.
Pure flat #00FF00 green background. 1600x1000. Exactly 10 separate poses in 2 rows of 5, evenly spaced, never touching, same scale. Only this one character: no opponent, no partner (mime any hold as if someone were there).
No ground, no shadow, no effects, no text, no labels, no numbers, no green on the character.
No instruments and no props: no guitar, no bass, no strap across the chest, nothing on the back. Empty hands.

Top row, left to right:
1. TAUNT: DJ scratching an invisible turntable, other hand on an ear, nodding.
2. TAUNT: chef's kiss, fingers to the lips, eyes closed.
3. TAUNT: pointing at the crowd ("DROP THE NEEDLE!").
4. "SCRATCH": both hands spinning invisible records, leaning in.
5. "SIZZLE": hands hovering low, palms down, as over a hot grill, a confident smirk.
Bottom row, left to right:
6. grabbing an invisible opponent around the waist, knees bent.
7. "FLIP": lifting an invisible body overhead, arms straight up, mid-flip.
8. "DROP": slamming down hard, bent forward, arms driving down.
9. "ORDER UP": one hand slapping an invisible service bell, the other pointing up.
10. chef's kiss, eyes closed, proud.
```
**Negative prompt:** `second character, opponent, props, instrument, guitar, bass, strap, text, numbers, labels, ground, shadow, green, cartoon, chibi, big head, comic expression, big grin, goofy, exaggerated pose, rubbery limbs, squash and stretch`

