import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { useWideLayout } from '../../app/useWideLayout'
import { ProgramChevron } from '../../components/ProgramChevron'
import type { DemoSystem } from '../../fixtures/program'
import { ProgramLettering } from './ProgramLettering'
import shell from './ProgramPackage.module.css'
import styles from './ProgramSystemPage.module.css'

const digits = new Intl.NumberFormat('fa', { minimumIntegerDigits: 2 })
const count = new Intl.NumberFormat('fa')

export function ProgramSystemPage({ system, onBack }: { system?: DemoSystem; onBack: () => void }) {
  const title = useRef<HTMLHeadingElement>(null)
  const wide = useWideLayout()
  const letteringPresentation = wide ? 'text' : 'artwork'
  useEffect(() => { title.current?.focus() }, [system])
  const columns = system && system.subsystems.length > 4 ? 2 : 1
  const split = system?.id === 'management' ? 4 : Math.ceil((system?.subsystems.length ?? 0) / columns)

  return (
    <section className={shell.screen + ' ' + styles.page} data-contents="true" data-system={system?.id} aria-labelledby="program-system-title">
      <button type="button" className={shell.back} aria-label="بازگشت" onClick={onBack}>
        <ProgramChevron direction="right" />
      </button>
      <header className={shell.header}>
        <h1 id="program-system-title" ref={title} tabIndex={-1}>زیرسیستم‌های بستهٔ جامع</h1>
        {system && <>
          <div className={styles.subtitle}><ProgramLettering system={system.id} variant="detail" label={system.subtitle} presentation={letteringPresentation} /></div>
          <h2 className={styles.mobileTitle}>{system.title}</h2>
          <p className={styles.mobileTitle}>{count.format(system.subsystems.length)} زیرسیستم</p>
        </>}
      </header>
      {system ? <section className={styles.board} data-columns={columns}>
        <header className={styles.boardHeading}><h2>{system.title}</h2><p>{count.format(system.subsystems.length)} زیرسیستم</p></header>
        <ol className={styles.list} aria-label="زیرسیستم‌ها" style={{ '--system-rows': columns === 1 ? system.subsystems.length : Math.ceil(system.subsystems.length / 2) } as CSSProperties}>
        {system.subsystems.map((item, index) => <li key={item.subtitle}
          data-column-end={index === split - 1 || index === system.subsystems.length - 1 || undefined}
          style={{ '--system-column': index < split ? 1 : 2, '--system-row': index < split ? index + 1 : index - split + 1 } as CSSProperties}>
          <span className={styles.index} aria-hidden="true"><span className={styles.mobileIndex}>{digits.format(index + 1)}</span><span className={styles.desktopIndex}>{count.format(index + 1)}</span></span>
          <span>{item.title}<small><ProgramLettering system={system.id} variant={index} label={item.subtitle} presentation={letteringPresentation} /></small></span>
        </li>)}
      </ol></section> : null}
      <footer className={shell.footer + ' ' + styles.footer}>
        {!system&&<div className={styles.missing} role="alert"><strong>این سیستم در بسته پیدا نشد.</strong><p>به فهرست زیرسیستم‌ها برگردید.</p></div>}
        {system && <div className={styles.price}><span>تعرفهٔ این سیستم</span><strong>— تومان</strong></div>}
        <button type="button" onClick={onBack}><ProgramChevron />بازگشت به جزئیات بسته</button>
      </footer>
    </section>
  )
}
