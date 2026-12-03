import icons from '../../assets/desktop/account-icons.svg?no-inline'
import styles from './RecordPages.module.css'

type AccountIconName = 'user' | 'settings' | 'shield' | 'info' | 'edit'
  | 'alerts' | 'reminders' | 'reports' | 'lock' | 'security'

export function AccountIcon({ name }: { name: AccountIconName }) {
  return <svg className={styles.desktopAccountIcon} aria-hidden="true" data-icon={name} width="24" height="24">
    <use href={icons + '#' + name} width="100%" height="100%" />
  </svg>
}
