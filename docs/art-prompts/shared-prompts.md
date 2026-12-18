# Shared sheets: the same prompt for every fighter
Attach the fighter's reference sprite, paste the prompt and the negative prompt. One image per fighter per sheet. Order: A, D, V, C2, T.
Sheet C (top rope) is already done for everyone.

## Step 0: a new, realistic base sprite (do this first)
Every sheet copies "the exact style of the attached fighter sprite", so if the base sprite is cartoonish, every sheet is too. Redraw each fighter's base sprite once in the realistic style, then attach that new sprite to every other prompt.
Attach: the fighter's current sprite (for clothes and colours) and, if you have one, a photo of the person (for the face). Save as `<fighter>_base.png`.

**Prompt (for ChatGPT, no separate negative prompt):**
```
Redraw this character as a single 16-bit HD pixel art fighting-game sprite, standing idle in a wrestling stance. Keep the same person: same face, hair, beard, glasses (only if he has them), clothes and colors as the attached images.
Style: realistic, not cartoonish, like a detailed early-90s arcade wrestling game. Realistic adult proportions, about 7 heads tall, head NOT oversized, real muscle and cloth folds, detailed small crisp pixels, 3 to 4 shading tones per color, dark outline.
Pose: side view, facing RIGHT, full body, solid and grounded: feet apart and planted flat, knees bent, hips low, shoulders squared, fists up at chest height, a serious, focused face.
Pure flat #00FF00 green background, one character only, centered, about 70% of the image height. 1024x1024.
Avoid: cartoon, chibi, big head, big eyes, big grin, comic expression, rubbery limbs, exaggerated proportions, props, instruments, text, logos, ground, shadow.
```

## Sheet A: core moves
Getting hit, kick, run, dropkick, stomp, getting up, block, taunt.
Save as: `<fighter>_A.png`

**Prompt:**
```
16-bit HD pixel art sprite sheet in the exact style of the attached fighter sprite: same person, same face, hair, beard, clothes and colors (glasses only if he wears them in the attachment), detailed small crisp pixels, soft shading, dark outline. Realistic wrestling: every pose looks like a freeze-frame from a real televised pro wrestling match, with correct technique, weight and balance, real physics and natural joint angles. Realistic adult proportions (about 7 heads tall, head not oversized), real muscle and cloth folds. Solid, grounded bodies with real weight: keep each man's own build from the attachment, but wide stance, knees bent, hips low, shoulders squared, feet planted flat. In any hold the attacker's arms are clearly wrapped around the body part he holds, and the grip is readable. Serious faces: focused, strained, intense or hurt. No cartoon or comic expressions, no big grins, no rubbery or bendy limbs, no exaggerated squash and stretch. Side view, facing RIGHT, full body.
Pure flat #00FF00 green background. 1600x1000. Exactly 10 separate poses in 2 rows of 5, evenly spaced, never touching, same scale. Only this one character: no opponent, no partner (mime any hold as if someone were there).
No ground, no shadow, no effects, no text, no labels, no numbers, no green on the character.
No instruments and no props: no guitar, no bass, no strap across the chest, nothing on the back. Empty hands.

Top row, left to right:
1. HIT: recoiling backward from a punch to the face, head snapped back, eyes shut.
2. HIT HARD: staggering backward, off balance, arms out for balance.
3. FRONT KICK: standing on one leg, the other leg extended straight forward at waist height.
4. RUNNING: mid-stride, leaning forward, left leg forward, arms pumping.
5. RUNNING: the opposite stride, right leg forward.
Bottom row, left to right:
6. DROPKICK: airborne, body stretched out straight and flat like a plank at chest height, both feet together pointing forward, soles first, head and shoulders slightly lower than the feet, one arm flung back for balance.
7. STOMP: one knee raised high, about to stomp straight down.
8. GETTING UP: on one knee, one hand pushing up from the floor.
9. BLOCKING: both forearms raised in front of the face, braced, knees bent.
10. TAUNT: playing to the crowd, one fist raised, shouting, confident.
```
**Negative prompt:** `second character, opponent, props, instrument, guitar, bass, strap, text, numbers, labels, ground, shadow, green, cartoon, chibi, big head, comic expression, big grin, goofy, exaggerated pose, rubbery limbs, squash and stretch`

## Dropkick fix (2 poses, every fighter)
The first sheet A dropkick came out seated (bent at the hips). Redo just the dropkick, to match the real references: the body flies flat and straight, feet into the opponent's chest.
Save as: `<fighter>_dropkick.png`. Frame names: `dkjump,dropkick`

