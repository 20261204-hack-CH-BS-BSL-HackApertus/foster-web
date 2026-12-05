import type { Locale } from './protocol';

const route = '/api/voice/rtc';
const consentHeaders = { 'X-Foster-Voice-Consent': 'azure-realtime' };
const maximumDraftLength = 1800;

type Status = 'live' | 'finishing' | 'done' | 'empty' | 'failed' | 'denied';
interface Callbacks {
  onStatus: (value: Status) => void;
  onPreview: (text: string) => void;
  onFinal: (text: string) => void;
}

export async function rtcAvailable(signal: AbortSignal): Promise<boolean> {
  try {
    const response = await fetch(route, { signal, cache: 'no-store', credentials: 'same-origin', redirect: 'error' });
    return response.ok && (await response.json()).available === true;
  } catch { return false; }
}

/** Owns one offer, one peer, one manually committed microphone turn. */
export function startAzureRtc(locale: Locale, callbacks: Callbacks) {
  const controller = new AbortController();
  let peer: RTCPeerConnection | undefined;
  let channel: RTCDataChannel | undefined;
  let stream: MediaStream | undefined;
  let handle: string | null = null;
  let stage: 'connecting' | 'live' | 'finishing' | 'closed' = 'connecting';
  let deadline: ReturnType<typeof setTimeout>;
  let settling: ReturnType<typeof setTimeout> | undefined;
  let preview = '';
  let previewItem: string | undefined;
  let commitSent = false;
  let committedItem: string | undefined;

  function stopTracks() {
    for (const track of stream?.getTracks() ?? []) { track.enabled = false; track.stop(); }
  }
  function releaseCall() {
    if (!handle) return;
    const session = handle;
    handle = null;
    return fetch(route, { method: 'DELETE', credentials: 'same-origin', redirect: 'error', keepalive: true,
      signal: AbortSignal.timeout(5000),
      headers: { ...consentHeaders, 'X-Foster-RTC-Session': session } }).catch(() => {});
  }
  function disconnect() { channel?.close(); peer?.close(); }
  function close(status?: Status) {
    if (stage === 'closed') return;
    stage = 'closed';
    clearTimeout(deadline); clearTimeout(settling);
    controller.abort(); stopTracks();
    // Leave the stopped peer connected briefly so the backend can confirm provider hangup.
    const release = releaseCall();
    if (release) void release.finally(disconnect);
    else disconnect();
    callbacks.onPreview('');
    if (status) callbacks.onStatus(status);
  }
  function finish() {
    if (stage !== 'live') return;
    stage = 'finishing';
    stopTracks();
    callbacks.onStatus('finishing');
    clearTimeout(deadline);
    deadline = setTimeout(() => close('failed'), 15000);
    // RTP and SCTP use separate queues; let the last captured audio arrive before committing.
    settling = setTimeout(() => {
      if (stage !== 'finishing' || channel?.readyState !== 'open') { close('failed'); return; }
      try { channel.send(JSON.stringify({ type: 'input_audio_buffer.commit' })); commitSent = true; }
      catch { close('failed'); }
    }, 300);
  }
  function receive(event: MessageEvent<unknown>) {
    if (stage === 'closed' || typeof event.data !== 'string' || event.data.length > 65536) return;
    let data;
    try { data = JSON.parse(event.data); } catch { close('failed'); return; }
    if (!data || typeof data !== 'object') return;
    if (data.type === 'error' || data.type === 'conversation.item.input_audio_transcription.failed') {
      close(commitSent && data.error?.code === 'input_audio_buffer_commit_empty' ? 'empty' : 'failed');
      return;
    }
    if (stage !== 'live' && stage !== 'finishing') return;
    const itemId = data.item_id;
    if (typeof itemId !== 'string' || !itemId || itemId.length > 256) return;
    if (commitSent && data.type === 'input_audio_buffer.committed') {
      if (committedItem) return;
      committedItem = itemId;
      if (previewItem && previewItem !== itemId) { preview = ''; callbacks.onPreview(''); }
      return;
    }
    const expectedItem = committedItem ?? previewItem;
    if (expectedItem && itemId !== expectedItem) return;
    if (data.type === 'conversation.item.input_audio_transcription.delta' && typeof data.delta === 'string') {
      previewItem = itemId;
      preview = (preview + data.delta).slice(0, maximumDraftLength);
      callbacks.onPreview(preview);
    }
    if (commitSent && data.type === 'conversation.item.input_audio_transcription.completed' && typeof data.transcript === 'string') {
      const text = data.transcript.trim().slice(0, maximumDraftLength);
      if (text) callbacks.onFinal(text);
      close(text ? 'done' : 'empty');
    }
  }
  async function connect() {
    const media = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: false });
    stream = media;
    if (controller.signal.aborted) { stopTracks(); return; }
    const track = media.getAudioTracks()[0];
    if (!track) throw new Error('microphone_unavailable');
    track.enabled = false;
    peer = new RTCPeerConnection({ iceServers: [] });
    peer.addTransceiver(track, { direction: 'sendonly', streams: [media] });
    channel = peer.createDataChannel('oai-events', { ordered: true });
    channel.onmessage = receive;
    channel.onopen = () => {
      if (stage !== 'connecting') return;
      stage = 'live'; track.enabled = true;
      clearTimeout(deadline); deadline = setTimeout(finish, 30000);
      callbacks.onStatus('live');
    };
    channel.onclose = channel.onerror = () => close('failed');
    peer.onconnectionstatechange = () => { if (peer?.connectionState === 'failed') close('failed'); };
    track.onended = () => { if (stage === 'live') finish(); };
    await peer.setLocalDescription(await peer.createOffer());
    controller.signal.throwIfAborted();
    const offer = peer.localDescription?.sdp;
    if (!offer) throw new Error('missing_offer');
    const response = await fetch(route, { method: 'POST', credentials: 'same-origin', redirect: 'error', cache: 'no-store',
      headers: { ...consentHeaders, 'X-Foster-Locale': locale, 'Content-Type': 'application/sdp' }, body: offer, signal: controller.signal });
    const session = response.headers.get('X-Foster-RTC-Session');
    if (session && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(session)) handle = session;
    if (controller.signal.aborted) { void releaseCall(); return; }
    if (!response.ok || !handle || !response.headers.get('content-type')?.toLowerCase().startsWith('application/sdp')) throw new Error('signaling_unavailable');
    const answer = await response.text();
    controller.signal.throwIfAborted();
    if (answer.length > 65536 || !answer.startsWith('v=0')) throw new Error('invalid_answer');
    await peer.setRemoteDescription({ type: 'answer', sdp: answer });
  }
  deadline = setTimeout(() => close('failed'), 25000);
  void connect().catch((error: unknown) => { close(error instanceof DOMException && error.name === 'NotAllowedError' ? 'denied' : 'failed'); });
  return { finish, cancel: () => close(), mute: (muted: boolean) => {
    if (stage === 'live') for (const track of stream?.getAudioTracks() ?? []) track.enabled = !muted;
  } };
}
