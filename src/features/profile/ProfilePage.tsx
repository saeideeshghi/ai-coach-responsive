import { Fragment, useContext, useEffect, useId, useRef, useState } from 'react'
import back from '../../assets/account/back.svg'
import icons from '../../assets/profile/options.svg?no-inline'
import desktopIcons from '../../assets/profile/options-desktop.svg?no-inline'
import searchIcon from '../../assets/profile/search.svg'
import { customIndustry, customIndustryLimit, featured, goalLimit, hasAnswer, questions, reasons, searchIndustries, selectedIndustry } from './profileDraft'
import type { Option } from './profileDraft'
import { ProgramChevron } from '../../components/ProgramChevron'
import { useSheetMotion } from '../../components/ProgramSheet/useSheetMotion'
import motion from '../../components/ProgramSheet/sheetMotion.module.css'
import styles from './ProfilePage.module.css'
import { useWideLayout } from '../../app/useWideLayout'
import { ProfileQuestionsContext } from './ProfileQuestionsContext'
import { useProfileService } from './profileService'
import { ProfileNotice } from './ProfileNotice'
import type { ProfileNoticeKind } from './ProfileNotice'
import { PendingLabel } from '../account/PendingLabel'

const digits = new Intl.NumberFormat('fa-IR')

function CopyLines({ lines }: { lines: readonly string[] }) {
  return lines.map((line, index) => (
    <Fragment key={line}>
      {index > 0 && <> <br className={styles.referenceBreak} /></>}
      {line}
    </Fragment>
  ))
}

function Options({ label, items, selected, multiple = false, onChange, onLimit, disabled = false }: {
  label: string
  items: readonly Option[]
  selected: readonly string[]
  multiple?: boolean
  onChange: (id: string) => void
  onLimit?: () => void
  disabled?: boolean
}) {
  const group = useId()

  return (
    <fieldset className={styles.options} data-multiple={multiple}>
      <legend className={styles.hidden}>{label}</legend>
      {items.map(({ id, label: item, icon, description, wideDescription }) => {
        const checked = selected.includes(id)
        return (
          <label className={styles.option} data-described={Boolean(description)} key={id} onClick={event => {
            if (multiple && !checked && selected.length >= 2) { event.preventDefault(); onLimit?.() }
          }}>
            {icon && <svg aria-hidden="true" width="24" height="24" fill="none">
              <use className={styles.mobileOptionIcon} href={icons + '#' + icon} width="100%" height="100%" />
              <use className={styles.desktopOptionIcon} href={(icon.startsWith('reason-') || icon === 'clock' || icon.startsWith('picker-') ? icons : desktopIcons) + '#' + icon} width="100%" height="100%" />
            </svg>}
            <span><span>{item}</span>{description && <small id={group + id}>{description}</small>}{wideDescription && <small className={styles.wideDescription}>{wideDescription}</small>}</span>
            <input
              type={multiple ? 'checkbox' : 'radio'}
              name={multiple ? undefined : group}
              aria-label={item}
              aria-describedby={description ? group + id : undefined}
              checked={checked}
              disabled={disabled || (multiple && !checked && selected.length >= 2)}
              onChange={() => onChange(id)}
            />
          </label>
        )
      })}
    </fieldset>
  )
}

function IndustryPicker({ query, selection, onQuery, onConfirm, onClose }: {
  query: string
  selection?: string
  onQuery: (query: string) => void
  onConfirm: (selection: string) => void
  onClose: () => void
}) {
  const search = useRef<HTMLInputElement>(null)
  const wide = useWideLayout()
  const heading = useRef<HTMLHeadingElement>(null)
  const [picked, setPicked] = useState(selection)
  const [invalid, setInvalid] = useState(false)
  const matches = searchIndustries(query)
  const custom = customIndustry(query)
  const options = custom && !matches.some(item => item.label === custom.label)
    ? [...matches, { ...custom, description: 'ثبت همین حوزهٔ فعالیت' }] : matches
  const { backdrop, panel: panelRef, closing, exit } = useSheetMotion()
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div className={styles.pickerOverlay + (wide ? '' : ' ' + motion.overlay)} data-motion={closing ? 'closing' : undefined}>
      {!wide && <div className={motion.backdrop} ref={backdrop} aria-hidden="true" />}
      <form ref={element => { panelRef.current = element }} className={styles.picker + ' ' + motion.panel} inert={closing} onSubmit={event => {
        event.preventDefault()
        if (picked && options.some(item => item.id === picked)) exit(() => onConfirm(picked)); else setInvalid(true)
      }}
        role={wide ? 'region' : 'dialog'} aria-modal={wide ? undefined : true} aria-labelledby="industry-title" onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            exit(onClose)
          }
        }}>
        <button type="button" className={styles.close} aria-label="بستن انتخابگر صنعت" onClick={() => exit(onClose)}>{wide && query.trim() ? '⌃' : '×'}</button>
        <header>
          <h2 id="industry-title" ref={heading} tabIndex={-1}>انتخاب نوع کسب‌وکار</h2>
          <p>حوزهٔ فعالیت کسب‌وکار خود را انتخاب کنید.</p>
        </header>
        <div className={styles.search} data-query={Boolean(query) || undefined}>
          <img src={searchIcon} width="18" height="18" alt="" />
          <input ref={search} type="search" maxLength={customIndustryLimit} aria-label="جستجو در حوزه‌های کسب‌وکار"
            placeholder={wide ? 'جست‌وجو و انتخاب حوزهٔ کسب‌وکار...' : 'جستجو در حوزه‌های کسب‌وکار...'} value={query} onChange={(event) => onQuery(event.target.value)} />
          {query && <button type="button" aria-label="پاک کردن جستجو" onClick={() => {
            onQuery('')
            search.current?.focus()
          }}>×</button>}
        </div>
        <div className={styles.results}>
          {options.length ? <Options label="حوزه‌های فعالیت" items={options} selected={picked ? [picked] : []} onChange={id => {
            setPicked(id); setInvalid(false)
            if (wide) exit(() => onConfirm(id))
          }} />
            : null}
        </div>
        {invalid && <p className={styles.validation} role="alert">برای تأیید، یک حوزه را انتخاب کنید.</p>}
        <button type="submit" className={styles.primary}
          disabled={!options.some(({ id }) => id === picked)}>تأیید انتخاب</button>
      </form>
    </div>
  )
}

