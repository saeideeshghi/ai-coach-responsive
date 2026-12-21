import { createContext } from 'react'
import { questions } from './profileDraft'

export const ProfileQuestionsContext = createContext<{ items: typeof questions; initialMessage?: string }>({ items: questions })
