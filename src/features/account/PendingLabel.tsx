import styles from './PendingLabel.module.css'

/** Fixed-width dots keep the button label still while a request is pending. */
export function PendingLabel({ children }: { children: string }) {
 return <span className={styles.label}>{children}<span className={styles.dots} aria-hidden="true"><i>.</i><i>.</i><i>.</i></span><span className={styles.accessible}>…</span></span>
}
