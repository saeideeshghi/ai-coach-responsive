import apple from '../../assets/account/apple.svg'
import google from '../../assets/account/google.svg'
import { useAuthService } from './AuthServiceContext'
import type { AuthProvider } from './authService'
import styles from './ProviderButtons.module.css'

type Props = {
  className: string
  pending: boolean
  action?: string
  onProvider: (provider: AuthProvider) => void
}

export function ProviderButtons({ className, pending, action = 'ورود', onProvider }: Props) {
  const { providers, providerStatus } = useAuthService().capabilities
  const unavailable = providerStatus === 'unavailable'
  return <>
    {unavailable && <p className={styles.message} role="status">این روش‌های ورود فعلاً در دسترس نیستند.</p>}
    <div className={className} data-unavailable={unavailable || undefined}>
      <button type="button" disabled={unavailable || pending || !providers.includes('google')} onClick={() => onProvider('google')}>
        <img src={google} alt="" width="22" height="22" />{action} با گوگل
      </button>
      <button type="button" disabled={unavailable || pending || !providers.includes('apple')} onClick={() => onProvider('apple')}>
        <img src={apple} alt="" width="20" height="22" />{action} با اپل
      </button>
    </div>
  </>
}
