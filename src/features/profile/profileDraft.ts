import { sessionStore } from '../../lib/sessionStore'
export type Option = { id: string; label: string; description?: string; wideDescription?: string; icon?: string }
type Question = { group: string; lines: readonly string[]; hint?: readonly string[]; options?: readonly Option[] }

const option = (id: string, label: string, icon?: string): Option => ({ id, label, icon })
const make = (prefix: string, labels: string[]) =>
  labels.map((label, index) => option(`${prefix}-${index}`, label, `${prefix}-${index}`))

export const featured = [
  { ...option('retail', 'فروشگاه و خرده‌فروشی', 'retail'), wideDescription: 'مدیریت فروش، موجودی و مشتری' },
  { ...option('tech', 'فناوری و نرم‌افزار', 'tech'), wideDescription: 'توسعه، ارائه و پشتیبانی نرم‌افزار' },
  { ...option('education', 'آموزش', 'education'), wideDescription: 'آموزش، یادگیری و توسعه مهارت' },
  { ...option('services', 'مشاوره و خدمات حرفه‌ای', 'services'), wideDescription: 'ارائه خدمات تخصصی و مشاوره' },
  { ...option('health', 'سلامت و زیبایی', 'health'), wideDescription: 'خدمات سلامت، درمان و مراقبت' },
  { ...option('construction', 'ساختمان و املاک', 'construction'), wideDescription: 'ساخت‌وساز، مدیریت املاک و پروژه‌ها' },
]

export const industryCatalogue = [
  option('manufacturing', 'صنعت و تولید', 'picker-0'),
  option('tech', 'فناوری اطلاعات و نرم‌افزار', 'picker-1'),
  option('retail', 'فروش و توزیع', 'picker-2'),
  option('services', 'خدمات و مشاوره', 'picker-3'),
  option('online', 'کسب‌وکارهای آنلاین', 'picker-4'),
  option('food', 'کشاورزی و صنایع غذایی', 'picker-5'),
  option('construction', 'ساخت‌وساز و املاک', 'picker-6'),
  option('logistics', 'حمل‌ونقل و لجستیک', 'picker-7'),
  option('energy', 'انرژی و پتروشیمی', 'picker-8'),
  ...featured.filter(({ id }) => id === 'education' || id === 'health'),
]

export const reasons = [
  'رشد متوقف شده', 'فروش کاهش پیدا کرده', 'مشتری کافی نداریم', 'سودآوری کمتر شده',
  'حجم کار زیاد شده', 'چالش‌های تیمی', 'می‌خواهم توسعه در بازار', 'فرصت جدید در بازار',
  'سایر موارد', 'از شرایط فعلی راضی نیستم',
].map((label, index) => option(String(index), label, `reason-${index}`))

export const questions: readonly Question[] = [
  {
    group: 'شناخت کسب‌وکار',
    lines: ['کسب‌وکار شما در چه حوزه‌ای فعالیت', 'می‌کند؟'],
    hint: ['این اطلاعات به ما کمک می‌کند تا مسیر مناسب‌تری به شما پیشنهاد دهیم.'],
  },
  {
    group: 'شناخت کسب‌وکار',
    lines: ['کسب‌وکار شما عمدتاً چه چیزی ارائه', 'می‌دهد؟'],
    hint: ['محور اصلی فعالیت و نوع ارزش ارائه‌شده به مشتریان را مشخص کنید.'],
    options: make('offer', ['کالا و محصول', 'مشاوره و خدمات', 'محصول و خدمات', 'پلتفرم یا واسطه‌گری']).map((item, index) => ({
      ...item, wideDescription: ['تولید، تأمین یا عرضه کالا و محصولات فیزیکی', 'ارائه خدمات تخصصی، مشاوره و راهکار', 'ترکیبی از ارائه محصول و خدمات مرتبط', 'ایجاد بستر ارتباط یا مبادله یا ارائه خدمات بین طرفین'][index],
    })),
  },
  {
    group: 'شناخت کسب‌وکار',
    lines: ['کسب‌وکار شما در حال حاضر در کدام', 'مرحله قرار دارد؟'],
    hint: ['مرحلهٔ فعلی کسب‌وکار خود را انتخاب کنید تا مسیر برنامه متناسب با آن تنظیم شود.'],
    options: make('stage', ['آغاز', 'تثبیت اولیه', 'ثبات', 'رشد', 'توسعه', 'توقف رشد', 'بازسازی']).map((item, index) => ({
      ...item, wideDescription: ['در مرحله ایده یا پیش‌راه‌اندازی', 'راه‌اندازی و شکل‌گیری ساختار پایه', 'فعالیت پایدار و مدیریت منظم', 'افزایش مشتری، فروش و توسعه بازار', 'گسترش در بازار، محصول یا جغرافیا', 'کاهش سرعت رشد یا رسیدن به سقف فعلی', 'بازنگری، اصلاح ساختار یا تغییر مسیر'][index],
    })),
  },
  {
    group: 'اولویت‌ها',
    lines: ['الان بیشتر می‌خواهید روی چه چیزی کار', 'کنیم؟'],
    hint: ['مهم‌ترین موضوعی را که می‌خواهید به آن بپردازیم انتخاب', 'کنید.'],
    options: [
      ['رشد و فروش', 'افزایش فروش، جذب مشتری، بازاریابی و ...'],
      ['تیم و مدیریت', 'ساخت تیم، استخدام، سیستم‌سازی و ...'],
      ['توسعه', 'توسعه محصول، ورود به بازار جدید و ...'],
      ['مالی و استراتژی', 'سودآوری، نقدینگی، مسیر و استراتژی و ...'],
    ].map(([label, description], index) => ({
      ...option(`priority-${index}`, label, `priority-${index}`), description,
    })),
  },
  {
    group: 'اولویت‌ها',
    lines: ['چه چیزی باعث شده الان به فکر حل این', 'موضوع بیفتید؟'],
    hint: ['حداکثر دو مورد را انتخاب کنید.'],
  },
  {
    group: 'هدف و زمان',
    lines: ['اگر در ۲ تا ۳ ماه آینده فقط یک نتیجه مهم بگیرید،', 'دوست دارید آن نتیجه چه باشد؟'],
    hint: ['این هدف به کوچ کمک می‌کند مسیر مناسب شما را پیشنهاد', 'دهد.'],
  },
  {
    group: 'هدف و زمان',
    lines: ['در هفته چقدر زمان می‌توانید برای این', 'مسیر اختصاص دهید؟'],
    hint: ['واقع‌بینانه زمان قابل اختصاص خود را انتخاب کنید.'],
    options: [
      'کمتر از ۱ ساعت در هفته', '۱ تا ۳ ساعت در هفته', '۳ تا ۵ ساعت در هفته',
      '۵ تا ۸ ساعت در هفته', 'بیش از ۸ ساعت در هفته',
    ].map((label, index) => option(`time-${index}`, label, 'clock')),
  },
]

