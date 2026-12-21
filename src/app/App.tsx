import { NotificationServiceContext } from '../features/records/notificationService'
import type { NotificationService } from '../features/records/notificationService'
import { demoNotificationService } from '../fixtures/notificationService'
import { HistoryServiceContext } from '../features/records/historyService'
import type { HistoryService } from '../features/records/historyService'
import { demoHistoryService } from '../fixtures/historyService'
import { LearningServiceContext } from '../features/learning/LearningServiceContext'
import type { LearningService } from '../features/learning/learningService'
import { demoLearningService } from '../fixtures/learningService'
import { LearningRoute } from '../features/learning/LearningRoute'
import type { HomeService } from '../features/program/homeService'
import { useHomeState } from '../features/program/useHomeState'
import { HomeNotice, HomeFeedbackNotice } from '../features/program/HomeNotice'
import { UpdateNotice } from '../components/UpdateNotice'
import type { UpdateService } from '../components/UpdateNotice'
import { CheckoutServiceContext, useCheckoutService } from '../features/program/CheckoutServiceContext'
import type { CheckoutService } from '../features/program/checkout'
import { CheckoutReview } from '../features/program/CheckoutReview'
import { sessionStore } from '../lib/sessionStore'
import { flushSync } from 'react-dom'
import { lazy, Suspense, useEffect, useReducer, useRef, useState } from 'react'
import { NotFoundPage } from '../components/NotFoundPage/NotFoundPage'
import { OpeningSplash } from '../components/OpeningSplash/OpeningSplash'
import { AccountAccess } from '../features/account/AccountAccess'
import { AccountCreatedSheet } from '../features/account/AccountCreatedSheet'
import { SignupPage } from '../features/account/SignupPage'
import { OnboardingPage } from '../features/onboarding/OnboardingPage'
import { OrderPage } from '../features/program/OrderPage'
import { ProgramSystemPage } from '../features/program/ProgramSystemPage'
import { ProgramNavigation } from '../components/ProgramNavigation/ProgramNavigation'
import { demoLearning } from '../fixtures/learning'
import { RecordsFlow } from '../features/records/RecordsFlow'
import { recordPaths } from './recordsRoute'
import { ProgramProgressPage } from '../features/actions/ProgramProgressPage'
import { programScenario, programScenarioKey, demoProgramProgress } from '../fixtures/programProgress'
import { ActionFlow } from '../features/actions/ActionFlow'
import type { ActionService, ActionView } from '../features/actions/action'
import { actionProgress } from '../features/actions/action'
import { demoActions, demoActionTitles, demoNextAction, demoProgramActions } from '../fixtures/actions'
import { demoCheckout } from '../fixtures/checkout'
import { ConnectivityBanner } from '../components/ConnectivityBanner'
import { demoSystems } from '../fixtures/program'
import { ProgramHome } from '../features/program/ProgramHome'
import { ProgramPackage } from '../features/program/ProgramPackage'
import { demoSessionId, isDemoSessionComplete } from '../fixtures/demoSessionStorage'
import { ProfilePage } from '../features/profile/ProfilePage'
import { ProfileServiceContext } from '../features/profile/profileService'
import type { ProfileService } from '../features/profile/profileService'
import { demoProfileService } from '../fixtures/profileService'
import { demoCoachService } from '../fixtures/coach'
import { CoachServiceContext } from '../features/coach/CoachServiceContext'
import type { CoachService } from '../features/coach/coachSession'
import { WelcomePage } from '../features/welcome/WelcomePage'
import { demoAuthService } from '../fixtures/authService'
import { AuthServiceContext } from '../features/account/AuthServiceContext'
import type { AuthService } from '../features/account/authService'
import { PhonePreview } from './PhonePreview/PhonePreview'
import { actionAddress, appPathname, coachAddress, courseAddress, industryAddress, navigationOrigin, onboardingAddress, orderAddress, pathOf, paths, profileAddress, systemAddress, useAppNavigation } from './navigation'
import styles from './App.module.css'
import { WorkspaceShell } from './WorkspaceShell'
import { useMobileViewport } from './useMobileViewport'

