import { isNotificationCase } from './notificationCases'
import { isHistoryCase } from './historyCases'
import { isActionCase } from './actionCases'
import { isCourseCase } from './courseCases'
import { isHomeCase } from './homeCases'
import { hasMobilePaymentDesign, isPaymentCase } from './paymentCases'
import { isCoachCase } from './coachCases'
import { useLayoutEffect, useRef, useState } from 'react'
import { authCases } from './cases'
import type { AuthCaseId } from './cases'
import { isProfileCase } from './profileCases'
import './authLab.css'
const publishedMobile = import.meta.env.VITE_MOBILE_LAB === 'true'
const referenceUrl = (id:string,device:string,format:string) => publishedMobile ? import.meta.env.BASE_URL+'references/'+encodeURIComponent(encodeURIComponent(id))+'.'+format : '/__auth-reference?id='+id+'&device='+device+'&format='+format
function Preview({id,width,revision,reference,sample=true}:{sample?:boolean;id:AuthCaseId;width:number;revision:number;reference:boolean}){
 const previewWidth = id==='chat-fragment' && width===390 ? 358 : width
 const host=useRef<HTMLDivElement>(null),[scale,setScale]=useState(1),[missing,setMissing]=useState(false)
 useLayoutEffect(()=>{const el=host.current!;const measure=()=>setScale(Math.min(1,el.clientWidth/previewWidth));const observer=new ResizeObserver(measure);observer.observe(el);measure();return()=>observer.disconnect()},[previewWidth])
 const fragment = id === 'chat-fragment' && width === 390
 const device=width===390?'Mobile':'Desk',height=fragment?345:width===390?844:941
 const src=import.meta.env.BASE_URL+(publishedMobile?'index.html':'signin')+'?auth-case='+id+'&reload='+revision+(sample?'':'&empty=1')
 return <section className="auth-lab-preview"><header><strong>{reference?'طرح مرجع':'اجرای کد'} · {device==='Mobile'?'موبایل':reference?'دسکتاپ (قبلی)':'دسکتاپ'}</strong><a href={reference?referenceUrl(id,device,'png'):src} target="_blank" rel="noreferrer">نمایش در اندازهٔ اصلی ↗</a><a href={referenceUrl(id,device,'svg')} target="_blank" rel="noreferrer">SVG مرجع</a></header>
  <div ref={host} style={{maxWidth:previewWidth,height:missing?180:height*scale,overflow:'hidden'}}>{reference?missing?<p className="auth-lab-missing">مرجع این حالت برای این دستگاه ارائه نشده است.</p>:<img onError={()=>setMissing(true)} alt={'مرجع '+id+' '+device} src={referenceUrl(id,device,'png')} style={{width:'100%',display:'block'}}/>:<iframe key={id+'-'+revision} title={id+' '+device} src={src} style={{width:previewWidth,height,transform:`scale(${scale})`,transformOrigin:'top left',border:0}}/>}</div>
 </section>
}
function instruction(id:string){
 if(isNotificationCase(id))return 'اعلان و حساب نمونه آماده‌اند. خطای دریافت، خواندن، ذخیره و دانلود از سرویس آزمایشی ایجاد می‌شود؛ تلاش مجدد را بررسی کنید. حالت‌های انتظار ثابت‌اند. دسترسی اعلان دستگاه فقط پس از کلیک روی دکمه درخواست می‌شود.'
 if(isHistoryCase(id))return 'جلسه، یادداشت و پیشرفت نمونه آماده‌اند. خطا از سرویس آزمایشی ایجاد می‌شود؛ تلاش مجدد باید متن و انتخاب‌ها را حفظ کند. ثبت تکراری یادداشت و خروج بدون تأیید نباید اتفاق بیفتد. ضبط ناموفق هم وضعیت جلسه را تغییر نمی‌دهد.'
 if(isActionCase(id))return 'گزارش، متن و فایل نمونه آماده‌اند. خطای نخست از سرویس آزمایشی ایجاد می‌شود؛ تلاش مجدد باید همان اطلاعات را حفظ کند. حالت‌های انتظار عمداً ثابت می‌مانند. نسخهٔ زندهٔ صفحه و منو مبناست.'
 if(isCourseCase(id))return 'وضعیت درس و پرداخت آماده است؛ خطا از سرویس آزمایشی ایجاد می‌شود. بررسی دوباره باید با همان درس ادامه دهد؛ خطای پخش، زیرنویس و تمام‌صفحه پیشرفت را تغییر نمی‌دهد. تکمیل آزمایشی درس برای بررسی مسیر بعدی حفظ شده است.'
 if(isHomeCase(id))return 'ظاهر فعلی Home مبناست؛ اعلان روی همان صفحه اضافه می‌شود. در بررسی وضعیت، سفارش و پیشرفت حفظ می‌شوند و پرداخت تازه‌ای ایجاد نمی‌شود. برای ورود دوباره، اطلاعات نمونه آماده‌اند.'
 if(isPaymentCase(id))return 'سفارش و اطلاعات نمونه آماده‌اند؛ خطای نخست از سرویس شبیه‌سازی‌شده ایجاد می‌شود. درخواست منتظر عمداً ثابت می‌ماند؛ تلاش مجدد را هم بررسی کنید. هیچ وجهی منتقل نمی‌شود.'
 if(id==='chat-fragment')return 'جزئیات چت در اندازهٔ ۳۵۸ × ۳۴۵؛ برای آزمایش ارسال پیام حالت ۲۲ را انتخاب کن.'
 if(isCoachCase(id))return 'حالت از مسیر واقعی جلسه آماده می‌شود. در تست خودکار پخش بی‌صداست؛ قابلیت میکروفون و ضبط فقط با سرویس شبیه‌سازی‌شده فعال می‌شود و صدایی ضبط نمی‌شود. مرجع‌های ارائه‌نشده برای هر دستگاه مشخص‌اند.'
 if(isProfileCase(id)){
  if(id==='P05')return 'فقط برای مقایسهٔ طرح است. پاک کردن جستجو را بزن و سپس حوزهٔ دلخواهت را وارد کن.'
  if(id==='P09a')return 'درخواست در انتظار ثابت می‌ماند؛ سه‌نقطهٔ ثبت اطلاعات و غیرفعال بودن گزینه‌ها را بررسی کن.'
  if(id==='P09b')return 'ثبت نخست خطا می‌دهد. تلاش دوباره باید با همان پاسخ‌ها به گفت‌وگو برسد.'
  if(id==='P09c')return 'پاسخ‌ها کامل‌اند؛ شروع گفتگو را بزن تا ثبت موفق و مسیر بعدی را بررسی کنی. مرجع پنجرهٔ موفقیت جداگانه ندارد.'
  if(id==='14.1b')return 'صنعت و تولید انتخاب شده است. می‌توانی متن دیگری را هم به عنوان حوزهٔ دلخواه ثبت کنی.'
  return 'پاسخ‌ها از قبل آماده‌اند؛ خطا یا اعلان انتخاب‌شده خودکار از مسیر واقعی فرم ایجاد می‌شود.'
 }
 if(['07','09','10','12'].includes(id))return 'برای دیدن فرم خالی، اطلاعات نمونه را خاموش کن.'
 if(id.startsWith('A18'))return 'درخواست عمداً در حالت انتظار ثابت است تا ظاهر پردازش را بررسی کنی. برای خروج حالت دیگری انتخاب کن.'
 if(id.startsWith('A19'))return 'خطا خودکار نمایش داده می‌شود. «تلاش دوباره» باید موفق شود و اطلاعات فرم حفظ شود.'
 if(id.startsWith('A23'))return 'حالت تأیید ایمیل آماده است؛ دکمه‌های ارسال مجدد، ویرایش ایمیل و ادامه را بررسی کن.'
 return 'این حالت خودکار آماده می‌شود؛ جای پیام، فاصله‌ها، رنگ‌ها و عملکرد دکمه‌ها را با مرجع مقایسه کن.'
}
const legacyOnly = new Set(['action:50b','history:R06c','history:R07a','history:R07b','history:R07c','notice:R20'])

