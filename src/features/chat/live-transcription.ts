type Decode = (pcm: Uint8Array<ArrayBuffer>, signal: AbortSignal, commit: boolean) => Promise<string | null>;
export type Transcript = { status: 'interim' | 'final'; text: string } | { status: 'error' };
const bytesPerSecond = 32_000;
const windowBytes = 8 * bytesPerSecond;
const firstPreviewBytes = 2 * bytesPerSecond;
const nextPreviewBytes = 3.5 * bytesPerSecond;
const silenceBytes = 0.4 * bytesPerSecond;
const minSegment = 1.25 * bytesPerSecond;
const maxText = 1800;

function appendText(prefix: string, words: string) {
  const text = prefix && words ? `${prefix} ${words}` : prefix || words;
  const bounded = text.slice(0, maxText);
  // UTF-16 length is the chat composer limit. Never leave a split surrogate pair.
  return /[\uD800-\uDBFF]$/.test(bounded) ? bounded.slice(0, -1) : bounded;
}

/** Fixed PCM storage is allocated only after an explicitly consented, available start. */
export class LiveTranscription {
  private readonly buffer = new Uint8Array(windowBytes);
  private readonly decode: Decode;
  private position = 0;
  private audible = false;
  private quiet = 0;
  private lastPreview = 0;
  private stable = '';
  private visible = '';
  private failed = false;

  constructor(decode: Decode) { this.decode = decode; }

  dispose() {
    this.buffer.fill(0);
    this.position = 0;
    this.stable = '';
    this.visible = '';
    this.failed = true;
  }

  private append(pcm: Uint8Array) {
    this.buffer.set(pcm, this.position);
    this.position += pcm.length;
    const data = new DataView(pcm.buffer, pcm.byteOffset, pcm.byteLength);
    for (let i = 0; i < pcm.length; i += 2) {
      if (data.getInt16(i, true) === 0) this.quiet += 2;
      else { this.audible = true; this.quiet = 0; }
    }
  }

  private async text(signal: AbortSignal, commit: boolean) {
    if (!this.audible) return '';
    // The private acoustic model's minimum input is 200 ms. Pad only the
    // attempt buffer; the stream's audio position and speaker frames stay exact.
    const snapshot = new Uint8Array(Math.max(this.position, bytesPerSecond / 5));
    snapshot.set(this.buffer.subarray(0, this.position));
    try { return await this.decode(snapshot, signal, commit); }
    finally { snapshot.fill(0); }
  }

  private async commit(signal: AbortSignal) {
    const words = await this.text(signal, true);
    if (words === null) throw new Error('Transcription unavailable');
    this.stable = appendText(this.stable, words);
    this.buffer.fill(0, 0, this.position);
    this.position = this.quiet = this.lastPreview = 0;
    this.audible = false;
  }

  async feed(pcm: Uint8Array, final: boolean, signal: AbortSignal): Promise<Transcript | undefined> {
    if (this.failed) return final ? { status: 'error' } : undefined;
    try {
      let offset = 0;
      while (offset < pcm.length) {
        // Check for a pause on 20 ms intervals, even when a packet ends mid-utterance.
        const take = Math.min(pcm.length - offset, windowBytes - this.position, 640 - this.position % 640);
        this.append(pcm.subarray(offset, offset + take));
        offset += take;
        if (this.position === windowBytes || (this.position >= minSegment && this.quiet >= silenceBytes)) {
          await this.commit(signal);
        }
      }
      if (final) {
        await this.commit(signal);
        return { status: 'final', text: this.stable };
      }
      let next = this.stable;
      const interval = this.lastPreview ? nextPreviewBytes : firstPreviewBytes;
      if (this.audible && this.position - this.lastPreview >= interval) {
        this.lastPreview = this.position;
        const preview = await this.text(signal, false);
        if (preview === null) return undefined;
        next = appendText(this.stable, preview);
      } else if (this.lastPreview > 0 || this.stable === this.visible) return undefined;
      if (next === this.visible) return undefined;
      this.visible = next;
      return { status: 'interim', text: next };
    } catch {
      this.dispose();
      return { status: 'error' };
    }
  }
}
