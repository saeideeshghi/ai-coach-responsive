import { demoSystems } from './program'
import { demoCourses, demoLearning } from './learning'
import { demoActions, demoProgramActions } from './actions'
import { courseProgress } from '../features/learning/learning'

export type ProgramScenario = 'resume' | 'one-system' | 'complete'
export const programScenarioKey = 'raya-program-scenario'

export function programScenario(value: string | null | undefined): ProgramScenario | undefined {
  if (value === 'resume' || value === 'one-system' || value === 'complete') return value
}

const current = 'management'
const systemCourse: Record<string, string> = { management: 'business-management', leadership: 'leadership', marketing: 'marketing', finance: 'finance', fulfillment: 'operations', conversion: 'operations', generation: 'operations' }

export function programSystems(scenario?: ProgramScenario) {
  const progress = demoProgramProgress()
  return demoSystems.map(system => ({
    id: system.id,
    title: system.title,
    completed: scenario === 'complete' || (scenario === 'one-system' && system.id === current) ||
      (!scenario && progress.completedCourses.has(systemCourse[system.id]) &&
        (system.id !== current || progress.actionsComplete)),
  }))
}

/** The demo has one shared practical exercise and five sample course catalogs.
 * These requirements describe demo completion, not production coach approval for 45 subsystems.
 * Derive them from persisted records; never persist a second completion flag.
 */
export function demoProgramProgress() {
  const actionsComplete = demoProgramActions.every(action => demoActions.read(action.id).status === 'approved')
  const completedCourses = new Set(demoCourses.filter(course => courseProgress(course, demoLearning).status === 'completed').map(course => course.id))
  const remainingCourses = demoCourses.filter(course => !completedCourses.has(course.id))
  const trainingComplete = remainingCourses.length === 0
  const complete = actionsComplete && trainingComplete
  return { actionsComplete, trainingComplete, complete, remainingCourses, completedCourses }
}
