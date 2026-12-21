import { useCallback, useEffect, useRef, useState } from 'react'
import type { AuthResult } from './authService'

export function useAuthTask() {
  const [pending, setPending] = useState(false)
  const running = useRef<AbortController | null>(null)
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false; running.current?.abort(); running.current = null }
  }, [])
  const run = useCallback(async <T,>(operation: (signal: AbortSignal) => Promise<AuthResult<T>>): Promise<AuthResult<T> | undefined> => {
    if (running.current) return
    const controller = new AbortController()
    running.current = controller
    setPending(true)
    try {
      const result = await operation(controller.signal)
      return !controller.signal.aborted && mounted.current ? result : undefined
    } catch {
      if (!controller.signal.aborted && mounted.current) return { ok: false, error: { code: 'unavailable' } }
    } finally {
      if (running.current === controller) {
        running.current = null
        if (mounted.current) setPending(false)
      }
    }
  }, [])
  return { pending, run }
}
