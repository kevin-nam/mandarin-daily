import { useState } from 'react'

/**
 * The app's mascot: a round little chick (1.38). Fixed colours, so he looks the same in light and
 * dark mode: cream body, the app's seal red for the comb. `idle` bobs and blinks (home); `happy`
 * hops with his eyes closed in a smile and wings up (end of session). Tapping him makes him hop
 * and say something. Motion stops under reduced motion (index.css).
 */
export function Mascot({ mood = 'idle', size = 72, say, className = '' }: {
  mood?: 'idle' | 'happy'; size?: number; say?: string; className?: string
}) {
  const [hop, setHop] = useState(0)
  const happy = mood === 'happy'
  const bubble = say ?? (hop > 0 ? CLUCKS[(hop - 1) % CLUCKS.length] : undefined)
  return (
    <button
      type="button"
      className={`mascot ${mood} ${className}`}
      style={{ width: size, height: size }}
      onClick={() => setHop((n) => n + 1)}
      aria-label="Xiǎojī, the chick"
    >
      {bubble && <span key={hop} className="mascot-say hz" lang="zh-CN">{bubble}</span>}
      <svg key={hop} className={`mascot-body ${hop > 0 ? 'hop' : ''}`} viewBox="0 0 120 120" aria-hidden="true">
        {/* shadow */}
        <ellipse className="mascot-shadow" cx="60" cy="111" rx="28" ry="4.5" />
        {/* legs */}
        <path d="M50 96 v9 M46 105 h8 M70 96 v9 M66 105 h8" stroke="#e8902a" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        {/* comb */}
        <path d="M50 27 C47 17 55 13 59 20 C60 11 70 11 69 21 C74 16 81 21 75 29 Z" fill="#c7352b" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        {/* body */}
        <path d="M60 25 C84 25 97 46 97 69 C97 89 81 99 60 99 C39 99 23 89 23 69 C23 46 36 25 60 25 Z" fill="#fff8ec" stroke={INK} strokeWidth="3.5" />
        {/* wings */}
        <g className="mascot-wing left"><path d="M26 66 C17 64 14 74 20 80 C25 84 31 80 30 74" fill="#fbe9cf" stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" /></g>
        <g className="mascot-wing right"><path d="M94 66 C103 64 106 74 100 80 C95 84 89 80 90 74" fill="#fbe9cf" stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" /></g>
        {/* cheeks */}
        <ellipse cx="38" cy="64" rx="6.5" ry="4" fill="#f4a3a0" opacity="0.8" />
        <ellipse cx="82" cy="64" rx="6.5" ry="4" fill="#f4a3a0" opacity="0.8" />
        {/* eyes */}
        {happy ? (
          <path d="M40 53 q6 -7 12 0 M68 53 q6 -7 12 0" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
        ) : (
          <g className="mascot-eyes">
            <circle cx="46" cy="53" r="5.8" fill={INK} />
            <circle cx="74" cy="53" r="5.8" fill={INK} />
            <circle cx="48" cy="51" r="1.8" fill="#fff" />
            <circle cx="76" cy="51" r="1.8" fill="#fff" />
          </g>
        )}
        {/* beak */}
        <path d="M53 61 L67 61 L60 70 Z" fill="#f2a93b" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
    </button>
  )
}

const INK = '#1a1917'
/** What he says when tapped: a hen's cluck, hello, and a cheer. */
const CLUCKS = ['咯咯！', '你好！', '加油！']
