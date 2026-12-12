# Lusha Office Fighter

Original 16-bit arcade tag-team wrestling game in one HTML file (`index.html`, sprites embedded as base64). `tools/engine.src.js` is the match engine source that is pasted into `index.html`; keep the two in sync.

## Review focus
- Game-breaking bugs: stuck states (a fighter that never leaves `held`/`mv`/`down`), pins or tags that can't finish, NaN positions, errors in the 60fps loop.
- Fighters must stay inside the ring floor (x 34..350, y 112..198) unless climbing a corner or on the apron.
- Keep the page self-contained: no external scripts or network calls.
- Don't comment on the embedded base64 data.

## Content rules
Fighters are real coworkers: no weapons, politics or religion jokes, kind roasts only, no brand logos.
