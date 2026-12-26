# What the app needs from the server (draft, nothing built)

The demo server in `src/demo-server.js` already follows these rules, so its functions map one to one to the calls below.
The invitation and match engine belongs to the Race challenge work (`feature/live-challenges`); names may change to follow it.

## Sign-in
The site signs people in with cookies. The app's pages run from `capacitor://localhost`, so cookies will not reach the site.
- `POST /api/app/session` email and password in, short access token (15 min) and a rotating refresh token out. Refresh token kept in the iOS Keychain, never in web storage.
- `POST /api/app/session/refresh`, `DELETE /api/app/session` (this device), and a list of devices to sign out.
- Every call: `Authorization: Bearer …`. The server takes the user only from the token, never from the body.
- CORS: only `capacitor://localhost`, only `/api/app/*`.
- Refuse staff, director and investor roles: the app is for playing.

## Data the app may receive
First name, own level, class id (opaque), own coins and results. Never: surname, phone, email of others, birth date, payments, teacher comments, attendance, other classes.

| Call | Gives or does |
|---|---|
| `GET /me` | `{id, name, level, coins, canPlayOnline}` |
| `GET /classmates` | people in the same class with consent on file: `{id, name, blocked, muted}` |
| `POST /invitations` `{to, game, level}` | checks class, block, consent, limits (5 in 10 min, one open per person), 2 min life |
| `GET /invitations`, `GET /invitations/:id` | own only; anyone else gets 404 |
| `POST /invitations/:id/accept` or `/decline` | once; later tries get 409 |
| `GET /matches/:id`, `POST /matches/:id/answers` `{n, choice}` | server keeps questions, time, position, result; repeats are ignored |
| `POST /matches/:id/phrase` `{phrase}` | fixed list only |
| `POST /reports` `{who, reason, match}` | fixed reasons; goes to director and manager, with date answered |
| `PUT /blocks/:id`, `DELETE /blocks/:id`, `PUT /mutes/:id` | enforced on the server |
| `GET /leaderboard` | own class only, blocked people left out |
| `PUT /push-token`, `DELETE /push-token` | only after the person switches alerts on |
| `DELETE /account` | password again; removes account, tokens, invitations, blocks, results; says what must be kept (payment records) and until when |

## Push text
"Maya invites you to Word Race". First name and game only. Payload carries the invitation id, nothing else.

## Links
`https://intellectfirst.com/live/challenge/i/<id>`: random id, no name, no sign-in power, dies with the invitation.

## Why the present IF Arena service can't be reused as it is
- its lobby shows every signed-in player who is online, not only classmates;
- its Ably token lets any player publish to anyone's inbox and to any game channel;
- each phone reports its own result, so ratings can be invented;
- it has no block, mute or report.
