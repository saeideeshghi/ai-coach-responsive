import { useEffect, useId, useImperativeHandle, useRef, useState } from 'react'
import type { Ref } from 'react'
import type { Course, LessonProgress } from './learning'
import styles from './Learning.module.css'
import { useLearningService } from './LearningServiceContext'
import { MediaState, MediaHint } from './CourseNotices'
import stateStyles from './CourseNotices.module.css'

function changeMediaSpeed(media: HTMLVideoElement | null, value: number) {
  if (media) media.playbackRate = value
}
function seekMedia(media: HTMLVideoElement | null, value: number) {
  if (media) media.currentTime = value
}
function time(seconds: number) {
  const whole = Math.floor(seconds)
  return [Math.floor(whole / 60), whole % 60].map(value => String(value).padStart(2, '0')).join(':')
}

function CaptionIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <circle cx="12" cy="12" r="10.5" /><path d="M10 8.5a3 3 0 1 0 0 7m8-7a3 3 0 1 0 0 7" />
        </svg>
}

function SettingsIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="m9 3-.8 2.4-2.4 1L3.5 6l-1 3 1.8 1.8v2.4L2.5 15l1 3 2.3-.4 2.4 1L9 21h6l.8-2.4 2.4-1 2.3.4 1-3-1.8-1.8v-2.4L21.5 9l-1-3-2.3.4-2.4-1L15 3H9Z" /><circle cx="12" cy="12" r="3.5" />
        </svg>
}

function FullscreenIcon() {
  return <svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor">
          <path d="M1 6V1h5m4 0h5v5m0 4v5h-5m-4 0H1v-5" />
        </svg>
}

export function InactiveControls() {
  return <>
    <button type="button" disabled aria-label="زیرنویس فارسی">
      <CaptionIcon />
    </button>
    <button type="button" disabled aria-label="تنظیمات پخش">
      <SettingsIcon />
    </button>
    <span>1.0×</span>
    <button type="button" disabled aria-label="تمام‌صفحه">
      <FullscreenIcon />
    </button>
  </>
}

export function PlaybackIcon({ playing }: { playing: boolean }) {
  return <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" width="12" height="12">
    {playing ? <path d="M4 3h3v10H4zm5 0h3v10H9z" /> : <path d="M5 3l8 5-8 5z" />}
  </svg>
}

