import { createContext, useContext } from 'react'
import type { CoachService } from './coachSession'
export const CoachServiceContext = createContext<CoachService | null>(null)
export function useCoachService() {
 const service = useContext(CoachServiceContext)
 if (!service) throw new Error('CoachService is missing')
 return service
}
