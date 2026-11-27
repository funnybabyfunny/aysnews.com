import { useEffect, useRef, useState } from 'react'

/** Count 0 → target with expo ease-out (V1 §5.2 count-up). Instant under reduced motion. */
export function useCountUp(target: number, duration = 1200, decimals = 2) {
  const [val, setVal] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? target : 0,
  )
  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t0 = performance.now()
    let raf = 0
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration)
      const eased = 1 - Math.pow(1 - p, 4)
      setVal(Number((target * eased).toFixed(decimals)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration, decimals])
  return val
}

/** Simulated-poll interval that pauses while the tab is hidden (V2 §7 performance rule). */
export function usePoll(callback: () => void, ms: number) {
  const cbRef = useRef(callback)
  useEffect(() => {
    cbRef.current = callback
  }, [callback])
  useEffect(() => {
    const t = setInterval(() => {
      if (!document.hidden) cbRef.current()
    }, ms)
    return () => clearInterval(t)
  }, [ms])
}
