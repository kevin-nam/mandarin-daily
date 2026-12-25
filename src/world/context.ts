import { createContext, useContext } from 'react'
import type { Scene } from './scene'

export const WorldContext = createContext<Scene | null>(null)
/** The scene behind the screens. */
export const useWorld = () => useContext(WorldContext)!
