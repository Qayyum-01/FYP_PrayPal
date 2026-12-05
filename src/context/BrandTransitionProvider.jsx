import { useCallback, useMemo, useState } from 'react'
import { BrandTransitionContext } from './brandTransition'
import { LoginOverlay } from '../components/LoginOverlay'

export function BrandTransitionProvider({ children }) {
  const [transition, setTransition] = useState(null)

  const begin = useCallback((label) => {
    setTransition({ id: performance.now(), label, startedAt: performance.now() })
  }, [])

  const end = useCallback(() => setTransition(null), [])

  const value = useMemo(
    () => ({ begin, startedAt: transition ? transition.startedAt : null }),
    [begin, transition],
  )

  return (
    <BrandTransitionContext.Provider value={value}>
      {children}
      {transition ? (
        <LoginOverlay key={transition.id} label={transition.label} onDone={end} />
      ) : null}
    </BrandTransitionContext.Provider>
  )
}