const DemoCoachRoute = lazy(() => import('../features/coach/DemoCoachRoute'))

export function App({ authService = demoAuthService, profileService = demoProfileService, coachService = demoCoachService, checkoutService = demoCheckout, updateService, homeService, learningService = demoLearningService, actionService = demoActions, historyService = demoHistoryService, notificationService = demoNotificationService }: { authService?: AuthService; profileService?: ProfileService; coachService?: CoachService; checkoutService?: CheckoutService; updateService?:UpdateService; homeService?:HomeService; learningService?:LearningService; actionService?:ActionService; historyService?:HistoryService; notificationService?:NotificationService }) {
  return <AuthServiceContext.Provider value={authService}><ProfileServiceContext.Provider value={profileService}><CoachServiceContext.Provider value={coachService}><CheckoutServiceContext.Provider value={checkoutService}><LearningServiceContext.Provider value={learningService}><HistoryServiceContext.Provider value={historyService}><NotificationServiceContext.Provider value={notificationService}><AppContent updateService={updateService} homeService={homeService} actionService={actionService}/></NotificationServiceContext.Provider></HistoryServiceContext.Provider></LearningServiceContext.Provider></CheckoutServiceContext.Provider></CoachServiceContext.Provider></ProfileServiceContext.Provider></AuthServiceContext.Provider>
}