export function ProfilePage({ step, picker, query, onStep, onFinish, onBack, onOpenPicker, onClosePicker, onQuery }: {
  step: number
  picker: boolean
  query: string
  onStep: (step: number) => void
  onFinish: () => void
  onBack: () => void
  onOpenPicker: () => void
  onClosePicker: () => void
  onQuery: (query: string) => void
}) {
  const wide = useWideLayout()
  const service = useProfileService()
  const [initial] = useState(() => service.loadDraft())
  const [draft, setDraft] = useState(initial.draft)
  const [notice, setNotice] = useState<ProfileNoticeKind | undefined>(initial.unavailable ? 'draft-unavailable' : undefined)
  const { items, initialMessage } = useContext(ProfileQuestionsContext)
  const [validationState, setValidationState] = useState({ step, message: initialMessage ?? '' })
  const validation = validationState.step === step ? validationState.message : ''
  const setValidation = (message: string) => setValidationState({ step, message })
  const [pending, setPending] = useState(false)
  const submitController = useRef<AbortController | null>(null)
  const warnedSave = useRef(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const more = useRef<HTMLButtonElement>(null)
  const restoreMore = useRef(false)
  const current = items[step - 1]
  const selected = draft.answers[step]
  const industry = selectedIndustry(selected)
  const featuredOptions = industry && !featured.some(({ id }) => id === industry.id)
    ? [...featured.slice(0, -1), industry] : featured

  useEffect(() => {
    if (draft === initial.draft) return
    const controller = new AbortController()
    void service.saveDraft(structuredClone(draft), controller.signal).catch(() => ({ ok: false as const, error: 'unavailable' as const })).then(result => {
        if (controller.signal.aborted) return
        if (result.ok) warnedSave.current = false
        else if (!warnedSave.current) { warnedSave.current = true; setNotice('draft-failed') }
    })
    return () => { controller.abort() }
  }, [draft, initial.draft, service])
  useEffect(() => () => { submitController.current?.abort(); submitController.current = null }, [])
  useEffect(() => {
    if (picker) {
      restoreMore.current = true
      return
    }
    if (restoreMore.current && more.current) {
      restoreMore.current = false
      more.current.focus({ preventScroll: true })
    } else {
      heading.current?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }, [step, picker])

  function choose(id: string) {
    setValidation('')
    setDraft(previous => ({ ...previous, answers: { ...previous.answers, [step]: id } }))
  }

  async function submit() {
    if (submitController.current) return
    const controller = new AbortController()
    submitController.current = controller
    setPending(true)
    try {
      const result = await service.submit(structuredClone(draft), controller.signal)
      if (controller.signal.aborted) return
      if (result.ok) onFinish()
      else setNotice(result.error === 'incomplete' ? 'incomplete' : 'submit-failed')
    } catch { if (!controller.signal.aborted) setNotice('submit-failed') }
    finally { if (submitController.current === controller) { submitController.current = null; if (!controller.signal.aborted) setPending(false) } }
  }
  function advance() {
    if (pending) return
    if (!hasAnswer(draft, step)) {
      setValidation(step === 6 ? 'برای ادامه، هدف خود را بنویسید.' : 'برای ادامه، یک گزینه انتخاب کنید.')
      return
    }
    if (step < questions.length) {
      onStep(step + 1)
      return
    }
    const incomplete = questions.findIndex((_, index) => !hasAnswer(draft, index + 1))
    if (incomplete >= 0) setNotice('incomplete')
    else void submit()
  }

  return (
    <section className={styles.screen} data-profile-notice={notice} data-picker={picker} data-search={picker && Boolean(query.trim()) || undefined} data-step={step}>
      <div className={styles.top} inert={(picker && !wide) || pending || Boolean(notice)}>
        <button type="button" className={styles.back} onClick={picker ? onClosePicker : onBack} aria-label="بازگشت">
          <img src={back} alt="" width="10" height="16" />
        </button>
        <div className={styles.progress} role="progressbar" aria-label="پیشرفت شناخت کسب‌وکار"
          aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={step}>
          {questions.map(({ lines }, index) => <span key={lines[0]} data-filled={index < step} />)}
        </div>
        <span className={styles.count}>سؤال {digits.format(step)} از {digits.format(questions.length)}</span>
      </div>
      <form className={styles.form} onClick={initialMessage && validation ? event => {
        if (event.target instanceof HTMLInputElement && event.target.type === 'radio') setValidation('')
      } : undefined} noValidate aria-busy={pending} inert={(picker && !wide) || Boolean(notice)} onSubmit={event => { event.preventDefault(); advance() }}>
        <header className={styles.question}>
          <small>{current.group}</small>
          <h1 ref={heading} tabIndex={-1}><CopyLines lines={current.lines} /></h1>
          {current.hint && <p role={step === 5 && validation ? 'alert' : undefined}><CopyLines lines={step === 5 ? [validation || 'دو مورد را انتخاب کنید.'] : current.hint} /></p>}
        </header>
        {step === 1 && (
          <>
            <Options disabled={pending} label={current.lines.join(' ')} items={featuredOptions} selected={selected ? [selected] : []} onChange={choose} />
            <button type="button" disabled={pending} ref={more} className={styles.more} onClick={() => {
              restoreMore.current = true
              onOpenPicker()
            }}>
              <svg className={styles.moreMark} aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M3 10h.01M10 10h.01M17 10h.01" stroke="currentColor"
                  strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <span>مشاهده همه حوزه‌ها</span>
              <ProgramChevron />
            </button>
          </>
        )}
        {current.options && <Options disabled={pending} label={current.lines.join(' ')} items={current.options} selected={selected ? [selected] : []} onChange={choose} />}
        {step === 5 && <Options disabled={pending} label={current.lines.join(' ')} items={reasons} selected={draft.reasons} multiple onLimit={() => setValidation('حداکثر دو مورد را انتخاب کنید.')} onChange={(id) => {
          setValidation('')
          setDraft(previous => ({
            ...previous,
            reasons: previous.reasons.includes(id) ? previous.reasons.filter(value => value !== id) : [...previous.reasons, id],
          }))
        }} />}
        {step === 6 && (
          <div className={styles.goal}>
            <textarea disabled={pending} aria-label="هدف کسب‌وکار" aria-describedby="goal-count" maxLength={goalLimit}
              value={draft.goal} placeholder="مثلاً فروش ماهانه را ۷۰٪ افزایش دهم، یا وابستگی کسب‌وکار به خودم را کمتر کنم."
              onChange={event => {
                setValidation('')
                const value = event.target.value
                setDraft(previous => ({ ...previous, goal: value }))
              }} />
            <small id="goal-count" dir="ltr" data-limit={draft.goal.length === goalLimit || undefined}>{digits.format(draft.goal.length)} / {digits.format(goalLimit)}</small>
          </div>
        )}
        <div className={styles.actions} data-inline-warning={Boolean(initialMessage && validation) || undefined}>
          {validation && step !== 5 && <p className={styles.validation} role="alert">{validation}</p>}
          <button type="submit" className={styles.primary} aria-label={pending ? 'در حال ثبت اطلاعات…' : undefined} disabled={pending || !hasAnswer(draft, step)}>
            {pending ? <PendingLabel>در حال ثبت اطلاعات</PendingLabel> : step === questions.length ? 'شروع گفتگو' : 'ادامه'}
          </button>
        </div>
      </form>
      {picker && <IndustryPicker query={query} selection={selected} onQuery={onQuery} onClose={onClosePicker}
        onConfirm={(value) => { choose(value); onClosePicker() }} />}
      {notice && <ProfileNotice kind={notice} onClose={() => setNotice(undefined)} onAction={() => {
        const kind = notice; setNotice(undefined)
        if (kind === 'submit-failed') void submit()
        else if (kind === 'incomplete') onStep(questions.findIndex((_, index) => !hasAnswer(draft, index + 1)) + 1 || 1)
        else if (kind === 'draft-unavailable') onStep(1)
        else if (kind === 'draft-failed' && wide) setDraft(previous => ({ ...previous }))
        else requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }))
      }} />}
    </section>
  )
}
