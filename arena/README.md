# ESAT Superstars Arena

Source for the live multiplayer Arena, a Cloudflare Worker named `esat-superstars-arena-beta`. It is separate from the main site build, which ignores this folder.

- **Edit** the sources: `server-core.mjs`, `client-core.js`, `arena-shell.html`, `review.js`, the small `.js` fragments and the `.css` files. `arena-bank.mjs` is the packed question bank.
- **Do not edit** `arena-beta-worker.mjs`: `python3 build.py` writes it. Commit it after each build, because it is the file that gets deployed.
- **Test** from this folder: run `python3 build.py`, then every `test-*.cjs` file and `verify-names.cjs` with Node.
- **Release:** raise the version in `server-core.mjs`, build, test and merge. Check `/health` for the new version afterwards.

Merging a change to `main` deploys the Arena automatically (Cloudflare Workers Builds, path `/arena`).

## The Eldritch Duel

Two-player match play at `/duel`, linked from the Arena menu by `build.py`. The hall pictures are in `art/`; `build.py` packs them into `arena-art.mjs`. Sources: `duel-core.js` (rules), `duel-client.js`, `duel-shell.html`, `duel.css`. Its rooms share the Arena's storage class but use the prefix `duel:`, so the two never mix. Withdrawing forfeits; a lost connection forfeits after 60 seconds; a rematch needs both players.

## XP and awards

One private record per browser, shared by the race and the Duel (`honours.js`, `prestige.js`).

- XP is for correct answers, at the same rates in both games: 5 for finishing, 10 per correct answer, 5 extra on the first try, 25 for a flawless result, then ×1, ×1.5 or ×2 by difficulty.
- Winning earns awards, never extra XP. Nothing counts without at least one correct answer.
- Skill awards count both games; the race and the Duel each have their own as well.
- Forfeiting earns nothing. The player who stayed keeps their XP, and the match counts as a win unless they were behind.

