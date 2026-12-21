export type OrderView = 'status' | 'receipt' | 'preparing'
export type PaymentOutcome = 'paid' | 'incomplete' | 'unknown'
export type PaymentStatus = PaymentOutcome | 'redirecting' | 'verifying'

export type Order = {
  id: string
  status: PaymentStatus
  outcome: PaymentOutcome
  readyAt?: number
}

export type PackageQuote = { available: boolean; revision: string; amount?: number }
export type PaymentErrorCode = 'gateway' | 'verification' | 'already-paid' | 'active' | 'changed' | 'cancelled' | 'unavailable'
export class PaymentError extends Error {
 readonly code: PaymentErrorCode
 constructor(code: PaymentErrorCode) { super(code); this.name='PaymentError'; this.code=code }
}
export interface CheckoutService {
  currentOrder?(): Order | undefined
  loadQuote?(signal: AbortSignal): Promise<PackageQuote>
  loadOrder?(id: string, signal: AbortSignal): Promise<Order | undefined>
  requestPayment?(outcome: PaymentOutcome, signal: AbortSignal, context: { requestId: string; quoteRevision: string }): Promise<Order>
  pollPayment?(id: string, from: 'redirecting' | 'verifying', signal: AbortSignal): Promise<Order | undefined>
  retryPayment?(id: string, signal: AbortSignal): Promise<Order | undefined>
  checkPayment?(id: string, signal: AbortSignal): Promise<Order | undefined>
  open(outcome: PaymentOutcome): Order
  read(id: string): Order | undefined
  advance(id: string, from: 'redirecting' | 'verifying'): Order | undefined
  retry(id: string): Order | undefined
  check(id: string): Order | undefined
  program(): { status: 'unpaid' | 'preparing' | 'active'; readyAt?: number }
  beginPreparation(): number | undefined
}
