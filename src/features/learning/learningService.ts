import type { Course } from './learning'
export type LessonMedia=NonNullable<Course['sample']>
export type LearningErrorCode='catalog'|'section'|'not-found'|'unavailable'
export class LearningError extends Error{
 readonly code:LearningErrorCode
 constructor(code:LearningErrorCode){super(code);this.code=code;this.name='LearningError'}
}
export interface LearningMediaAdapter{
 play?(media:HTMLVideoElement,signal:AbortSignal):Promise<void>
 fullscreen?(surface:HTMLElement,signal:AbortSignal):Promise<void>
}
/** Cached catalog is optional. The adapter owns authenticated fetching, validated
 * media URLs and timeouts; an unloaded response never grants lesson access. */
export interface LearningService{
 catalog?():readonly Course[]
 loadCatalog(signal:AbortSignal):Promise<readonly Course[]>
 loadLesson?(courseId:string,lessonId:string,signal:AbortSignal):Promise<LessonMedia|undefined>
 media?:LearningMediaAdapter
}