**Prompt:**
```
16-bit HD pixel art sprite sheet in the exact style of the attached fighter sprite: same person, same face, hair, beard, clothes and colors (glasses only if he wears them in the attachment), detailed small crisp pixels, soft shading, dark outline. Realistic wrestling: every pose looks like a freeze-frame from a real televised pro wrestling match, with correct technique, weight and balance, real physics and natural joint angles. Realistic adult proportions (about 7 heads tall, head not oversized), real muscle and cloth folds. Solid, grounded bodies with real weight: keep each man's own build from the attachment, but wide stance, knees bent, hips low, shoulders squared, feet planted flat. In any hold the attacker's arms are clearly wrapped around the body part he holds, and the grip is readable. Serious faces: focused, strained, intense or hurt. No cartoon or comic expressions, no big grins, no rubbery or bendy limbs, no exaggerated squash and stretch. Side view, facing RIGHT, full body.
Pure flat #00FF00 green background. 1600x800. Exactly 2 separate poses side by side, evenly spaced, never touching, same scale. Only this one character: no opponent.
No ground, no shadow, no effects, no text, no labels, no numbers, no green on the character.
No instruments and no props. Empty hands.

Left to right:
1. TAKE-OFF: just leaving the ground after a run, both knees tucked up to the chest, body leaning back, arms swinging up.
2. DROPKICK: high in the air, the whole body stretched out straight and flat like a plank, legs together and fully straight, both soles pointing forward, feet slightly higher than the head, back arched a little, one arm flung back behind him for balance, the other arm out to the side. Not sitting, not bent at the hips.
```
**Negative prompt:** `sitting, bent at the hips, knees bent in pose 2, second character, opponent, props, instrument, text, numbers, labels, ground, shadow, green, cartoon, chibi, big head, comic expression, big grin, goofy, exaggerated pose, rubbery limbs, squash and stretch`

## Sheet D: pins and kick-outs
Top row: the one pinning. Bottom row: the one pinned.
Save as: `<fighter>_D.png`

**Prompt:**
```
16-bit HD pixel art sprite sheet in the exact style of the attached fighter sprite: same person, same face, hair, beard, clothes and colors (glasses only if he wears them in the attachment), detailed small crisp pixels, soft shading, dark outline. Realistic wrestling: every pose looks like a freeze-frame from a real televised pro wrestling match, with correct technique, weight and balance, real physics and natural joint angles. Realistic adult proportions (about 7 heads tall, head not oversized), real muscle and cloth folds. Solid, grounded bodies with real weight: keep each man's own build from the attachment, but wide stance, knees bent, hips low, shoulders squared, feet planted flat. In any hold the attacker's arms are clearly wrapped around the body part he holds, and the grip is readable. Serious faces: focused, strained, intense or hurt. No cartoon or comic expressions, no big grins, no rubbery or bendy limbs, no exaggerated squash and stretch. Side view, facing RIGHT, full body.
Pure flat #00FF00 green background. 1600x1000. Exactly 10 separate poses in 2 rows of 5, evenly spaced, never touching, same scale. Only this one character: no opponent, no partner (mime any hold as if someone were there).
No ground, no shadow, no effects, no text, no labels, no numbers, no green on the character.
No instruments and no props: no guitar, no bass, no strap across the chest, nothing on the back. Empty hands.

Top row, left to right (the one pinning):
1. COVER: lying chest-down on top of an invisible opponent, propped up on both straight arms like the top of a push-up, legs stretched out to the LEFT, head raised toward the viewer, determined.
2. COVER WITH A LEG HOOK: lying low and flat across an invisible opponent, head down near the mat on the RIGHT, one arm reaching back to hook and pull up a leg on the LEFT, the other arm pressing on the mat, straining.
3. ROLL-UP: sitting back on the mat, rolling an invisible opponent up into a ball in front of him, both arms hooking under the opponent's legs, leaning back, sneaky grin.
4. SHOCKED AT A KICK-OUT: kneeling up on both knees, both hands on his head, mouth wide open in disbelief.
5. ARGUING THE COUNT: kneeling on one knee, holding up three fingers toward the RIGHT, shouting in protest.
Bottom row, left to right (the one pinned):
6. PINNED: flat on his back, head on the RIGHT, both shoulders on the mat, one leg raised and bent as if hooked, arms flailing, grimacing.
7. KICKING OUT: the same position, one shoulder bursting up off the mat, one arm thrown up, legs kicking, gritted teeth.
8. ROLLED UP: on his back balled up, knees pulled to his chest and feet in the air over his head, arms trapped, surprised face.
9. ESCAPING A ROLL-UP: rolling onto his side toward the LEFT, pushing up with one arm, kicking his legs free.
10. EXHAUSTED AFTER A KICK-OUT: lying on his side, one hand on his chest, breathing hard, eyes half shut.
```
**Negative prompt:** `second character, opponent, referee, standing upright, text, numbers, labels, ground, shadow, green, cartoon, chibi, big head, comic expression, big grin, goofy, exaggerated pose, rubbery limbs, squash and stretch`

