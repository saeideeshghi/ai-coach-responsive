import { createContext, useContext } from 'react'
import type { AuthService } from './authService'
export const AuthServiceContext = createContext<AuthService | null>(null)
export function useAuthService() {
  const service = useContext(AuthServiceContext)
  if (!service) throw new Error('AuthService provider is required')
  return service
}