function AppContent({updateService,homeService,actionService: actions}:{updateService?:UpdateService;homeService?:HomeService;actionService:ActionService}) {
  const checkout=useCheckoutService()
  const [verificationEmail, setVerificationEmail] = useState('')
  const appRef = useMobileViewport()
  const { route, navigate, backTo } = useAppNavigation()
  const home=useHomeState(homeService,route.page==='home')
  const homeNotice=home.dismissed?undefined:home.snapshot.sessionExpired?'expired':home.snapshot.preparation==='slow'?'slow':home.snapshot.preparation==='not-ready'?'not-ready':undefined
  const routeFade = useRef<ViewTransition | null>(null)
  const [, refreshProgram] = useReducer((revision: number) => revision + 1, 0)
  const program = checkout.program()
  const currentOrder=checkout.currentOrder?.()
  const unresolvedPayment = currentOrder?.status==='unknown'?currentOrder:undefined
  const preparationMotion = route.page === 'home' && route.preparationMotion && program.readyAt !== undefined
  const demo = route.page === 'home' ? new URLSearchParams(window.location.search).get('demo') : null
  const requestedScenario = programScenario(demo)
  const programProgress = demoProgramProgress()
  const scenario = demo === 'reset' ? undefined : requestedScenario ?? (programProgress.complete ? 'complete' : programScenario(sessionStore.getItem(programScenarioKey)))
  const active = program.status === 'active' || Boolean(scenario)
  const canWatch = program.status !== 'unpaid' || Boolean(scenario)

  useEffect(() => {
    if (demo === 'reset') sessionStore.removeItem(programScenarioKey)
    else if (requestedScenario) sessionStore.setItem(programScenarioKey, requestedScenario)
  }, [demo, requestedScenario])
  const trackingAction = demoProgramActions.find(item => actions.read(item.id).status !== 'approved') ?? demoProgramActions[demoProgramActions.length - 1]
  const trackingReview = actions.read(trackingAction.id)
  const actionsComplete = programProgress.actionsComplete
  const selectedAction = route.page === 'action'
    ? demoProgramActions.find(item => item.id === route.actionId && item.position <= trackingAction.position)
    : undefined
  const action = selectedAction ?? trackingAction
  const review = actions.read(action.id)
  const completed = canWatch || isDemoSessionComplete()

  useEffect(() => {
    if (preparationMotion || program.status !== 'preparing' || program.readyAt === undefined) return
    const timer = window.setTimeout(refreshProgram, Math.max(0, program.readyAt - Date.now()))
    return () => window.clearTimeout(timer)
  }, [route.page, preparationMotion, program.status, program.readyAt])
  const summaryAddress = coachAddress(demoSessionId, 'summary')
  const confirming = route.page === 'account-created'
  const variant = route.page === 'access' ? (route.view === 'signin' ? 'account' : 'recovery')
    : route.page === 'not-found' ? 'account' : route.page === 'signup' || route.page === 'account-created' ? 'account'
    : route.page === 'order' || route.page === 'system' || route.page === 'checkout' ? 'package'
    : route.page === 'coach' && route.view !== 'room' ? 'summary'
    : route.page === 'courses' ? 'home'
    : route.page === 'records' ? (route.view === 'history' ? 'home' : 'package')
    : route.page === 'progress' ? 'followup'
    : route.page === 'action' ? (active && selectedAction && (route.view === 'chat' || route.view === 'detail' || route.view === 'feedback') ? 'package' : 'followup')
    : route.page

  function fadeScreen(change: () => void) {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      change()
      return
    }

    routeFade.current?.skipTransition()
    const root = document.documentElement
    root.classList.add('raya-route-fade')
    const transition = document.startViewTransition(() => flushSync(change))
    routeFade.current = transition
    const clear = () => {
      if (routeFade.current !== transition) return
      routeFade.current = null
      root.classList.remove('raya-route-fade')
    }
    void transition.finished.then(clear, clear)
  }

  function openLearning() {
    if (appPathname() !== paths.courses) fadeScreen(() => navigate(paths.courses))
  }

  function returnFromLearning() {
    const previous = navigationOrigin()
    if (route.page === 'courses' && route.courseId) {
      if (route.lessonId && previous && pathOf(previous) === recordPaths.history) {
        backTo(previous)
        return
      }
      const detail = courseAddress(route.courseId)
      backTo(route.lessonId && previous === detail ? previous : paths.courses)
      return
    }
    const origin = pathOf(previous)
    const availableOrigin = previous && origin &&
      (origin === paths.home || origin === paths.followup || origin === paths.progress ||
        origin === recordPaths.history || origin === recordPaths.notifications ||
        origin.startsWith('/coach/session/') || origin.startsWith('/actions/'))
    backTo(availableOrigin ? previous : paths.home)
  }

  const openHistory = () => navigate(recordPaths.history)
  const openCoaching = () => {
    if (unresolvedPayment) navigate(orderAddress(unresolvedPayment.id))
    else if (canWatch) returnFromOrder(true)
    else navigate(completed ? summaryAddress : paths.startSession)
  }
  const navHandlers = {
    onHome: () => backTo(paths.home),
    onCoaching: openCoaching,
    onFollowup: () => navigate(paths.followup),
    onLearning: openLearning,
    onHistory: openHistory,
  }
  const learningNav = <ProgramNavigation current="learning" {...navHandlers} />
  const progressPage = route.page === 'progress' || (route.page === 'followup' && (scenario === 'complete' || scenario === 'one-system' || actionsComplete))


  function openAction(id: string, view: ActionView) {
    const fromSubmitted = route.page === 'action' && route.view === 'submitted'
    if (view === 'review' && !fromSubmitted && !actions.checkReview) actions.check(id)
    const go = () => navigate(actionAddress(id, view), fromSubmitted ? 'replace' : 'push')
    if (view === 'chat') fadeScreen(go)
    else go()
  }

  function returnToTracking() {
    if (route.page === 'followup') window.scrollTo(0, 0)
    else backTo(paths.followup)
  }

  function returnFromAction() {
    const previous = navigationOrigin()
    const origin = pathOf(previous)
    const detail = actionAddress(action.id)
    const review = actionAddress(action.id, 'review')
    const parent = route.page === 'action' && route.view === 'feedback' ? review : detail
    const fromActionParent = origin === parent ||
      (route.page === 'action' && route.view === 'chat' && origin === review)
    backTo(previous && (fromActionParent || origin === paths.home || origin === recordPaths.notifications)
      ? previous : paths.followup)
  }

  function openingProfileBack() {
    const origin = navigationOrigin()
    backTo(origin === paths.signin || origin === paths.accountCreated ? origin : paths.welcome)
  }

  function returnFromOrder(withPreparation?: boolean) {
    const readyAt = withPreparation ? checkout.beginPreparation() : undefined
    const target = readyAt !== undefined && readyAt > Date.now() ? paths.home + '?preparing=1' : paths.home
    const go = () => {
      navigate(target, 'replace')
      window.scrollTo(0, 0)
    }

    if (target === paths.home) go()
    else fadeScreen(go)
  }

  const standaloneActionChat = route.page === 'action' && route.view === 'chat' && active && Boolean(selectedAction)
  const workspace = !standaloneActionChat && ['home', 'package', 'system', 'checkout', 'order', 'courses', 'action', 'followup', 'progress', 'records'].includes(route.page)
  const workspaceSection = route.page === 'courses' ? 'learning'
    : ['action', 'followup', 'progress'].includes(route.page) ? 'followup'
      : route.page === 'records'
        ? route.view === 'account' || route.view === 'editAccount' ? 'account'
          : route.view === 'report' || route.view === 'reportDetails' ? 'followup'
            : route.view === 'calendar' ? 'calendar' : route.view === 'notifications' ? 'home' : 'history'
        : 'home'
  const workspaceLayout = route.page === 'order' && route.view === 'receipt' ? 'receipt' : route.page
  const workspaceImmersive = route.page === 'courses' && Boolean(route.lessonId)
  const workspaceOverlayHeader = ['home', 'package', 'action', 'followup', 'progress'].includes(route.page)
    || (route.page === 'courses' && !route.lessonId)
    || (route.page === 'records' && ['history', 'calendar'].includes(route.view))

  return (
    <main className={styles.app} ref={appRef}>
      <div className={styles.stage}>
        <WorkspaceShell active={workspace} layout={workspaceLayout} immersive={workspaceImmersive}
          overlayHeader={workspaceOverlayHeader} current={workspaceSection} unreadCount={route.page==='home'?home.snapshot.unreadCount:undefined}
          go={navigate} onCoaching={openCoaching}>
        <PhonePreview variant={variant}>
          {route.page === 'not-found' && <NotFoundPage onHome={() => navigate(paths.home)} onSignin={() => navigate(paths.signin)} />}
          {route.page === 'opening' && (
            <OpeningSplash onComplete={() => navigate(paths.onboarding, 'replace')} />
          )}
          {route.page === 'onboarding' && (
            <OnboardingPage step={route.step}
              onSelect={(step) => navigate(onboardingAddress(step))}
              onFinish={() => navigate(paths.welcome)} />
          )}
          {route.page === 'welcome' && (
            <WelcomePage onSignup={() => navigate(paths.signup)} onSignin={() => navigate(paths.signin)} />
          )}
          {(route.page === 'signup' || confirming) && (
            <SignupPage covered={confirming}
              onBack={() => backTo(paths.welcome)}
              onSignin={() => navigate(paths.signin)}
              onProviderVerified={() => navigate(paths.profile)}
              onVerificationRequired={email => { setVerificationEmail(email); navigate(paths.verifyEmail) }}
              onVerified={() => navigate(paths.accountCreated)} />
          )}
          {confirming && (
            <AccountCreatedSheet
              onClose={() => backTo(paths.signup)}
              onContinue={() => navigate(paths.profile)} />
          )}
          {route.page === 'access' && (
            <AccountAccess verificationEmail={verificationEmail} view={route.view} token={route.token}
              onVerificationRequired={email => { setVerificationEmail(email); navigate(paths.verifyEmail) }}
              onNavigate={(target, token) => {
                if((target==='signup'||target==='welcome'))sessionStore.removeItem('raya-return-home-after-signin')
                if(route.view==='signin'&&target==='profile'&&sessionStore.getItem('raya-return-home-after-signin')==='1'){sessionStore.removeItem('raya-return-home-after-signin');home.clear();navigate(paths.home,'replace');return}
                if (target === 'recovery' && route.view === 'sent') {
                  backTo(paths.recovery)
                  return
                }
                const address = paths[target] + (token ? '?token=' + encodeURIComponent(token) : '')
                if (route.view === 'recovery' && target === 'signin' && navigationOrigin() === recordPaths.account) {
                  backTo(recordPaths.account)
                } else {
                  navigate(address, route.view === 'reset' || target === 'changed' ? 'replace' : 'push')
                }
              }} />
          )}
          {route.page === 'coach' && (
            <Suspense fallback={<p className={styles.coachLoading} role="status">در حال آماده‌سازی اتاق کوچ…</p>}>
              <DemoCoachRoute
                sessionId={route.sessionId}
                view={route.view}
                onView={(view) => {
                  const address = coachAddress(route.sessionId, view)
                  if (view === 'summary' && route.view !== 'room') backTo(address)
                  else navigate(address, view === 'correction' ? 'push' : 'replace')
                }}
                onHome={() => backTo(paths.home)}
                onExit={() => backTo(paths.home)}
                onPackage={() => navigate(paths.package)}
                onFollowup={() => navigate(paths.followup)} onLearning={openLearning} onHistory={openHistory}
              />
            </Suspense>
          )}
          {route.page === 'home' && (
            <ProgramHome homeService={homeService} onPreparationFailed={()=>{navigate(paths.home,'replace');home.preparationFailed()}} paymentConfirmed={program.status==='preparing'&&home.snapshot.preparation==='confirmed'} unavailable={home.snapshot.unavailable&&!home.dismissed} unreadCount={home.snapshot.unreadCount} blocked={Boolean(homeNotice)}
              onReceipt={()=>{if(currentOrder?.status==='paid')navigate(orderAddress(currentOrder.id,'receipt'))}}
              onUnavailableHome={()=>{home.dismiss();navigate(paths.home,'replace')}}
              completed={completed} preparing={program.status === 'preparing'} paymentUnresolved={Boolean(unresolvedPayment)}
              active={active || preparationMotion} starting={route.starting && !completed}
              actionStatus={trackingReview.status} nextAction={trackingAction === demoNextAction} scenario={scenario}
              progress={actionProgress(trackingAction, trackingReview.status, demoActionTitles.length)}
              onOpenRecords={page => navigate(recordPaths[page])}
              onChat={() => active && scenario !== 'complete' ? openAction(trackingAction.id, 'chat') : openCoaching()}
              onOpenAction={() => actionsComplete || scenario === 'one-system' ? navigate(paths.progress) : openAction(trackingAction.id, trackingReview.status === 'current' ? 'detail' : 'review')}
              onFollowup={() => navigate(paths.followup)} onLearning={openLearning} onHistory={openHistory}
              preparationReadyAt={preparationMotion ? program.readyAt : undefined}
              onPreparationEnd={() => navigate(paths.home, 'replace')}
              onOpenCoach={openCoaching}
              onStart={() => navigate(coachAddress(demoSessionId), 'replace')}
              onClose={() => backTo(paths.home)} />
          )}
          {route.page === 'records' && <RecordsFlow route={route} scenario={scenario} summary={summaryAddress}
            nav={<ProgramNavigation current="history" {...navHandlers} />} go={navigate} backTo={backTo} />}
          {progressPage && <ProgramProgressPage onLearning={openLearning} remainingCourses={programProgress.remainingCourses.length} actionsComplete={actionsComplete} scenario={scenario} overview={route.page === 'progress'}
            nav={<ProgramNavigation current="followup" {...navHandlers} />}
            onTracking={() => actionsComplete || scenario === 'one-system' ? backTo(paths.home) : backTo(paths.followup)}
            onReport={() => navigate(recordPaths.report)} />}
          {((route.page === 'followup' && !progressPage) || route.page === 'action') && (
            <ActionFlow unavailable={route.page==='action'&&!selectedAction} action={action} trackingAction={trackingAction} trackingStatus={trackingReview.status}
              review={review} nextAction={demoProgramActions.find(item => item.position === action.position + 1)}
              titles={demoActionTitles} service={actions} onReviewChange={refreshProgram} active={active} isNextActionPreview={action === demoNextAction}
              view={route.page === 'action' ? route.view : 'tracking'}
              onHome={() => backTo(paths.home)}
              onCoaching={openCoaching}
              onTracking={returnToTracking} onLearning={openLearning} onHistory={openHistory}
              onSystems={() => navigate(paths.progress)} onBack={returnFromAction} onOpen={openAction}
              onSubmit={() => {
                navigate(actionAddress(action.id, 'submitted'), 'replace')
              }} />
          )}
          {route.page==='courses'&&<LearningRoute courseId={route.courseId} lessonId={route.lessonId} progress={demoLearning} canWatch={canWatch} nav={learningNav} onBack={returnFromLearning}
            onCourse={id=>navigate(courseAddress(id))} onLesson={(id,item)=>{if(route.lessonId)navigate(courseAddress(id,item),'replace');else fadeScreen(()=>navigate(courseAddress(id,item)))}} onOffer={()=>navigate(paths.package)}/>}
          {route.page === 'package' && (
            <ProgramPackage contents={route.contents} onContents={() => navigate(paths.packageContents)}
              onSystem={(id) => navigate(systemAddress(id))}
              onCheckout={() => navigate(paths.checkout + window.location.search)}
              onBack={() => {
                const previous = navigationOrigin()
                const origin = pathOf(previous)
                backTo(route.contents ? previous && origin === paths.package ? previous : paths.package :
                  previous && (origin === coachAddress(demoSessionId, 'saved') ||
                    origin?.startsWith(paths.courses + '/')) ? previous : summaryAddress)
              }} />
          )}
          {route.page === 'checkout' && (
            <CheckoutReview onBack={() => backTo(paths.package + window.location.search)} onHome={() => returnFromOrder()}
              outcome={new URLSearchParams(window.location.search).get('demo')==='unknown'?'unknown':new URLSearchParams(window.location.search).get('demo')==='incomplete'?'incomplete':'paid'}
              onOrder={(order,receipt) => navigate(orderAddress(order.id,receipt?'receipt':'status'))} />
          )}
          {route.page === 'system' && (
            <ProgramSystemPage system={demoSystems.find(system => system.id === route.systemId)}
              onBack={() => {
                const previous = navigationOrigin()
                backTo(previous && pathOf(previous) === paths.packageContents ? previous : paths.packageContents)
              }} />
          )}
          {route.page === 'order' && (
            <OrderPage key={route.orderId} orderId={route.orderId} view={route.view} service={checkout}
              onView={(view) => {
                const address = orderAddress(route.orderId, view)
                if (view === 'status') backTo(address)
                else navigate(address, view === 'preparing' ? 'replace' : 'push')
              }}
              onHome={returnFromOrder}
              onReview={() => {
                const previous = navigationOrigin()
                backTo(previous && pathOf(previous) === paths.checkout ? previous : paths.checkout)
              }} />
          )}
          {route.page === 'profile' && (
            <ProfilePage step={route.step} picker={route.picker} query={route.query}
              onStep={(step) => navigate(profileAddress(step))}
              onFinish={() => navigate(completed ? paths.home : paths.startSession, 'replace')}
              onBack={() => route.step === 1 ? openingProfileBack() : backTo(profileAddress(route.step - 1))}
              onOpenPicker={() => navigate(industryAddress())}
              onClosePicker={() => backTo(paths.profile)}
              onQuery={(query) => navigate(industryAddress(query), 'replace')} />
          )}
        </PhonePreview>
        </WorkspaceShell>
      </div>
      {route.page==='home'&&homeNotice&&<HomeNotice kind={homeNotice} pending={home.pending} failed={home.failed} onPrimary={()=>{if(homeNotice==='expired'){sessionStore.setItem('raya-return-home-after-signin','1');navigate(paths.signin)}else void home.check()}} onHome={()=>home.dismiss()}/>}
      {route.page==='home'&&!homeNotice&&(!home.snapshot.unavailable||home.dismissed)&&home.snapshot.feedback&&<HomeFeedbackNotice pending={home.feedbackPending} failed={home.feedbackFailed} onOpen={()=>void home.openFeedback(id=>{const target=demoProgramActions.find(item=>item.id===id&&item.position<=trackingAction.position);if(active&&target)openAction(target.id,'review');else navigate(recordPaths.notifications)})}/>}
      <UpdateNotice service={updateService}/>
      {route.page === 'home' && <ConnectivityBanner content={active || completed}/>}
    </main>
  )
}