## Sheet V: reactions (16 poses)
The victim of every slam and hold, for everyone's moves.
Save as: `<fighter>_V.png`

**Prompt:**
```
16-bit HD pixel art sprite sheet in the exact style of the attached fighter sprite: same person, same face, hair, beard, clothes and colors (glasses only if he wears them in the attachment), detailed small crisp pixels, soft shading, dark outline. Realistic wrestling: every pose looks like a freeze-frame from a real televised pro wrestling match, with correct technique, weight and balance, real physics and natural joint angles. Realistic adult proportions (about 7 heads tall, head not oversized), real muscle and cloth folds. Solid, grounded bodies with real weight: keep each man's own build from the attachment, but wide stance, knees bent, hips low, shoulders squared, feet planted flat. In any hold the attacker's arms are clearly wrapped around the body part he holds, and the grip is readable. Serious faces: focused, strained, intense or hurt. No cartoon or comic expressions, no big grins, no rubbery or bendy limbs, no exaggerated squash and stretch. Side view, facing RIGHT, full body.
Pure flat #00FF00 green background. 2000x1000. Exactly 16 separate poses in 2 rows of 8, evenly spaced, never touching, same scale. Only this one character: no opponent, no partner (mime any hold as if someone were there).
No ground, no shadow, no effects, no text, no labels, no numbers, no green on the character.
No instruments and no props: no guitar, no bass, no strap across the chest, nothing on the back. Empty hands.

Top row, left to right:
1. CAUGHT IN A FACELOCK: bent forward at the waist toward the right, head tucked low at waist height, arms reaching around an invisible waist.
2. FLIPPED: in the air, body horizontal and upside down mid-flip, legs flying over, arms flailing.
3. HELD FLAT: in the air, body horizontal and stiff, face up, head on the LEFT, arms limp, one leg bent.
4. HELD UPSIDE DOWN: in the air, body vertical and upside down, head at the bottom, legs straight up, arms dangling.
5. ON SOMEONE'S SHOULDERS: seated in mid-air, legs bent forward and apart, upper body upright, arms raised in panic.
6. SLAMMED: flat on his back on impact, head on the RIGHT, back flat on the mat, arms out, eyes shut in pain.
7. HEAD DROP: bent forward sharply, head tucked very low as if locked under an arm, legs swinging up behind him.
8. KNOCKED FLAT BACK: airborne, stiff as a board, falling backward toward the LEFT at 45 degrees, arms limp.
Bottom row, left to right:
9. HIT BY AN ATOMIC DROP: hopping up on tiptoe, both hands on his lower back, pained face, teeth gritted.
10. CAUGHT IN A SLEEPER: standing, slumping, knees buckling, eyes half closed, arms dangling.
11. CAUGHT IN A WAISTLOCK: held from behind, looking back over his shoulder, elbows out.
12. CAUGHT IN A CAMEL CLUTCH: lying face down, chest and head pulled up off the mat, arms flailing.
13. CAUGHT IN A CHINLOCK: sitting on the mat, legs out to the RIGHT, head pulled back, hands pulling at an invisible arm on his neck.
14. CAUGHT IN A FIGURE-FOUR: lying on his back, legs crossed and twisted together, sitting up, slapping the mat.
15. CAUGHT IN A CRAB: lying face down, legs bent up behind him, back arched, hands flat on the mat.
16. DAZED: standing wobbly, knees buckling, arms hanging, eyes rolling.
```
**Negative prompt:** `second character, opponent, text, numbers, labels, ground, shadow, green, cartoon, chibi, big head, comic expression, big grin, goofy, exaggerated pose, rubbery limbs, squash and stretch`

## Sheet C2: entering and leaving the ring (6 poses)
Waiting on the apron, ducking in, climbing out.
Save as: `<fighter>_C2.png`

