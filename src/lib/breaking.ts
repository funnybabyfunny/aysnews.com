import { useEffect, useState } from 'react'

/**
 * V2 §5.10 · reactive read of the root `[data-breaking]` flag set by BreakingTicker.
 * Drives Synapse Node / Signal Bar / masthead / footer breaking flips.
 */
export function useBreaking() {
  const [breaking, setBreaking] = useState(
    () => typeof document !== 'undefined' && document.documentElement.hasAttribute('data-breaking'),
  )
  useEffect(() => {
    const root = document.documentElement
    const obs = new MutationObserver(() => setBreaking(root.hasAttribute('data-breaking')))
    obs.observe(root, { attributes: true, attributeFilter: ['data-breaking'] })
    return () => obs.disconnect()
  }, [])
  return breaking
}
