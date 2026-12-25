import { note } from '../sfx'
import { calm, clamp, lerp, wait } from './math'
import { MIDDLE } from './mountain'
import { NIGHT } from './sky'
import type { Scene } from './scene'

/**
 * The demo's climb: Xiǎojī runs up the mountain from the first word, each word lighting up as he passes,
 * in the order it was learned. It starts at night, slow and close, then speeds up and pulls away as the
 * sky warms. `count` hears how many words are lit.
 */
export async function climb(scene: Scene, count: (n: number) => void, signal: AbortSignal) {
  const { stones, learned } = scene.mountain
  if (!learned) return
  scene.free()
  scene.lit = 0
  scene.ghosts = false
  scene.camX = stones[0].x + 60
  scene.camY = -120
  scene.zoom = 1.55
  scene.bird = { on: 'mountain', x: stones[0].x - 40, y: stones[0].y - 14 }
  scene.mood('run')
  scene.to('sky', NIGHT, 700)
  scene.to('rays', 0, 300)
  scene.to('low', 0, 700)
  scene.to('mountain', 1, 700)
  scene.to('birdSize', 1.2, 700)
  scene.to('ground', scene.H + 60, 700)
  await wait(calm() ? 0 : 900, signal)

  const far = scene.fit(0, scene.H).zoom * 1.5
  await new Promise<void>((resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), { once: true })
    let i = 0
    let due = performance.now()
    let sing = 0
    let { x, y } = scene.bird as { x: number; y: number }
    scene.onFrame = (now) => {
      while (now >= due && i < learned) {
        // The first few one at a time, then faster and faster.
        due += calm() ? 0 : i < 6 ? 300 : i < 40 ? lerp(210, 48, (i - 6) / 34) : 30
        scene.pops.set(stones[i].id, now)
        scene.lit = ++i
        if (now > sing) {
          note(Math.floor((i / learned) * 11) + (i % 3), { gain: 0.05, length: 0.3 })
          sing = now + 85
        }
        count(i)
      }
      const at = stones[Math.max(0, i - 1)]
      x = lerp(x, at.x, 0.16)
      y = lerp(y, at.y - 14, 0.16)
      scene.bird = { on: 'mountain', x, y: y - Math.abs(Math.sin(now / 70)) * 9 }
      scene.zoom = lerp(scene.zoom, i < 6 ? 1.55 : lerp(1.55, far, clamp((i - 6) / 70)), 0.05)
      // Towards the middle of the mountain, but never so far that he's off the screen.
      const reach = (scene.W * 0.36) / scene.zoom
      scene.camX = clamp(lerp(scene.camX, lerp(MIDDLE, x, i < 40 ? 0.95 : 0.7), 0.11), x - reach, x + reach)
      scene.camY = lerp(scene.camY, y + 30 / scene.zoom, 0.09)
      scene.sky = lerp(NIGHT, 0.42, i / learned)
      if (i >= learned) {
        scene.onFrame = undefined
        scene.mood('idle')
        resolve()
      }
    }
  })
  await wait(calm() ? 0 : 500, signal)
}
