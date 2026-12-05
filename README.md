# Foster web

Foster is a five-language Next.js workspace for reviewing invoice evidence. The landing page and `/deck/202612051000` are public. The demo button creates a signed, temporary reviewer session for `/workspace` and `/chat`.

## Run in an Ubuntu sandbox

Use the repository root as the Docker build context. Builder dependencies come from the pinned Bun lockfile. The final image contains standalone Next.js behind a Bun WebSocket gateway. Terminate HTTPS at the ingress and route to container port 3000. Demo sessions use secure cookies.

```sh
docker build -t foster-web .
docker run --rm --env-file .env -p 3000:3000 foster-web
```

Supply the following runtime values through the deployment secret store. Keep private env files outside version control.

| Name | Value |
|---|---|
| `FOSTER_SESSION_SECRET` | A randomly generated signing secret of at least 32 characters |
| `KEERA_BASE_URL` | `https://gateway.keera.ch/api/v1` |
| `KEERA_API_KEY` | The authorized team Keera credential |
| `KEERA_MODEL` | `apertus-v1-5-8b` (default) or `apertus-v1-5-70b` |
| `FOSTER_DIARIZATION_ORIGIN` | Optional internal HTTPS origin for the private Nemotron service |
| `FOSTER_DIARIZATION_TOKEN` | Bearer credential shared only with the configured private service |
| `FOSTER_REVIEW_ORIGIN` | Internal HTTPS origin of the Foster review Container App |
| `FOSTER_REVIEW_AGENT_TOKEN` | Private bearer used by the web service when recording an Apertus proposal |

Select an invoice CSV in the workspace to review and export decisions in the browser. The companion uses the question, recent conversation and published demonstration evidence with the configured provider. An available on-device browser speech pack enables local dictation. The speaker-analysis control accepts a separate explicit clip when an internal diarization service is configured.

The trace tab keeps a separate, session-scoped review history for each of the eight public invoice fixtures. A reviewer can request an Apertus proposal, add guidance, then verify the resulting revision. The private review service persists the event stream. The one-minute demonstration is available at `/demo/foster-demo.mp4`.

## Verification

In the Ubuntu build sandbox, run the browser-independent invoice tests with Node 24.

```sh
node --experimental-strip-types --test src/features/dashboard/explorer/*.test.mjs
```

Open the HTTPS app to exercise demo sign-in, interactive receipts, CSV review, chat, sign-out and PWA installation. The installed app has a public offline screen. The pitch supports keyboard navigation, slide links and printing.

## Interface

The app uses scoped CSS Modules and global theme tokens in `src/styles/globals.css`. The self-hosted Urbanist variable font is distributed with its SIL Open Font License in `src/styles/fonts/OFL.txt`.
