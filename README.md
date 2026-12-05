# Foster web

Foster is a five-language Next.js workspace for reviewing invoice evidence. The landing page and `/deck/202612051000` are public. The demo button creates a signed, temporary reviewer session for `/workspace` and `/chat`.

## Run in an Ubuntu sandbox

Use the repository root as the Docker build context. Builder dependencies come from the pinned Bun lockfile. The final image contains standalone Next.js behind a Bun WebSocket gateway. Terminate HTTPS at the ingress and route to container port 3000. Demo sessions use secure cookies.

```sh
test -e .env || (umask 077 && cp .env.example .env)
docker compose -f docker-compose.yml up --build --detach --wait
docker compose -f docker-compose.yml port foster-web 3000
docker compose -f docker-compose.yml down
```

The Compose definition is for local development only. Production uses the Azure Container Apps configuration in the team IaC repository. Its default placeholders disable calls to Keera and the private diarization and review services. Replace them only with authorized development credentials and origins.

### Apple Container

Apple Container can run the immutable Linux AMD64 image built and verified in the team Azure Ubuntu environment. Authenticate to the private team registry with a read-only identity and pull the exact image. Apple silicon requires Rosetta. The command syntax was checked against the installed Apple Container 1.0.0 (`ee848e3`). Use a supported patched release before supplying real credentials because later releases include environment-inheritance and TCP-forwarding fixes.

```sh
container system start
FOSTER_WEB_IMAGE='acrapertus8e27a79552.azurecr.io/foster/web@sha256:abb8eaf4086a6cd372ba0b0eac705a14d3e76d81c0f25cc8c27f6f80f705d401'
container image pull --platform linux/amd64 "$FOSTER_WEB_IMAGE"
container run --detach --rm --name foster-web-release \
  --platform linux/amd64 --rosetta --cpus 2 --memory 1G --cap-drop ALL \
  --env-file .env --publish "127.0.0.1:${FOSTER_WEB_PORT:-3000}:3000" \
  "$FOSTER_WEB_IMAGE"
curl --retry 10 --retry-connrefused --retry-delay 1 -fsS \
  "http://127.0.0.1:${FOSTER_WEB_PORT:-3000}/" >/dev/null
container stop foster-web-release
```

Supply the following runtime values through the deployment secret store. Keep private env files outside version control.

| Name | Value |
|---|---|
| `FOSTER_SESSION_SECRET` | A randomly generated signing secret of at least 32 characters |
| `KEERA_BASE_URL` | `https://gateway.keera.ch/api/v1` |
| `KEERA_API_KEY` | The authorized team Keera credential |
| `KEERA_MODEL` | `apertus-v1-5-8b` (default) or `apertus-v1-5-70b` |
| `FOSTER_DIARIZATION_ORIGIN` | Optional internal HTTPS origin for Foster’s private speaker and transcription service |
| `FOSTER_DIARIZATION_TOKEN` | Bearer credential shared only with the configured private service |
| `FOSTER_REVIEW_ORIGIN` | Internal HTTPS origin of the Foster review Container App |
| `FOSTER_REVIEW_AGENT_TOKEN` | Private bearer used by the web service when recording an Apertus proposal |

The live interface and the private model keep short-lived stream state in memory. Use one replica of each service for this deployment. A scaled deployment needs sticky routing or shared stream ownership.

Select an invoice CSV in the workspace to review and export decisions in the browser. The companion uses the question, recent conversation and published demonstration evidence with the configured provider.

In chat, **Dictate** uses the browser’s on-device recognizer when a language pack is available. Open **Live speaker labels** and start a session to see anonymous speaker intervals, including overlapping voices. Capture ends after 30 seconds, including time spent muted, or after five seconds of unmuted silence. Mute disables the microphone track and sends silence until the reviewer resumes it. The browser sends ordered audio frames over a signed same-origin WebSocket. It can select HTTPS if the initial socket cannot open.

To turn speech into a tool request, select the private transcription option before starting a live session. The control appears when the configured service advertises transcription. Foster sends the audio to that private service, displays interim words, and puts the final text in the editable chat draft. Choose **Send** to submit the text to the companion and see its tool trace and evidence. Each new private transcription session requires a fresh opt-in. The clip-analysis control also accepts a separately recorded clip.

After a reply finishes, **Read answer aloud** plays it on the device when the browser exposes a local voice for the selected language. Use the same control to stop playback.

The trace tab keeps a separate, session-scoped review history for each of the eight public invoice fixtures. A reviewer can request an Apertus proposal, add guidance, then verify the resulting revision. The private review service persists the event stream. The one-minute demonstration is available at `/demo/foster-demo.mp4`.

## Verification

In the Ubuntu build sandbox, run the invoice and companion tests with Node 24 and the streamed-provider controls with Bun.

```sh
node --experimental-strip-types --test src/features/dashboard/explorer/*.test.mjs src/features/chat/*.test.mjs
bun src/features/chat/provider.integration.mjs
```

Open the HTTPS app to exercise demo sign-in, interactive receipts, CSV review, chat, sign-out and PWA installation. The installed app has a public offline screen. The pitch supports keyboard navigation, slide links and printing.

## Interface

The app uses scoped CSS Modules and global theme tokens in `src/styles/globals.css`. The self-hosted Urbanist variable font is distributed with its SIL Open Font License in `src/styles/fonts/OFL.txt`.
