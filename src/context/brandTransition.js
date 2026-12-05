import { createContext, useContext } from 'react'

export const BrandTransitionContext = createContext(null)

export function useBrandTransition() {
  const value = useContext(BrandTransitionContext)
  if (!value) throw new Error('useBrandTransition must be used inside BrandTransitionProvider')
  return value
}
