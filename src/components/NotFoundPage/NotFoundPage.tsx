import { useEffect, useRef } from 'react'
import brand from '../../assets/desktop/brand-mark.webp'
import { ProgramChevron } from '../ProgramChevron'
import styles from './NotFoundPage.module.css'
export function NotFoundPage({onHome,onSignin}:{onHome:()=>void;onSignin:()=>void}) {
 const heading=useRef<HTMLHeadingElement>(null)
 useEffect(()=>heading.current?.focus({preventScroll:true}),[])
 return <section className={styles.page}>
  <div className={styles.brand}><img src={brand} width="78" height="78" alt=""/><p lang="en" dir="ltr">AI Business<br/>Coaching</p></div>
  <strong className={styles.code} aria-hidden="true">۴۰۴</strong>
  <h1 ref={heading} tabIndex={-1}>این صفحه پیدا نشد<span className={styles.mobile}>!</span></h1>
  <p className={styles.description}>از خانه می‌توانید بخش‌های دیگر را باز کنید.</p>
  <button className={styles.mobile} onClick={onHome}>بازگشت به خانه<ProgramChevron/></button>
  <button className={styles.desktop} onClick={onSignin}>بازگشت به ورود</button>
 </section>
}
