export type Theme = 'system' | 'light' | 'dark'

/** The plain pages' ground (index.css --p-ground). */
const BAR = { light: '#f7f1e2', dark: '#0b2a32' }

/**
 * Light or dark regardless of the phone's setting, or follow the phone ('system').
 * index.css reads `data-theme`; the status bar colour (theme-color) follows too, except over the sky,
 * which colours it itself (world/scene.ts).
 */
export function applyTheme(theme: Theme = 'system') {
  const root = document.documentElement
  if (theme === 'system') delete root.dataset.theme
  else root.dataset.theme = theme
  if (root.hasAttribute('data-world')) return
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => {
    const own = m.media.includes('dark') ? BAR.dark : BAR.light
    m.content = theme === 'system' ? own : BAR[theme]
  })
}
