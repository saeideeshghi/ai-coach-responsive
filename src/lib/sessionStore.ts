/** Session-only demo persistence. A denied/quota-limited store falls back to
 * document memory; that fallback deliberately does not survive a reload.
 */
const memory = new Map<string, string>()
const memoryOnly = new Set<string>()

export const sessionStore = {
  getItem(key: string): string | null {
    if (memoryOnly.has(key)) return memory.get(key) ?? null
    try {
      const value = window.sessionStorage.getItem(key)
      if (value === null) memory.delete(key)
      else memory.set(key, value)
      return value
    } catch {
      return memory.get(key) ?? null
    }
  },
  setItem(key: string, value: string): boolean {
    memory.set(key, value)
    try {
      window.sessionStorage.setItem(key, value)
      memoryOnly.delete(key)
      return true
    } catch {
      memoryOnly.add(key)
      return false
    }
  },
  removeItem(key: string): void {
    memory.delete(key)
    try {
      window.sessionStorage.removeItem(key)
      memoryOnly.delete(key)
    } catch {
      memoryOnly.add(key)
    }
  },
}

export function isStoredTimestamp(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value <= 8_640_000_000_000_000
}
