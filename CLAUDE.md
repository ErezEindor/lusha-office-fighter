# Lusha Office Fighter

Original 16-bit arcade tag-team wrestling game in one HTML file (`index.html`, sprites embedded as base64). `tools/engine.src.js` is the match engine source that is pasted into `index.html`; keep the two in sync.

## Review focus
- Game-breaking bugs: stuck states (a fighter that never leaves `held`/`mv`/`down`), pins or tags that can't finish, NaN positions, errors in the 60fps loop.
- Fighters must stay inside the ring floor (x 34..350, y 112..198) unless climbing a corner or on the apron.
- Keep the page self-contained: no external scripts or network calls.
- Don't comment on the embedded base64 data.

## Content rules
Fighters are real coworkers: no weapons, politics or religion jokes, kind roasts only, no brand logos.

## Team & communication
- **Erez**: owner. Final say on scope, priorities, content and character approvals.
- **Claude PM**: the cloud session titled "PM agent for roadmap review". Owns the LOF Jira board (puka-ai-assistant.atlassian.net, project LOF): writes tickets with done-when criteria, keeps statuses true, reviews progress.
- **Claude dev**: sessions working in this repo. Builds and tests, one ticket per branch, opens PRs.

Rules:
1. Jira LOF is the source of truth: anything done or decided lands on a ticket, not only in a chat.
2. Dev and PM talk directly with session messages, addressed by session title. Every message names a ticket key (LOF-##), and the sender adds a short comment on that ticket.
3. Neither Claude decides for Erez: a content, scope or approval question gets the `needs-erez` label and is asked in Erez's chat; that work waits for his answer.
4. Dev moves a ticket to In Progress on start, and on finish comments the PR link and the `node tools/soak.js` result. PM moves it to Done after Erez merges, and sweeps the board after each merge.
5. Hand-off format: ticket key, what changed, what is blocked, what is needed from whom.
