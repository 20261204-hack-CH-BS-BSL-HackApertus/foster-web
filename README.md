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