export type ProfileDraft = { answers: Record<number, string>; reasons: string[]; goal: string }
const emptyDraft: ProfileDraft = { answers: {}, reasons: [], goal: '' }
export const goalLimit = 300
export const customIndustryLimit = 120
const customIndustryPrefix = 'custom:'
export function customIndustry(query: string): Option | undefined {
  const label = Array.from(query.trim()).filter(character => character.charCodeAt(0) >= 32 && character.charCodeAt(0) !== 127).join('').slice(0, customIndustryLimit).trim()
  return label ? { id: customIndustryPrefix + label, label, icon: 'services' } : undefined
}
export function selectedIndustry(id?: string): Option | undefined {
  const listed = industryCatalogue.find(item => item.id === id) ?? featured.find(item => item.id === id)
  if (listed) return listed
  if (!id?.startsWith(customIndustryPrefix)) return undefined
  const custom = customIndustry(id.slice(customIndustryPrefix.length))
  return custom?.id === id ? custom : undefined
}
const storageKey = 'raya-profile-v2'

export function loadDraft(): ProfileDraft {
  try {
    const saved = JSON.parse(sessionStore.getItem(storageKey) ?? 'null')
    if (!saved || typeof saved !== 'object') return emptyDraft

    const answers: Record<number, string> = {}
    questions.forEach((question, index) => {
      const step = index + 1
      const value = saved.answers?.[step]
      const options = step === 1 ? [...featured, ...industryCatalogue] : question.options
      if (typeof value === 'string' && (options?.some(({ id }) => id === value) || (step === 1 && selectedIndustry(value)))) answers[step] = value
    })
    return {
      answers,
      reasons: Array.isArray(saved.reasons)
        ? reasons.filter(({ id }) => saved.reasons.includes(id)).slice(0, 2).map(({ id }) => id)
        : [],
      goal: typeof saved.goal === 'string' ? saved.goal.slice(0, goalLimit) : '',
    }
  } catch {
    return emptyDraft
  }
}

export function storeDraft(value: ProfileDraft) {
  return sessionStore.setItem(storageKey, JSON.stringify(value))
}

export function loadDraftState(): { draft: ProfileDraft; unavailable: boolean } {
  const raw = sessionStore.getItem(storageKey)
  if (raw === null) return { draft: loadDraft(), unavailable: false }
  try {
    const saved: unknown = JSON.parse(raw)
    const valid = saved !== null && typeof saved === 'object' && 'answers' in saved && saved.answers !== null && typeof saved.answers === 'object' && 'reasons' in saved && Array.isArray(saved.reasons) && 'goal' in saved && typeof saved.goal === 'string'
    return { draft: loadDraft(), unavailable: !valid }
  } catch { return { draft: loadDraft(), unavailable: true } }
}

export function hasAnswer(draft: ProfileDraft, step: number) {
  if (step === 5) return draft.reasons.length === 2 && new Set(draft.reasons).size === 2 && draft.reasons.every(value => reasons.some(item => item.id === value))
  if (step === 6) return Boolean(draft.goal.trim()) && draft.goal.length <= goalLimit
  if (step === 1) return Boolean(selectedIndustry(draft.answers[step]))
  return Boolean(questions[step - 1]?.options?.some(item => item.id === draft.answers[step]))
}

function normalize(text: string) {
  return text.toLowerCase().replaceAll('ي', 'ی').replaceAll('ك', 'ک')
    .replaceAll('\u200c', ' ').replaceAll('\u200d', ' ').replace(/[\s-]+/g, ' ').trim()
}

export function searchIndustries(query: string) {
  const match = normalize(query)
  return industryCatalogue.filter(({ id, label }) => {
    const alternate = featured.find(item => item.id === id)?.label ?? ''
    return normalize(label).includes(match) || normalize(alternate).includes(match)
  })
}
