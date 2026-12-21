import { useId } from 'react'
import styles from './ProfileField.module.css'

type ProfileFieldProps = {
  disabled?:boolean
  error?:string
  maxLength?:number
  name: string
  label: string
  type?: 'text' | 'email' | 'tel'
  autoComplete?: string
  defaultValue?: string
  required?: boolean
  pattern?: string
  onValueChange?: (value: string) => void
}

export function ProfileField({
  name,
  disabled,
  error,
  maxLength,
  label,
  type = 'text',
  autoComplete,
  defaultValue,
  required,
  pattern,
  onValueChange,
}: ProfileFieldProps) {
  const id = useId()
  return (
    <label className={styles.field} htmlFor={id}>
      {label}
      <input
        disabled={disabled}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        style={error?{borderColor:'#ff641f'}:undefined}
        aria-describedby={error?id+'-error':undefined}
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        dir={type === 'text' ? 'auto' : 'ltr'}
        required={required}
        pattern={pattern}
        onChange={(event) => onValueChange?.(event.currentTarget.value)}
      />
      {error&&<small id={id+'-error'} role="alert">{error}</small>}
    </label>
  )
}
