import { createContext,useContext } from 'react'
import type { LearningService } from './learningService'
export const LearningServiceContext=createContext<LearningService|null>(null)
export function useLearningService(){const service=useContext(LearningServiceContext);if(!service)throw new Error('Learning service missing');return service}
