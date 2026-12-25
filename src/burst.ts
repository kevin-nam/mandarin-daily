import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { useWorld } from './world/context'

/** good: recalled · again: missed, coming back · streak: a run of right answers · retire: done with this one */
export type BurstKind = 'good' | 'again' | 'streak' | 'retire'
export interface BurstState { n: number; kind: BurstKind; label?: string }
export type Fire = (kind: BurstKind, label?: string) => void

/**
 * Feedback for an answer. The scene shows it (Xiǎojī jumps, the sun flares, the next note of the tune);
 * a run, an item done and a miss also get a label (ui.tsx Burst), one at a time, re-fired by bumping `n`.
 */
export function useBurstState() {
  const [burst, setBurst] = useState<BurstState>({ n: 0, kind: 'good' })
  const scene = useWorld()
  const run = useRef(0)
  const fire = useCallback<Fire>((kind, label) => {
    if (kind === 'again') {
      run.current = 0
      scene.wrong()
    } else scene.right(++run.current, kind === 'streak')
    if (kind !== 'good') setBurst((b) => ({ n: b.n + 1, kind, label }))
  }, [scene])
  return [burst, fire] as const
}

export const BurstContext = createContext<Fire>(() => {})
export const useBurst = () => useContext(BurstContext)

/** Every this-many right answers in a row earns a streak burst. */
export const STREAK_EVERY = 5