**Prompt:**
```
16-bit HD pixel art sprite sheet in the exact style of the attached fighter sprite: same person, same face, hair, beard, clothes and colors (glasses only if he wears them in the attachment), detailed small crisp pixels, soft shading, dark outline. Realistic wrestling: every pose looks like a freeze-frame from a real televised pro wrestling match, with correct technique, weight and balance, real physics and natural joint angles. Realistic adult proportions (about 7 heads tall, head not oversized), real muscle and cloth folds. Solid, grounded bodies with real weight: keep each man's own build from the attachment, but wide stance, knees bent, hips low, shoulders squared, feet planted flat. In any hold the attacker's arms are clearly wrapped around the body part he holds, and the grip is readable. Serious faces: focused, strained, intense or hurt. No cartoon or comic expressions, no big grins, no rubbery or bendy limbs, no exaggerated squash and stretch. Side view, facing RIGHT, full body.
Pure flat #00FF00 green background. 1500x1000. Exactly 6 separate poses in 2 rows of 3, evenly spaced, never touching, same scale. Only this one character: no opponent, no partner (mime any hold as if someone were there).
No ground, no shadow, no effects, no text, no labels, no numbers, no green on the character.
No instruments and no props: no guitar, no bass, no strap across the chest, nothing on the back. Empty hands.

Top row, left to right:
1. WAITING ON THE APRON: standing outside the ring, side view facing RIGHT, both hands gripping an invisible top rope at chest height, leaning forward slightly, watching intently.
2. DUCKING THROUGH THE ROPES: bent low at the waist, head and shoulders pushing forward between two invisible ropes, one leg lifted and stepping forward through them, one hand pushing an invisible rope up.
3. STEPPING OVER THE TOP ROPE: one leg raised high over an invisible rope at waist height, hands gripping it, body upright, fired up (the hot tag).
Bottom row, left to right:
4. CLIMBING OUT TO THE APRON: facing LEFT, bent forward, one leg already through between invisible ropes behind him, one hand on the top rope, looking back over his shoulder.
5. SLIDING IN UNDER THE BOTTOM ROPE: lying on his belly, sliding forward to the RIGHT, arms reaching ahead, legs straight behind.
6. ROLLING OUT OF THE RING: curled on his side mid-roll toward the LEFT, knees tucked, one arm over his head.
```
**Negative prompt:** `ropes, ring, posts, second character, text, numbers, labels, ground, shadow, green, cartoon, chibi, big head, comic expression, big grin, goofy, exaggerated pose, rubbery limbs, squash and stretch`

## Sheet T: asking for the tag
Top row: the partner on the apron. Bottom row: the hurt fighter in the ring.
Save as: `<fighter>_T.png`

**Prompt:**
```
16-bit HD pixel art sprite sheet in the exact style of the attached fighter sprite: same person, same face, hair, beard, clothes and colors (glasses only if he wears them in the attachment), detailed small crisp pixels, soft shading, dark outline. Realistic wrestling: every pose looks like a freeze-frame from a real televised pro wrestling match, with correct technique, weight and balance, real physics and natural joint angles. Realistic adult proportions (about 7 heads tall, head not oversized), real muscle and cloth folds. Solid, grounded bodies with real weight: keep each man's own build from the attachment, but wide stance, knees bent, hips low, shoulders squared, feet planted flat. In any hold the attacker's arms are clearly wrapped around the body part he holds, and the grip is readable. Serious faces: focused, strained, intense or hurt. No cartoon or comic expressions, no big grins, no rubbery or bendy limbs, no exaggerated squash and stretch. Side view, facing RIGHT, full body.
Pure flat #00FF00 green background. 1600x1000. Exactly 10 separate poses in 2 rows of 5, evenly spaced, never touching, same scale. Only this one character: no opponent, no partner (mime any hold as if someone were there).
No ground, no shadow, no effects, no text, no labels, no numbers, no green on the character.
No instruments and no props: no guitar, no bass, no strap across the chest, nothing on the back. Empty hands.

Top row, left to right (on the apron, outside the ring, waiting partner): 1. pointing angrily across the ring at the opponent, shouting a challenge; 2. asking for the tag, one arm stretched far forward with the open hand up, other hand on the invisible rope, shouting; 3. clapping both hands high over the head to rally the partner, mouth open shouting; 4. slapping the open palm hard on an invisible turnbuckle beside him, fired up; 5. cupping one hand by the mouth, yelling encouragement, other arm stretched out with the open hand.
Bottom row, left to right (the hurt fighter in the ring): 6. crawling on hands and knees toward the right, exhausted, head down; 7. on one knee, desperately stretching one arm and open hand far forward toward the corner, face strained; 8. lunging, diving forward for the tag, body almost horizontal, arm fully outstretched; 9. blind tag: reaching out from behind to slap an invisible partner's back, sneaky grin; 10. hot-tag entrance: charging forward, both fists clenched, roaring.
```
**Negative prompt:** `second character, opponent, ropes, ring, text, numbers, labels, ground, shadow, green, cartoon, chibi, big head, comic expression, big grin, goofy, exaggerated pose, rubbery limbs, squash and stretch`

