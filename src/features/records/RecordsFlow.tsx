import { useMemo,useState } from 'react'
import type { ReactNode } from 'react'
import { actionAddress, courseAddress, navigationOrigin, orderAddress, pathOf, paths } from '../../app/navigation'
import { calendarAddress, noteAddress, recordPaths, sessionAddress } from '../../app/recordsRoute'
import type { RecordsRoute } from '../../app/recordsRoute'
import { programSystems } from '../../fixtures/programProgress'
import type { ProgramScenario } from '../../fixtures/programProgress'
import { AccountEditPage, AccountPage, NotificationsPage } from './AccountPages'
import { CalendarPage, HistoryPage, SessionDetailsPage } from './HistoryPages'
import { NoteEditPage, NotesPage } from './NotesPages'
import { ReportPage } from './ReportPage'

export function RecordsFlow({ route, scenario, nav, summary, go, backTo }: {
  route: RecordsRoute
  scenario?: ProgramScenario
  nav: ReactNode
  summary: string
  go: (path: string, method?: 'push' | 'replace') => void
  backTo: (path: string) => void
}) {
  const [savedNote,setSavedNote]=useState(false)
  const [accountSaved,setAccountSaved]=useState(false)
  const reportSystems=useMemo(()=>programSystems(scenario),[scenario])
  const destination = navigationOrigin()
  const originPath = pathOf(destination)
  const workspaceParent = originPath === paths.home || originPath === paths.courses || originPath === paths.followup
    || originPath === paths.progress || originPath === paths.package || originPath === paths.packageContents
    || originPath === recordPaths.history || originPath === recordPaths.calendar
  switch (route.view) {
    case 'history':
      return <HistoryPage onSummary={() => go(summary)} nav={nav} onLesson={(courseId, lessonId) => go(courseAddress(courseId, lessonId))} onBack={() => backTo(destination && originPath !== recordPaths.history ? destination : paths.home)}
        onCalendar={() => go(recordPaths.calendar)} />
    case 'calendar':
      return <CalendarPage month={route.month} day={route.day}
        onBack={() => backTo(destination && workspaceParent && originPath !== recordPaths.calendar ? destination : recordPaths.history)}
        onSelect={(month, day) => go(calendarAddress(month, day), 'replace')} onOpen={id => go(sessionAddress(id))} />
    case 'session':
      return <SessionDetailsPage key={route.id} id={route.id}
        onBack={() => backTo(destination && (originPath === recordPaths.calendar || originPath === recordPaths.notifications) ? destination : recordPaths.calendar)} />
    case 'notes':
      return <NotesPage saved={savedNote} onClearSaved={()=>setSavedNote(false)} onBack={() => backTo(destination && (originPath === recordPaths.history || originPath === paths.home) ? destination : paths.home)}
        onAdd={() => {setSavedNote(false);go(recordPaths.newNote)}} onOpen={id => {setSavedNote(false);go(noteAddress(id))}} />
    case 'note':
      return <NoteEditPage key={route.id} id={route.id} onSaved={()=>{setSavedNote(true);backTo(recordPaths.notes)}} onBack={() => backTo(recordPaths.notes)} />
    case 'notifications': {
      return <NotificationsPage onBack={() => backTo(destination && (workspaceParent || originPath === recordPaths.account) ? destination : paths.home)}
        onSettings={() => go(recordPaths.account)} onOpen={target => {const targets={summary,action:target.id?actionAddress(target.id,target.view):recordPaths.notifications,session:target.id?sessionAddress(target.id):recordPaths.notifications,course:paths.courses,progress:paths.followup,payment:target.id?orderAddress(target.id):recordPaths.notifications,report:recordPaths.report,account:recordPaths.account,home:paths.home,systems:paths.progress};const destination=targets[target.kind];if(destination)go(destination)}} />
    }
    case 'account':
      return <AccountPage saved={accountSaved} onBack={() => backTo(destination && (workspaceParent || originPath === recordPaths.notifications) ? destination : paths.home)}
        onEdit={() => {setAccountSaved(false);go(recordPaths.editAccount)}} onPassword={() => go(paths.recovery)} onLogout={() => go(paths.signin, 'replace')} />
    case 'editAccount':
      return <AccountEditPage onSaved={()=>{setAccountSaved(true);backTo(recordPaths.account)}} onBack={() => backTo(recordPaths.account)} />
    case 'report':
    case 'reportDetails':
      return <ReportPage systems={reportSystems} showDetails={route.view === 'reportDetails'}
        onDetails={() => go(recordPaths.reportDetails)} onProgress={() => go(paths.followup)}
        onBack={() => backTo(route.view === 'reportDetails' ? recordPaths.report
          : destination && (originPath === paths.followup || originPath === paths.progress || originPath === paths.home) ? destination : paths.home)} />
  }
}
