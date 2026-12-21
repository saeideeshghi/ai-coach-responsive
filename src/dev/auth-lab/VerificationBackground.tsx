import { ProgramHome } from '../../features/program/ProgramHome'
import paymentStyles from './PaymentPreview.module.css'

// The verification failure is shown over Home in the mobile reference.
export function VerificationBackground(){
 const noop=()=>{}
 return <div className={paymentStyles.background} hidden inert aria-hidden="true">
  <ProgramHome completed paymentUnresolved active={false} preparing={false} starting={false}
    actionStatus="current" nextAction={false} progress={{completed:0,total:6}}
    onOpenAction={noop} onFollowup={noop} onLearning={noop} onHistory={noop} onOpenRecords={noop}
    onChat={noop} onPreparationEnd={noop} onOpenCoach={noop} onStart={noop} onClose={noop}/>
 </div>
}
