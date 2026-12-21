import { demoCourses } from './learning'
import type { LearningService } from '../features/learning/learningService'
export const demoLearningService:LearningService={catalog:()=>demoCourses,async loadCatalog(signal){signal.throwIfAborted();return demoCourses}}
