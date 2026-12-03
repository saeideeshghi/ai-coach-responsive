import geometry from '../../assets/program/catalog-lettering.json'
import styles from './ProgramLettering.module.css'

const sprites = import.meta.glob<string>('../../assets/program/lettering-*.svg', {
  eager: true,
  import: 'default',
  query: '?url',
})

export function ProgramLettering({ system, variant, label, presentation = 'artwork' }: {
  system: string
  variant: 'catalog' | 'detail' | number
  label: string
  presentation?: 'artwork' | 'text'
}) {
  if (presentation === 'text') return <span className={styles.script} lang="en" dir="ltr">{label}</span>
  const id = system + '-' + variant
  const size = (geometry as Partial<Record<string, number[]>>)[id]
  const sprite = sprites['../../assets/program/lettering-' + (variant === 'catalog' ? 'catalog' : system) + '.svg']
  if (!size || !sprite) return <span lang="en" dir="ltr">{label}</span>

  const [width, height] = size
  return (
    <svg role="img" aria-label={label} lang="en"
      width={width} height={height} viewBox={'0 0 ' + width + ' ' + height}>
      <use href={sprite + '#' + id} width={width} height={height} />
    </svg>
  )
}
