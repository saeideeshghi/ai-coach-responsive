import { useEffect, useRef, useState } from 'react'
import type { ActionRequest } from './action'
export function useActionTask(onError: (error: unknown, operation: string) => void) {
  const request = useRef<AbortController | null>(null)
  const ids = useRef(new Map<string, string>())
  const [pending, setPending] = useState<string>()
  useEffect(() => () => request.current?.abort(), [])
  async function run(operation: string, task: (request: ActionRequest) => Promise<void> | void, version?: string, inputKey='') {
    if (request.current) return false
    const controller = new AbortController()
    request.current = controller
    const key=operation+':'+(version??'')+':'+inputKey
    let operationId = ids.current.get(key)
    if (!operationId) { operationId = crypto.randomUUID(); ids.current.set(key, operationId) }
    setPending(operation)
    try {
      await task({ signal: controller.signal, operationId, version })
      if (controller.signal.aborted) return false
      ids.current.delete(key)
      return true
    } catch (error) {
      if (!controller.signal.aborted) onError(error, operation)
      return false
    } finally {
      if (!controller.signal.aborted) setPending(undefined)
      if (request.current === controller) request.current = null
    }
  }
  return { run, pending }
}
