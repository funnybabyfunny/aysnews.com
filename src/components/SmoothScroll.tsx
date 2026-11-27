import Lenis from 'lenis'
import { useEffect } from 'react'
import type { ReactNode } from 'react'

let lenisInstance: Lenis | null = null
export const getLenis = () => lenisInstance

/** Site-wide Lenis smooth scrolling (lerp 0.1), disabled under reduced motion. */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ lerp: 0.1 })
    lenisInstance = lenis
    let raf = 0
    const loop = (time: number) => {
      lenis.raf(time)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
      lenisInstance = null
    }
  }, [])
  return <>{children}</>
}
