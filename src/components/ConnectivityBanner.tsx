import { useEffect, useState } from 'react'
import styles from './ConnectivityBanner.module.css'
export function ConnectivityBanner({ content = false }: { content?: boolean }) {
 const [online,setOnline]=useState(()=>navigator.onLine)
 useEffect(()=>{const update=()=>setOnline(navigator.onLine);window.addEventListener('online',update);window.addEventListener('offline',update);return()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update)}},[])
 return online ? null : <OfflineMessage content={content}/>
}

export function OfflineMessage({content = false}:{content?:boolean}) {
 return <aside className={styles.banner} role="alert"><strong>اتصال اینترنت برقرار نیست</strong><p>{content?'برای دریافت محتوای برنامه دوباره متصل شوید.':'اتصال را بررسی کنید و دوباره تلاش کنید.'}</p></aside>
}
