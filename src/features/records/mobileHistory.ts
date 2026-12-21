import { createContext, useContext } from 'react'

export const MobileHistory = createContext(false)
export const useMobileHistory = () => useContext(MobileHistory)
