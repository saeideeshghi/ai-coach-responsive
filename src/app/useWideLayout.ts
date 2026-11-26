import { useSyncExternalStore } from 'react'

const query = '(min-width: 600px)'
function subscribe(onChange: () => void) {
  const media = window.matchMedia(query)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

/** Use only when interaction semantics change; use CSS for visual layout. */
export function useWideLayout() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false)
}
