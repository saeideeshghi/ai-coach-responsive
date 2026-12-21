import { ProfileField } from './ProfileField'
import { useId,useState } from 'react'
import { RecordGroup } from './Records'
import styles from './AccountEditor.module.css'

export type AccountProfile = {
  name: string
  job: string
  email: string
  phone: string
}
const fields = [
  {
    name: 'name',
    label: 'نام و نام خانوادگی',
    type: 'text',
    autoComplete: 'name',
  },
  {
    name: 'job',
    label: 'عنوان شغلی',
    type: 'text',
    autoComplete: 'organization-title',
  },
  { name: 'email', label: 'آدرس ایمیل', type: 'email', autoComplete: 'email' },
  { name: 'phone', label: 'شماره همراه', type: 'tel', autoComplete: 'tel' },
] as const

export function AccountEditor({
  initialProfile,
  onSave,
  formId,
  disabled=false,
  onChange,
}: {
  disabled?:boolean
  onChange?:(profile:AccountProfile)=>void
  initialProfile: AccountProfile
  onSave: (profile: AccountProfile) => void
  formId: string
}) {
  const hint = useId()
  const [errors,setErrors]=useState<Partial<Record<keyof AccountProfile,string>>>({})
  const values=(form:HTMLFormElement)=>{const data=new FormData(form);const value=(name:keyof AccountProfile)=>String(data.get(name)??'').trim();return {name:value('name'),job:value('job'),email:value('email'),phone:value('phone')}}
  return (
    <form
      noValidate
      id={formId}
      onChange={event=>{setErrors({});onChange?.(values(event.currentTarget))}}
      className={styles.form}
      aria-describedby={hint}
      onSubmit={(event) => {
        event.preventDefault()
        if(disabled)return
        const profile=values(event.currentTarget),digits=profile.phone.replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[\s()-]/g,'')
        const next:Partial<Record<keyof AccountProfile,string>>={}
        if(!profile.name)next.name='نام و نام خانوادگی را وارد کنید.'
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email))next.email='آدرس ایمیل معتبر وارد کنید.'
        if(digits&&!/^(?:\+98|0098|0)?9\d{9}$/.test(digits))next.phone='شمارهٔ همراه معتبر وارد کنید.'
        if(Object.keys(next).length){setErrors(next);event.currentTarget.querySelector<HTMLInputElement>('[name="'+Object.keys(next)[0]+'"]')?.focus();return}
        onSave(profile)
      }}
    >
      <RecordGroup title="اطلاعات شخصی">
        <div className={styles.fields}>
          {fields.map(({ name, label, type, autoComplete }) => (
            <ProfileField
              key={name}
              disabled={disabled}
              error={errors[name]}
              maxLength={name==='email'?254:name==='phone'?32:160}
              name={name}
              label={label}
              type={type}
              autoComplete={autoComplete}
              defaultValue={initialProfile[name]}
              required={name === 'name' || name === 'email'}
              pattern={name === 'name' ? '.*\\S.*' : undefined}
            />
          ))}
        </div>
      </RecordGroup>
      <p id={hint}>
        تغییر ایمیل یا شماره همراه ممکن است نیازمند تأیید مجدد باشد.
      </p>
    </form>
  )
}
