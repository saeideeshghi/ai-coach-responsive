import { useId,useMemo,useRef,useState } from 'react'
import { useNotificationService } from './notificationService'
import type { AccountSettings } from './notificationService'
import type { AccountProfile } from '../../components/Records/AccountEditor'
import { useRecordTask } from './useRecordTask'
import { useRevisionGuard } from '../actions/useRevisionGuard'
import { RecordFeedback,RecordsDialog } from './RecordFeedback'
import { PendingLabel } from '../account/PendingLabel'
import feedback from './RecordFeedback.module.css'
import { RecordGroup } from '../../components/Records/Records'
import { AccountEditor } from '../../components/Records/AccountEditor'
import { SettingsSwitch } from '../../components/SettingsSwitch/SettingsSwitch'
import { PrimaryButton } from '../../components/PrimaryButton/PrimaryButton'
import { SecondaryButton } from '../../components/SecondaryButton/SecondaryButton'
import { ProgramChevron } from '../../components/ProgramChevron'
import { preferences } from '../../fixtures/records'
import { RecordPage } from './RecordPage'
import { AccountIcon } from './AccountIcon'
import styles from './RecordPages.module.css'

export { NotificationsPage } from './NotificationsPage'

export function AccountPage({ onBack, onEdit, onPassword, onLogout, saved=false }: {
  saved?:boolean
  onBack: () => void
  onEdit: () => void
  onPassword: () => void
  onLogout: () => void
}) {
  const service=useNotificationService(),snapshot=useMemo(()=>service.account(),[service]),profile=snapshot.profile
  const [settings,setSettings]=useState(snapshot.settings)
  const [confirm, setConfirm] = useState(false)
  const [settingsFailed,setSettingsFailed]=useState(false),[logoutFailed,setLogoutFailed]=useState(false),[security,setSecurity]=useState(false),[avatarFailed,setAvatarFailed]=useState(false)
  const settingsTask=useRecordTask(()=>setSettingsFailed(true)),logoutTask=useRecordTask(()=>setLogoutFailed(true)),lastSettings=useRef<AccountSettings>(settings)
  async function saveSettings(next:AccountSettings){lastSettings.current=next;setSettingsFailed(false);let accepted:AccountSettings|undefined;const ok=await settingsTask.run(JSON.stringify(next),async request=>{accepted=await service.saveSettings(next,request);request.signal.throwIfAborted()},snapshot.version);if(ok&&accepted)setSettings(accepted)}
  async function logout(){setLogoutFailed(false);const ok=await logoutTask.run('logout',request=>service.logout(request));if(ok)onLogout()}
  return <><RecordPage className={feedback.accountPage} view="account" title="حساب کاربری" subtitle="مدیریت اطلاعات، تنظیمات و امنیت حساب" onBack={onBack}
    status={<>{saved&&<div className={feedback.accountSaved}><RecordFeedback title="اطلاعات حساب به‌روزرسانی شد" mobileDescription="تغییرات حساب ذخیره شدند." success/></div>}{settingsTask.pending&&<div className={feedback.accountSaved}><RecordFeedback title="در حال ذخیرهٔ تنظیمات…" mobileDescription="ترجیحات اعلان در حال ثبت‌اند." pending/></div>}{settingsFailed&&<div className={feedback.status}><RecordFeedback title="ترجیح اعلان ذخیره نشد" description="تنظیم قبلی حفظ شده است." mobileDescription="کلید به وضعیت قبلی برگشت." action="تلاش دوباره" onAction={()=>void saveSettings(lastSettings.current)}/></div>}</>}
    footer={<SecondaryButton appearance="destructive" onClick={() => setConfirm(true)}>خروج از حساب</SecondaryButton>}>
    <section className={styles.accountIdentity}>
      <button type="button" aria-label="ویرایش اطلاعات حساب" onClick={onEdit}><AccountIcon name="edit" />ویرایش</button>
      <span><strong>{profile.name}</strong><small>{profile.job}</small></span>{snapshot.avatar&&!avatarFailed?<img src={snapshot.avatar} onError={()=>setAvatarFailed(true)} alt="" width="50" height="50"/>:<span className={feedback.avatar} aria-label="تصویر پیش‌فرض حساب">{profile.name.trim().slice(0,1)||'س'}</span>}
    </section>
    <RecordGroup title="اطلاعات حساب" icon={<AccountIcon name="user" />}>
      <dl className={styles.accountRows}>
        {([[ 'نام و نام خانوادگی', profile.name], ['ایمیل', profile.email], ['شماره همراه', profile.phone]] as const).map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd dir="auto" data-email={label === "ایمیل" || undefined}>{value || '—'}</dd><button className={styles.accountRowEdit} type="button" aria-label={'ویرایش ' + label} onClick={onEdit}><ProgramChevron /></button></div>        ))}
      </dl>
    </RecordGroup>
    <RecordGroup title="تنظیمات برنامه" icon={<AccountIcon name="settings" />}>
      {preferences.map(({ key, label }) => <SettingsSwitch compact disabled={settingsTask.pending} key={key} label={label} icon={<AccountIcon name={key} />} checked={settings[key]}
        onChange={checked => void saveSettings({ ...settings, [key]: checked })} />)}
    </RecordGroup>
    <RecordGroup title="امنیت حساب" icon={<AccountIcon name="shield" />}>
      <button className={styles.accountRowButton} type="button" onClick={onPassword}><span className={styles.accountRowLabel}><AccountIcon name="lock" />تغییر رمز عبور</span><ProgramChevron /></button>
      <SettingsSwitch compact label="ورود دومرحله‌ای" icon={<AccountIcon name="security" />} checked={false} onChange={() => setSecurity(true)} />
      {security&&<small className={feedback.error} role="status">ورود دومرحله‌ای فعلاً در دسترس نیست.</small>}
    </RecordGroup>
    <RecordGroup title="دربارهٔ برنامه" icon={<AccountIcon name="info" />}>
      <dl className={styles.accountRows}><div><dt>نسخهٔ برنامه</dt><dd>۱٫۰٫۰</dd><span className={styles.desktopRowChevron}><ProgramChevron /></span></div></dl>
      <details className={styles.about}><summary>قوانین و حریم خصوصی<span className={styles.desktopRowChevron}><ProgramChevron /></span></summary><p>داده‌های این نسخهٔ آزمایشی در همان زبانهٔ مرورگر ذخیره می‌شوند.</p></details>
      <details className={styles.about}><summary>راهنمای استفاده<span className={styles.desktopRowChevron}><ProgramChevron /></span></summary><p>از نوار اصلی می‌توانید به خانه، کوچینگ، آموزش، پیگیری و سوابق بروید.</p></details>
    </RecordGroup>

  </RecordPage>
    {confirm&&<RecordsDialog title={logoutTask.pending?'در حال خروج از حساب…':logoutFailed?'خروج از حساب انجام نشد':'از حساب خارج می‌شوید؟'} description={logoutFailed?'برای خروج دوباره تلاش کنید.':'برای ادامه، باید دوباره وارد شوید.'} pending={logoutTask.pending} primary={logoutFailed?'تلاش دوباره':'ماندن در حساب'} secondary={logoutFailed?'ماندن در حساب':'خروج از حساب'} onPrimary={()=>{if(logoutFailed)void logout();else setConfirm(false)}} onSecondary={()=>{if(logoutFailed)setConfirm(false);else void logout()}} onClose={logoutTask.pending?undefined:()=>setConfirm(false)}/>}
  </>
}