export function AuthLab(){
 const starts = {account:'09', profile:'14.1', coaching:'20', payment:'pay:31', home:'home:41', course:'course:44', action:'action:49', history:'history:58', notifications:'notice:64'} as const
 const params = new URLSearchParams(location.search)
 const requested = params.get('section') ?? ''
 const initial = Object.hasOwn(starts, requested) ? requested as keyof typeof starts : 'account'
 const [id,setId]=useState<AuthCaseId>(starts[initial])
 const [query,setQuery]=useState('')
 const [revision,setRevision]=useState(0)
 const [device,setDevice]=useState(publishedMobile || params.get('device')==='mobile'?'Mobile':'both')
 const [sample,setSample]=useState(true)
 const [display,setDisplay]=useState('compare')
 const [section,setSection]=useState<string>(initial)
 const visibleCases=authCases.filter(([key])=>device!=='Mobile'||!legacyOnly.has(key)).filter(item=>device!=='Mobile'||section!=='payment'||hasMobilePaymentDesign(item[0])).filter(item=>(isNotificationCase(item[0])?'notifications':isHistoryCase(item[0])?'history':isActionCase(item[0])?'action':isCourseCase(item[0])?'course':isHomeCase(item[0])?'home':isPaymentCase(item[0])?'payment':isCoachCase(item[0])?'coaching':isProfileCase(item[0])?'profile':'account')===section)
 const index=visibleCases.findIndex(c=>c[0]===id),selected=visibleCases[index]
 function choose(next:AuthCaseId){setId(next);setRevision(n=>n+1)}
 return <main className="auth-lab" dir="rtl"><header><div><span className="auth-lab-tag">فقط محیط توسعه</span><h1>آزمایش حالت‌های برنامه</h1><p>اطلاعات آماده · مقایسهٔ کد و مرجع · موبایل و دسکتاپ</p></div><button onClick={()=>setRevision(n=>n+1)}>بازنشانی و اجرای دوباره</button></header>
 <fieldset className="auth-lab-section"><legend>بخش برنامه</legend><button aria-pressed={section==="account"} onClick={()=>{setSection("account");setQuery('');choose("09")}}>ثبت‌نام و ورود</button><button aria-pressed={section==="profile"} onClick={()=>{setSection("profile");setQuery('');choose("14.1")}}>شناخت کسب‌وکار (Profiling)</button><button aria-pressed={section==="coaching"} onClick={()=>{setSection("coaching");setQuery('');choose("20")}}>جلسه کوچ</button><button aria-pressed={section==="payment"} onClick={()=>{setSection("payment");setQuery('');choose("pay:31")}}>پرداخت و سفارش</button><button aria-pressed={section==="home"} onClick={()=>{setSection("home");setQuery('');choose("home:41")}}>صفحهٔ اصلی (Home)</button><button aria-pressed={section==="course"} onClick={()=>{setSection("course");setQuery('');choose("course:44")}}>آموزش و دوره‌ها (Course)</button><button aria-pressed={section==="action"} onClick={()=>{setSection("action");setQuery('');choose("action:49")}}>اقدام‌ها (Action)</button><button aria-pressed={section==="history"} onClick={()=>{setSection("history");setQuery('');choose("history:58")}}>سوابق و یادداشت‌ها (History)</button><button aria-pressed={section==="notifications"} onClick={()=>{setSection("notifications");setQuery('');choose("notice:64")}}>اعلان، حساب و گزارش</button></fieldset><div className="auth-lab-layout"><aside className="auth-lab-sidebar"><label>پیدا کردن حالت<input placeholder="نام حالت یا شماره، مثلاً A19" value={query} onChange={e=>setQuery(e.target.value)}/></label><p>{visibleCases.length} حالت آمادهٔ بررسی</p><nav aria-label="حالت‌های تست">{visibleCases.filter(c=>c.join(' ').includes(query)).map(c=><button key={c[0]} aria-current={id===c[0]?'true':undefined} onClick={()=>choose(c[0])}><b>{c[0]}</b><span>{c[1]}</span></button>)}</nav></aside>
 <div className="auth-lab-content"><section className="auth-lab-details"><h2><span className="auth-lab-tag">{id}</span> {selected[1]}</h2><p>{instruction(id)}</p><details><summary>اطلاعات نمونهٔ آماده</summary><p hidden={section!=="account"}>ورود: <code>demo@example.com</code> · رمز: <code>RayaDemo1!</code></p><p hidden={section!=="account"}>ثبت‌نام: <code>new-user@example.test</code> · سامان رضایی. برای خطای هر حالت، فقط اطلاعات مربوط به همان خطا تغییر کرده است.</p><p hidden={section!=="profile"}>پاسخ‌های نمونهٔ کسب‌وکار آماده‌اند. تنها بخش لازم برای آزمودن خطای انتخاب‌شده خالی یا ناموفق می‌شود؛ نیازی به طی‌کردن هفت مرحله نیست.</p><p hidden={section!=="coaching"}>جلسهٔ نمونه و پیام آماده‌اند؛ فقط کنترل مربوط به حالت انتخاب‌شده اجرا می‌شود. در حالت خطا، تلاش مجدد را هم بررسی کنید.</p><p hidden={section!=="payment"}>سفارش نمونه: lab-order · مبلغ آزمایشی بدون قیمت ساختگی. وضعیت‌های نامشخص و پرداخت‌شده اجازهٔ ساخت پرداخت تکراری نمی‌دهند.</p><p hidden={section!=="home"}>برنامه و سفارش آماده‌اند. برای G04: demo@example.com و RayaDemo1! خودکار در فرم ورود قرار می‌گیرند. حالت 40 عمداً در انتظار پاسخ سرویس می‌ماند.</p></details></section>
 <div className="auth-lab-toolbar">
 {section==='account' && ['07','09','10','12'].includes(id) && <label><input type="checkbox" checked={sample} onChange={event=>setSample(event.target.checked)} /> اطلاعات نمونه</label>}
 <fieldset><legend>دستگاه</legend>{(publishedMobile ? [['Mobile','موبایل']] : [['both','هر دو'],['Mobile','موبایل'],['Desk','دسکتاپ']]).map(([value,label])=><button key={value} aria-pressed={device===value} onClick={()=>{
   if(value==='Mobile' && section==='payment' && !hasMobilePaymentDesign(id)) choose(starts.payment)
   if(value==='Mobile' && legacyOnly.has(id)) choose(starts[section as keyof typeof starts])
   setDevice(value)
  }}>{label}</button>)}</fieldset><fieldset><legend>نوع نمایش</legend>{[['compare','کد و مرجع کنار هم'],['code','فقط کد'],['reference','فقط مرجع PNG']].map(([value,label])=><button key={value} aria-pressed={display===value} onClick={()=>setDisplay(value)}>{label}</button>)}</fieldset><div className="auth-lab-pagination"><button disabled={index===0} onClick={()=>choose(visibleCases[index-1][0])}>قبلی</button><span>{index+1} / {visibleCases.length}</span><button disabled={index===visibleCases.length-1} onClick={()=>choose(visibleCases[index+1][0])}>بعدی</button></div></div>
 {([['Mobile',390,'موبایل'],['Desk',1672,'دسکتاپ']] as const).filter(([value])=>device==='both'||device===value).map(([value,width,label])=><section className="auth-lab-device" key={value}><h2>{label} <small>{width===390?(id==='chat-fragment'?'358 × 345':'390 × 844'):'1672 × 941'}</small></h2><div className={'auth-lab-pair '+(display==='compare'?'is-compare':'')}>
 {display!=='reference'&&<Preview id={id} width={width} revision={revision} sample={sample} reference={false}/>}{display!=='code'&&<Preview key={id+value} id={id} width={width} revision={revision} reference/>}</div></section>)}
 </div></div></main>
}
