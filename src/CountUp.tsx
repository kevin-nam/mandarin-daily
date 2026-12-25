import { useEffect, useRef } from 'react'
import { calm, easeOut } from './world/math'

/** A number that counts up to its value once, after `delay` ms. */
export function CountUp({ to, delay = 1200, ms = 1100 }: { to: number; delay?: number; ms?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (calm() || !to) return void (el.textContent = String(to))
    const t0 = performance.now() + delay
    let raf = requestAnimationFrame(function step(now) {
      const t = Math.min(1, Math.max(0, (now - t0) / ms))
      el.textContent = String(Math.round(to * easeOut(t)))
      if (t < 1) raf = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(raf)
  }, [to, delay, ms])
  return <span ref={ref} aria-label={String(to)}>0</span>
}