export function LessonPlayer({ sample, initial, onProgress, playing, onPlayingChange, completedNotice=false, ref }: {
  sample: NonNullable<Course['sample']>
  initial: LessonProgress
  onProgress: (seconds: number, completed: boolean) => void
  playing: boolean
  onPlayingChange: (playing: boolean) => void
  completedNotice?: boolean
  ref: Ref<{ toggle: () => void; pause:()=>void }>
}) {
  const service=useLearningService()
  const lifetime=useRef<AbortController|null>(null), request=useRef(false)
  const [loading,setLoading]=useState(false),[hint,setHint]=useState<'captions'|'fullscreen'>(),[captionFailed,setCaptionFailed]=useState(false)
  const player = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [seconds, setSeconds] = useState(initial.completed ? 0 : initial.seconds)
  const resumePosition=useRef(initial.completed?0:initial.seconds)
  const [duration, setDuration] = useState(0)
  const [speed, setSpeed] = useState(1)
  const [error, setError] = useState(false)
  const [started, setStarted] = useState(false)
  const [captionsEnabled, setCaptionsEnabled] = useState(Boolean(sample.captions))
  const [settingsOpen, setSettingsOpen] = useState(false)
  const settings = useRef<HTMLDivElement>(null)
  const settingsButton = useRef<HTMLButtonElement>(null)
  const settingsId = useId()

  useEffect(()=>{const controller=new AbortController();lifetime.current=controller;const media=video.current;return()=>{controller.abort();media?.pause()}},[])

  useEffect(()=>{
    const track=video.current?.querySelector('track')
    if(!track)return
    const failed=()=>{setCaptionFailed(true);setCaptionsEnabled(false);setHint('captions');track.track.mode='hidden'}
    // Track errors do not bubble: subscribe directly and catch an already failed cached track.
    track.addEventListener('error',failed)
    if(track.readyState===HTMLTrackElement.ERROR)failed()
    return()=>track.removeEventListener('error',failed)
  },[sample.captions])

  const percent = duration > 0 ? Math.min(100, seconds / duration * 100) : 0

  function toggle() {
    const media = video.current
    if (!media) return
    if (!media.paused) {media.pause();return}
    if(request.current)return
    const signal=lifetime.current?.signal
    if(!signal||signal.aborted)return
    request.current=true;setError(false);setLoading(true)
    if(media.error)media.load()
    void (service.media?.play?service.media.play(media,signal):media.play()).catch(()=>{if(!signal.aborted){setLoading(false);setError(true)}}).finally(()=>{request.current=false})
  }

  function changeSpeed(value: number) {
    changeMediaSpeed(video.current, value)
    setSpeed(value)
  }

  useEffect(() => {
    if (!settingsOpen) return
    settings.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus()
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !settings.current?.contains(event.target)
        && !settingsButton.current?.contains(event.target)) setSettingsOpen(false)
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSettingsOpen(false)
        settingsButton.current?.focus()
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [settingsOpen])

  useImperativeHandle(ref, () => ({ toggle, pause:()=>video.current?.pause() }))

  return <div className={styles.player} ref={player} data-started={started || undefined}>
    <video src={sample.source} poster={sample.poster} preload="metadata" playsInline ref={video} muted
      onLoadedMetadata={event => {
        const media = event.currentTarget
        const captions = media.querySelector('track[kind="captions"]')
        if (captions instanceof HTMLTrackElement) captions.track.mode = captionsEnabled ? 'showing' : 'hidden'
        setDuration(media.duration)
        if (resumePosition.current > 0) media.currentTime = Math.min(resumePosition.current, Math.max(0, media.duration - 0.15))
      }}
      onPlaying={() => { setStarted(true); onPlayingChange(true); setError(false);setLoading(false) }}
      onPause={event => {
        setLoading(false)
        onPlayingChange(false)
        if (event.currentTarget.currentTime > 0 && !event.currentTarget.ended) {
          onProgress(event.currentTarget.currentTime, false)
        }
      }}
      onTimeUpdate={event => {
        const current = event.currentTarget.currentTime
        setSeconds(current)
        if(current>0)resumePosition.current=current
        if (current > 0 && !event.currentTarget.ended) onProgress(current, false)
      }}
      onEnded={event => {
        onPlayingChange(false)
        onProgress(event.currentTarget.duration, true)
      }}
      onWaiting={()=>{if(started)setLoading(true)}}
      onCanPlay={()=>setLoading(false)}
      onError={() => {setError(true);setLoading(false);onPlayingChange(false)}}>
      {sample.captions && <track kind="captions" src={sample.captions} srcLang="fa" label="فارسی" default onError={()=>{setCaptionFailed(true);setCaptionsEnabled(false);setHint('captions')}} />}
    </video>
    {!playing && !error && !loading && <button className={styles.playOverlay} type="button" aria-label="پخش ویدیو" onClick={toggle}>
      <span className={styles.playIcon} aria-hidden="true" />
    </button>}
    {(error||loading||completedNotice&&!playing)&&<div className={stateStyles.mediaShade}/> }
    {error?<MediaState kind="playback" onRetry={toggle}/>:loading?<MediaState kind="loading"/>:completedNotice&&!playing?<MediaState kind="completed"/>:null}
    {hint&&<MediaHint kind={hint}/>}
    {settingsOpen && <div className={styles.playerSettings} id={settingsId} ref={settings}
      role="dialog" aria-label="تنظیمات پخش">
      <p>سرعت پخش</p>
      <div role="group" aria-label="سرعت پخش">
        {[1, 1.25, 1.5, 1.75, 2].map(value => <button key={value} type="button" aria-pressed={speed === value}
          onClick={() => { changeSpeed(value); setSettingsOpen(false); settingsButton.current?.focus() }}>
          {value.toLocaleString('fa-IR')} برابر
        </button>)}
      </div>
    </div>}
    <div className={styles.controls}>
      <button type="button" aria-label={playing ? 'توقف ویدیو' : 'پخش ویدیو'} onClick={toggle}><PlaybackIcon playing={playing} /></button>
      <time>{time(seconds)}</time>
      <input type="range" min={0} max={duration || 1} step={0.05} value={seconds}
        aria-label="موقعیت پخش" aria-valuetext={time(seconds)} disabled={!duration}
        style={{ background: 'linear-gradient(90deg, #ff641f ' + percent + '%, #ffffff38 ' + percent + '%)' }}
        onChange={event => { resumePosition.current=event.currentTarget.valueAsNumber;seekMedia(video.current, resumePosition.current) }} />
      <button type="button" className={styles.wideControl} aria-label="زیرنویس فارسی" aria-pressed={captionsEnabled}
        onClick={() => {
          if(!sample.captions||captionFailed){setHint('captions');return}
          setHint(undefined)
          const enabled = !captionsEnabled
          setCaptionsEnabled(enabled)
          for (const track of Array.from(video.current?.textTracks ?? [])) track.mode = enabled ? 'showing' : 'hidden'
        }}>
        <CaptionIcon />
      </button>
      <button type="button" className={styles.wideControl} ref={settingsButton} aria-label="تنظیمات پخش"
        aria-expanded={settingsOpen} aria-controls={settingsId} onClick={() => setSettingsOpen(value => !value)}>
        <SettingsIcon />
      </button>
      <button type="button" className={styles.speed} aria-label={`سرعت پخش ${speed} برابر`} onClick={() => {
        changeSpeed(speed === 2 ? 1 : speed + 0.25)
      }}>{speed.toFixed(2).replace(/0$/, '')}×</button>
      <button type="button" aria-label="تمام‌صفحه" onClick={() => {
        const surface=player.current,signal=lifetime.current?.signal
        if(!surface||!signal||signal.aborted)return
        try{
          const fullscreen=document.fullscreenElement?document.exitFullscreen():service.media?.fullscreen?service.media.fullscreen(surface,signal):surface.requestFullscreen?surface.requestFullscreen():Promise.reject(new Error('Unsupported fullscreen'))
          void fullscreen.catch(()=>{if(!signal.aborted)setHint('fullscreen')})
        }catch{setHint('fullscreen')}
      }}>
        <FullscreenIcon />
      </button>
    </div>
  </div>
}
