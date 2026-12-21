import { createContext, useContext } from 'react'
import type { CheckoutService } from './checkout'
export const CheckoutServiceContext=createContext<CheckoutService|null>(null)
export function useCheckoutService(){const value=useContext(CheckoutServiceContext);if(!value)throw new Error('Checkout service missing');return value}
