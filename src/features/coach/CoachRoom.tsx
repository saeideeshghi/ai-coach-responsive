import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { CoachChat } from './CoachChat'
import { CoachComplete } from './CoachComplete'
import { CoachIcon, CoachTouchPulse, VoiceWave } from './CoachIcons'
import { CoachMedia } from './CoachMedia'
import type { CoachMediaControls, Playback } from './CoachMedia'
import { CoachSettings } from './CoachSettings'
import type { CoachMessage, CoachService, CoachSession, VoicePreferences } from './coachSession'
import styles from './CoachRoom.module.css'
import { CoachNotice } from './CoachNotice'
import { blocksCoach } from './coachNoticeCopy'
import type { CoachNoticeKind } from './coachNoticeCopy'
import { coachErrorCode } from './coachErrors'
import { useWideLayout } from '../../app/useWideLayout'
import desktopScene from '../../assets/desktop/coach-room-active.webp'
import mobileScene from '../../assets/coach/coach-ready.webp'

function CoachBackdrop() {
 return <picture className={styles.stateBackdrop}><source media="(min-width:600px)" srcSet={desktopScene}/><img src={mobileScene} alt=""/></picture>
}

const playbackText: Record<Playback, string> = {
  ready: 'در حال ورود به جلسه…',
  loading: 'در حال آماده‌سازی…',
  playing: 'در حال گفت‌وگو',
  paused: 'مکالمه متوقف است',
  finished: 'نمونهٔ مکالمه تمام شد',
  error: 'خطای پخش',
}

