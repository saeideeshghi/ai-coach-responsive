import type { Course } from './learning'
import hero from '../../assets/desktop/learning-hero.webp'
import management from '../../assets/desktop/learning-management.webp'
import leadership from '../../assets/desktop/learning-leadership.webp'
import marketing from '../../assets/desktop/learning-marketing.webp'
import finance from '../../assets/desktop/learning-finance.webp'

const artwork: Readonly<Record<string, string>> = {
  'business-management': management,
  leadership,
  marketing,
  finance,
}

/** Responsive artwork changes only the illustration, never course identity. */
export function CourseArtwork({ course, banner = false, className }: {
  course: Course
  banner?: boolean
  className?: string
}) {
  const desktop = banner && course.id === 'business-management' ? hero : artwork[course.id]
  return <picture style={{ display: 'contents' }}>
    {desktop && <source hidden media="(min-width: 600px)" srcSet={desktop} />}
    <img className={className} src={banner ? course.hero ?? course.image : course.image} alt=""
      loading={banner ? 'eager' : 'lazy'} fetchPriority={banner ? 'high' : 'auto'} />
  </picture>
}