export function AccountEditPage({ onBack,onSaved }: { onBack: () => void;onSaved:()=>void }) {
  const formId = useId(),service=useNotificationService(),snapshot=useMemo(()=>service.account(),[service])
  const [dirty,setDirty]=useState(false),[failed,setFailed]=useState(false),guard=useRevisionGuard(dirty),last=useRef<AccountProfile>(snapshot.profile),task=useRecordTask(()=>setFailed(true))
  async function save(profile:AccountProfile){last.current=profile;setFailed(false);const ok=await task.run(JSON.stringify(profile),async request=>{await service.saveAccount(profile,request);request.signal.throwIfAborted()},snapshot.version);if(ok)guard.allow(onSaved)}
  return <><RecordPage view="account-edit" title="ویرایش اطلاعات حساب" subtitle="اطلاعات حساب خود را بررسی و ویرایش کنید." onBack={onBack}
    status={failed&&<div className={feedback.status}><RecordFeedback title="تغییرات ذخیره نشد" description="اطلاعات واردشده در فرم حفظ شده است." action="تلاش مجدد" mobileAction="تلاش دوباره" mobileDescription="اطلاعات واردشده در فرم باقی مانده‌اند." onAction={()=>void save(last.current)}/></div>}
    footer={<><PrimaryButton appearance="program" disabled={task.pending} type="submit" form={formId}>{task.pending?<PendingLabel>در حال ذخیره</PendingLabel>:'ذخیره تغییرات'}</PrimaryButton>
      <SecondaryButton disabled={task.pending} onClick={onBack}>انصراف</SecondaryButton></>}>
    <AccountEditor initialProfile={snapshot.profile} disabled={task.pending} formId={formId} onChange={profile=>{last.current=profile;setFailed(false);setDirty(Object.keys(profile).some(key=>profile[key as keyof AccountProfile]!==snapshot.profile[key as keyof AccountProfile]))}} onSave={profile=>void save(profile)}/>

  </RecordPage>
    {guard.leave&&<RecordsDialog title="تغییرات ذخیره نشده‌اند" description="بدون ذخیره از این صفحه خارج می‌شوید؟" primary="ادامهٔ ویرایش" secondary="خروج بدون ذخیره" onPrimary={guard.keep} onSecondary={guard.discard} onClose={guard.keep}/>}
  </>
}
