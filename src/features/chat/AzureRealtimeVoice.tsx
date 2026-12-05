'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { rtcAvailable, startAzureRtc } from './azure-rtc';
import { azureRtcCopy } from './azure-rtc-copy';
import type { Locale } from './protocol';
import styles from './ClipDiarization.module.css';

interface Props {
  locale: Locale;
  disabled: boolean;
  onBusy: (busy: boolean) => void;
  onTranscript: (text: string) => void;
  onInterim?: (text: string) => void;
}
type Stage = 'idle' | 'connecting' | 'live' | 'finishing' | 'done' | 'empty' | 'failed' | 'denied';

export default function AzureRealtimeVoice({ locale, disabled, onBusy, onTranscript, onInterim }: Props) {
  const copy = azureRtcCopy[locale];
  const disclosure = useId();
  const [available, setAvailable] = useState(false);
  const [consent, setConsent] = useState(false);
  const [stage, setStage] = useState<Stage>('idle');
  const [muted, setMuted] = useState(false);
  const session = useRef<ReturnType<typeof startAzureRtc> | null>(null);
  const latest = useRef({onBusy, onTranscript, onInterim});
  useEffect(() => { latest.current = {onBusy, onTranscript, onInterim}; }, [onBusy, onTranscript, onInterim]);

  function cancel() {
    session.current?.cancel();
    session.current = null;
    setConsent(false); setMuted(false); setStage('idle');
    latest.current.onBusy(false);
  }
  useEffect(() => {
    const probe = new AbortController();
    void rtcAvailable(probe.signal).then(enabled => { if (!probe.signal.aborted) setAvailable(enabled); });
    function onHide() { if (document.hidden && session.current) cancel(); }
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', cancel);
    return () => {
      probe.abort(); document.removeEventListener('visibilitychange', onHide); window.removeEventListener('pagehide', cancel);
      session.current?.cancel(); session.current = null; latest.current.onBusy(false);
    };
  }, []);
  if (!available) return null;
  const supported = typeof window !== 'undefined' && window.isSecureContext && typeof RTCPeerConnection === 'function' && !!navigator.mediaDevices?.getUserMedia;
  const active = stage === 'connecting' || stage === 'live' || stage === 'finishing';
  function start() {
    if (!supported || disabled || !consent || session.current) return;
    setStage('connecting'); setMuted(false); onBusy(true);
    session.current = startAzureRtc(locale, {
      onStatus(next) {
        setStage(next);
        if (next === 'live' || next === 'finishing') return;
        session.current = null;
        setConsent(false); setMuted(false); latest.current.onBusy(false);
      },
      onPreview: text => latest.current.onInterim?.(text),
      onFinal: text => latest.current.onTranscript(text),
    });
  }
  function toggleMute() {
    if (!session.current || stage !== 'live') return;
    session.current.mute(!muted); setMuted(!muted);
  }
  return <details className={styles.clip} data-rtc-voice onToggle={e => { if (!e.currentTarget.open) cancel(); }}>
    <summary>{copy.title}</summary>
    <p id={disclosure}>{copy.consent}</p>
    {!active && supported && <label><input type='checkbox' data-rtc-consent checked={consent} disabled={disabled}
      aria-describedby={disclosure} onChange={e => setConsent(e.target.checked)} /> {copy.optIn}</label>}
    <div className={styles.actions}>
      {!active && supported && <button type='button' data-rtc-start disabled={!consent || disabled} onClick={start}>{copy.start}</button>}
      {stage === 'live' && <><button type='button' data-rtc-mute aria-pressed={muted} onClick={toggleMute}>{muted ? copy.unmute : copy.mute}</button>
        <button type='button' data-rtc-finish onClick={() => session.current?.finish()}>{copy.finish}</button></>}
      {active && <button type='button' data-rtc-cancel onClick={cancel}>{copy.cancel}</button>}
    </div>
    <p role='status' data-rtc-state={stage}>{!supported ? copy.unsupported : stage === 'idle' ? '' : stage === 'live' && muted ? copy.muted : copy[stage]}</p>
  </details>;
}
