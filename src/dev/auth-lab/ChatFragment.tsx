import { useEffect } from 'react'
import { CoachChat } from '../../features/coach/CoachChat'
import { initialMessages } from '../../fixtures/coach'
import styles from './CoachPreview.module.css'

export function ChatFragment() {
  useEffect(() => { document.documentElement.dataset.authLabReady = 'chat-fragment' }, [])
  return <div className={styles.fragment} inert>
    <CoachChat messages={initialMessages} draft="" pending error=""
      onVoice={() => {}} onDraft={() => {}} onSend={() => {}} />
  </div>
}
