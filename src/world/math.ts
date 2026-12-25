export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export type Ease = (t: number) => number
export const linear: Ease = (t) => t
export const easeOut: Ease = (t) => 1 - (1 - t) ** 3
export const easeInOut: Ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
/** Overshoots a touch, then settles. */
export const easeBack: Ease = (t) => 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
/** The phone asks for less motion. */
export const calm = () => reduced.matches

/** Resolves after `ms`; rejects as soon as the signal aborts, so a sequence stops where it is. */
export const wait = (ms: number, signal: AbortSignal) => new Promise<void>((resolve, reject) => {
  if (signal.aborted) return reject(signal.reason)
  const t = setTimeout(resolve, ms)
  signal.addEventListener('abort', () => { clearTimeout(t); reject(signal.reason) }, { once: true })
})

/** Runs a sequence; being cut short by its signal is not an error. */
export const sequence = (signal: AbortSignal, run: () => Promise<void>) => {
  run().catch((e) => { if (!signal.aborted) throw e })
}