function CoachRoom({ session, service, onExit, onSummary }: {
  session: CoachSession
  service: CoachService
  onExit: () => void
  onSummary: () => void
}) {
  const [view, setView] = useState<'voice' | 'chat'>('voice')
  const [playback, setPlayback] = useState<Playback>('ready')
  const [position, setPosition] = useState(0)
  const [touchPulse, setTouchPulse] = useState(false)
  const [preferences, setPreferences] = useState(session.preferences)
  const [settings, setSettings] = useState(false)
  const [messages, setMessages] = useState(session.messages)
  const [draft, setDraft] = useState('')
  const [replyPending, setReplyPending] = useState(false)
  const [replyError, setReplyError] = useState('')
  const [started, setStarted] = useState(false)
  const [ending, setEnding] = useState(false)
  const [ended, setEnded] = useState(false)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState<CoachNoticeKind>()
  const [recording, setRecording] = useState(false)
  const suppressPause = useRef(false)
  const microphoneRequest = useRef(false)
  const voiceRequest = useRef(false)
  const microphone = useRef(false)
  const recordingReviewed = useRef(false)
  const recordingIntent = useRef(false)
  const endRequest = useRef(false)
  const reconnectRequest = useRef(false)
  const pendingMessage = useRef<CoachMessage | null>(null)
  const failedMessage = useRef<CoachMessage | null>(null)
  const responseTimers = useRef<ReturnType<typeof setTimeout>[]>([])
  const media = useRef<CoachMediaControls>(null)
  const lifetime = useRef<AbortController | null>(null)
  const reply = useRef<AbortController | null>(null)
  const startRequest = useRef<Promise<void> | null>(null)
  const resumeOnClose = useRef(false)
  const restoreFocus = useRef(false)
  const settingsButton = useRef<HTMLButtonElement>(null)
  const chatButton = useRef<HTMLButtonElement>(null)
  const restoreChatFocus = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    lifetime.current = controller
    return () => {
      controller.abort()
      reply.current?.abort()
      responseTimers.current.forEach(clearTimeout)
    }
  }, [])

  function pauseQuietly() { suppressPause.current = media.current?.isPlaying() ?? false; media.current?.pause() }
  function interruptReply() {
    reply.current?.abort(); reply.current = null
    responseTimers.current.forEach(clearTimeout)
    const message = pendingMessage.current
    if (message) {
      failedMessage.current = message; pendingMessage.current = null
      setMessages(items => items.filter(item => item.id !== message.id))
      setDraft(current => current || message.text)
    }
    setReplyPending(false)
  }
  const connectionEvent = useEffectEvent((event: 'disconnected' | 'expired') => {
    pauseQuietly(); interruptReply(); setNotice(event)
  })
  useEffect(() => {
    const unsubscribe = service.subscribe?.(session.id, connectionEvent)
    const offline = () => connectionEvent('disconnected')
    window.addEventListener('offline', offline)
    return () => { unsubscribe?.(); window.removeEventListener('offline', offline) }
  }, [session.id, service])
  useEffect(() => {
    if (!started) return
    const guard = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload', guard)
    return () => window.removeEventListener('beforeunload', guard)
  }, [started])

  useEffect(() => {
    if (!settings && restoreFocus.current) {
      restoreFocus.current = false
      settingsButton.current?.focus({ preventScroll: true })
    }
  }, [settings])

  useEffect(() => {
    if (view === 'voice' && restoreChatFocus.current) {
      restoreChatFocus.current = false
      chatButton.current?.focus({ preventScroll: true })
    }
  }, [view])

  function closeChat() {
    restoreChatFocus.current = true
    setView('voice')
  }

  function start(signal: AbortSignal) {
    if (!startRequest.current) {
      startRequest.current = service.start(session.id, signal).then(() => {
        if (!signal.aborted) setStarted(true)
      }).catch((error: unknown) => {
        startRequest.current = null
        throw error
      })
    }
    return startRequest.current
  }

  function play() {
    const player = media.current
    const signal = lifetime.current?.signal
    if (!player || !signal || signal.aborted) return
    setPlayback('loading')
    setNotice(undefined)
    void Promise.all([player.play(), start(signal)]).catch((error: unknown) => {
      if (signal.aborted || (error instanceof DOMException && error.name === 'AbortError')) return
      pauseQuietly()
      setPlayback('error')
      setNotice(current => current && blocksCoach(current) ? current : ['offline','disconnected'].includes(coachErrorCode(error)) ? 'disconnected' : 'playback')
    })
  }

  function startVoice() {
    if (service.capabilities?.recordingConsent && !recordingReviewed.current) { setNotice('recording'); return }
    if (service.capabilities?.microphone && !microphone.current) { setNotice('microphone'); return }
    play()
  }
  async function enableMicrophone() {
    const signal = lifetime.current?.signal
    if (!signal || signal.aborted || !service.requestMicrophone || microphoneRequest.current) return
    microphoneRequest.current = true
    try {
      const result = await service.requestMicrophone(signal)
      if (signal.aborted) return
      if (result !== 'granted') { setNotice(result === 'denied' ? 'microphone-denied' : 'microphone-unavailable'); return }
      microphone.current = true; setNotice(undefined)
      if (recordingIntent.current) void record(); else play()
    } catch { if (!signal.aborted) setNotice('microphone-unavailable') }
    finally { microphoneRequest.current = false }
  }
  async function record() {
    const signal = lifetime.current?.signal
    if (!signal || !service.recordVoice || voiceRequest.current) return
    recordingIntent.current = true
    if (!microphone.current) { setNotice('microphone'); return }
    voiceRequest.current = true
    setNotice(undefined); setRecording(true)
    try {
      const text = await service.recordVoice(signal)
      if (!signal.aborted) { if (text?.trim()) setDraft(text.slice(0,1000)); else setNotice('no-speech') }
    } catch { if (!signal.aborted) setNotice('no-speech') }
    finally { voiceRequest.current = false; if (!signal.aborted) setRecording(false) }
  }
  async function reconnect() {
    const signal = lifetime.current?.signal
    if (!signal || reconnectRequest.current) return
    reconnectRequest.current = true; setNotice('reconnecting')
    try {
      if (service.reconnect) await service.reconnect(session.id, signal)
      else { await service.open(session.id, signal); startRequest.current = null }
      if (!signal.aborted) setNotice(undefined)
    } catch { if (!signal.aborted) setNotice('disconnected') }
    finally { reconnectRequest.current = false }
  }

  function toggle() {
    if (playback === 'playing') media.current?.pause()
    else {
      if (playback === 'ready' && !matchMedia('(prefers-reduced-motion: reduce)').matches) setTouchPulse(true)
      startVoice()
    }
  }

  function openSettings() {
    const player = media.current
    resumeOnClose.current = player?.isPlaying() ?? false
    pauseQuietly()
    setSettings(true)
  }

  function closeSettings() {
    restoreFocus.current = true
    setSettings(false)
    if (resumeOnClose.current) {
      resumeOnClose.current = false
      play()
    }
  }

  async function saveSettings(value: VoicePreferences, signal: AbortSignal) {
    if (!signal) return
    const saved = await service.savePreferences(session.id, value, signal)
    if (signal.aborted) return
    setPreferences(saved)
  }

  async function send(retryMessage?: CoachMessage) {
    const text = retryMessage?.text ?? draft.trim()
    const signal = lifetime.current?.signal
    if (!text || reply.current || !signal || signal.aborted) return
    const controller = new AbortController()
    const message: CoachMessage = retryMessage ?? {
      id: crypto.randomUUID(),
      author: 'user',
      time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      text,
    }
    reply.current = controller
    pendingMessage.current = message
    if (!retryMessage || draft.trim() === text) setDraft('')
    setReplyError('')
    setReplyPending(true)
    setNotice(undefined)
    responseTimers.current.forEach(clearTimeout)
    responseTimers.current = [
      setTimeout(() => { if (!controller.signal.aborted) setNotice('reply-slow') }, service.capabilities?.responseWarningMs ?? 8000),
      setTimeout(() => { if (!controller.signal.aborted) setNotice('reply-missing') }, service.capabilities?.responseTimeoutMs ?? 20000),
    ]
    setMessages((items) => [...items, message])
    try {
      await start(signal)
      const answer = await service.sendMessage(session.id, text, controller.signal, {requestId:message.id})
      if (!controller.signal.aborted) {
        setMessages((items) => [...items, answer]); failedMessage.current = null
        setNotice(current => current === 'reply-slow' || current === 'reply-missing' ? undefined : current)
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setMessages((items) => items.filter(({ id }) => id !== message.id))
        setDraft((current) => current || text)
        failedMessage.current = message
        setNotice(['offline','disconnected'].includes(coachErrorCode(error)) ? 'disconnected' : 'message-failed')
      }
    } finally {
      if (!controller.signal.aborted) setReplyPending(false)
      if (reply.current === controller) { reply.current = null; pendingMessage.current = null; responseTimers.current.forEach(clearTimeout) }
    }
  }

  async function end() {
    const signal = lifetime.current?.signal
    if (endRequest.current || !signal) return
    endRequest.current = true
    setEnding(true)
    setActionError('')
    pauseQuietly(); setNotice('ending')
    try {
      await service.end(session.id, signal)
      if (signal.aborted) return
      interruptReply()
      setEnded(true)
      setNotice(undefined)
    } catch {
      if (!signal.aborted) setNotice('end-failed')
    } finally {
      if (!signal.aborted) setEnding(false)
      endRequest.current = false
    }
  }

  const busy = playback === 'loading'
  const active = playback === 'playing'
  const levels = session.media.speechLevels
  const sample = Math.floor(position * 4)
  const showWave = active && (!levels || sample >= levels.findIndex(level => level > 0))
  const voiceLabel = active ? 'مکث مکالمه' : playback === 'error' ? 'تلاش دوباره'
    : playback === 'finished' ? 'بازپخش مکالمه' : playback === 'paused' ? 'ادامه مکالمه' : 'شروع مکالمه'

  return (
    <section className={styles.room} aria-label="اتاق کوچ" data-mode={view} data-playback={playback}>
      <CoachMedia
        ref={media}
        media={session.media}
        showChatPoster={view === 'chat' && playback === 'ready'}
        onPosition={setPosition}
        onPlayback={(state) => {
          setPlayback(previous => previous === 'error' && state === 'paused' ? previous : state)
          if (state === 'paused') { if (suppressPause.current) suppressPause.current = false; else setNotice(current => current && blocksCoach(current) ? current : 'paused') }
          if (state === 'error') setNotice(current => current && blocksCoach(current) ? current : 'playback')
          if (state === 'finished') void end()
        }}
      />
      <div className={styles.content} inert={settings || ended || blocksCoach(notice)}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && view === 'chat') {
            event.preventDefault()
            closeChat()
          }
        }}>
        {view === 'chat' && (
          <button type="button" className={styles.chatBackdrop} aria-label="بستن چت"
            tabIndex={-1} onClick={closeChat} />
        )}
        <header className={styles.bar}>
          <button type="button" className={styles.back}
            aria-label={started ? 'پایان جلسه' : 'بازگشت'} disabled={ending}
            onClick={() => setNotice(started ? 'confirm-end' : 'confirm-exit')}>
            <CoachIcon name="back" />
          </button>
          <span className={styles.status} role="status"><i aria-hidden="true" />{view === 'chat' && playback === 'ready' ? 'در حال گفت‌وگو' : playbackText[playback]}</span>
        </header>
        {actionError && <p className={styles.actionError} role="alert">{actionError}</p>}
        {view === 'chat' ? (
          <CoachChat messages={messages} draft={draft} pending={replyPending} error={replyError} recording={recording}
            onRecord={service.capabilities?.microphone && service.recordVoice ? () => void record() : undefined}
            onDraft={setDraft} onSend={() => void send()} onVoice={closeChat} />
        ) : (
          <div className={styles.voice}>
            {playback === 'ready' && <p className={styles.prompt}><VoiceWave /><span>برای شروع مکالمه، کلیک کنید.<small>من آماده‌ام با شما صحبت کنم</small></span></p>}
            {playback === 'error' && <p className={styles.prompt} role="alert"><span>پخش ویدیوی دمو ممکن نشد.</span></p>}
            <div className={styles.controls}>
              <button type="button" className={styles.side} ref={settingsButton} onClick={openSettings}>
                <span><CoachIcon name="settings" /></span>تنظیمات صدا
              </button>
              <button type="button" className={styles.voiceButton} aria-label={voiceLabel} disabled={busy} onClick={toggle}>
                {showWave ? <VoiceWave moving level={levels ? levels[sample] ?? 0 : undefined} /> : <CoachIcon name="mic" />}
                {touchPulse && <CoachTouchPulse onEnd={() => setTouchPulse(false)} />}
              </button>
              <button type="button" className={styles.side} ref={chatButton} onClick={() => setView('chat')}>
                <span><CoachIcon name="chat" /></span>صفحه چت
              </button>
            </div>
          </div>
        )}
      </div>
      {settings && (
        <CoachSettings preferences={preferences} defaults={session.defaults} voices={session.voices}
          onClose={closeSettings} onSave={saveSettings} />
      )}
      {ended && <CoachComplete onSummary={onSummary} onLater={onExit} />}
      {notice && <CoachNotice kind={notice} onClose={() => notice === 'expired' ? onExit() : setNotice(undefined)} onPrimary={() => {
        if (notice === 'expired') onExit()
        else if (notice === 'paused' || notice === 'playback') play()
        else if (notice === 'end-failed') void end()
        else if (notice === 'disconnected') void reconnect()
        else if (notice === 'message-failed' || notice === 'reply-slow' || notice === 'reply-missing') {
          const message = failedMessage.current ?? pendingMessage.current
          interruptReply(); if (message) void send(message)
        } else if (notice.startsWith('microphone')) void enableMicrophone()
        else if (notice === 'no-speech') void record()
        else if (notice === 'recording') {
          const signal = lifetime.current?.signal
          if (signal && service.reviewRecording) void service.reviewRecording(signal).then(accepted => {
            if (!signal.aborted && accepted) { recordingReviewed.current = true; startVoice() }
          }).catch(() => { if (!signal.aborted) setActionError('دریافت شرایط ضبط انجام نشد.') })
        } else setNotice(undefined)
      }} onSecondary={() => {
        if (notice === 'confirm-end') void end()
        else if (notice === 'confirm-exit' || notice === 'disconnected') onExit()
        else if (notice.startsWith('microphone')) { setNotice(undefined); setView('chat') }
        else if (notice === 'recording') { recordingReviewed.current = true; startVoice() }
        else setNotice(undefined)
      }} />}
    </section>
  )
}

export function CoachSessionPage({ sessionId, service, onExit, onSummary }: {
  sessionId: string
  service: CoachService
  onExit: () => void
  onSummary: () => void
}) {
  const [session, setSession] = useState<CoachSession>()
  const [failed, setFailed] = useState(false)
  const [revision, setRevision] = useState(0)
  const wide = useWideLayout()

  useEffect(() => {
    const controller = new AbortController()
    void service.open(sessionId, controller.signal).then((value) => {
      if (!controller.signal.aborted) setSession(value)
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [sessionId, service, revision])

  if (!session) {
    return <section className={styles.room} aria-label="اتاق کوچ">
      <CoachBackdrop/>
      {failed && !wide && <header className={styles.bar}>
        <button type="button" className={styles.back} aria-label="بازگشت" onClick={onExit}><CoachIcon name="back"/></button>
        <span className={styles.status}><i aria-hidden="true"/>در حال ورود به جلسه…</span>
      </header>}
      <CoachNotice kind={failed?'missing':'preparing'} onPrimary={() => { if (!wide) onExit(); else { setFailed(false); setRevision(value => value + 1) } }} onClose={onExit}/>
    </section>
  }

  return <CoachRoom session={session} service={service} onExit={onExit} onSummary={onSummary} />
}
