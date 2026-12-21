import styles from './UnreadBadge.module.css'
export function UnreadBadge({count}:{count:number|undefined}){
 if(count===undefined||!Number.isFinite(count)||count<=0)return null
 return <span className={styles.badge} aria-hidden="true" data-unread-badge="">{count>99?'۹۹+':new Intl.NumberFormat('fa').format(Math.floor(count))}</span>
}
