/**
 * Xiǎojī, the round little chick (1.38). Fixed colours: he looks the same in light and dark. Legs, wings,
 * eyes and beak are separate, so his mood (a class: see index.css) can make him run, hop, sing or sleep.
 */
export type Mood = 'idle' | 'run' | 'hop' | 'cheer' | 'happy' | 'sing' | 'sleep'

const INK = '#1a1917'

export function Chick({ mood = 'idle', className = '' }: { mood?: Mood; className?: string }) {
  return (
    <svg className={`chick ${mood} ${className}`} viewBox="0 0 120 120" aria-hidden="true">
      <g stroke="#e8902a" strokeWidth="3.5" strokeLinecap="round" fill="none">
        <path className="c-leg l" d="M50 94 v11 M45 105 h9" />
        <path className="c-leg r" d="M70 94 v11 M65 105 h9" />
      </g>
      <g className="c-body">
        <path d="M50 27 C47 17 55 13 59 20 C60 11 70 11 69 21 C74 16 81 21 75 29 Z" fill="#c7352b" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M60 25 C84 25 97 46 97 69 C97 89 81 99 60 99 C39 99 23 89 23 69 C23 46 36 25 60 25 Z" fill="#fff8ec" stroke={INK} strokeWidth="3.5" />
        <path d="M89 50 C95 78 82 95 56 96 C80 97 95 88 95 69 C95 62 93 56 89 50 Z" fill="#f3e2c4" />
        <g className="c-wing l"><path d="M26 66 C17 64 14 74 20 80 C25 84 31 80 30 74" fill="#fbe9cf" stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" /></g>
        <g className="c-wing r"><path d="M94 66 C103 64 106 74 100 80 C95 84 89 80 90 74" fill="#fbe9cf" stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" /></g>
        <ellipse cx="38" cy="64" rx="6.5" ry="4" fill="#f4a3a0" opacity="0.8" />
        <ellipse cx="82" cy="64" rx="6.5" ry="4" fill="#f4a3a0" opacity="0.8" />
        <g className="c-eyes">
          <circle cx="46" cy="53" r="5.8" fill={INK} />
          <circle cx="74" cy="53" r="5.8" fill={INK} />
          <circle cx="48" cy="51" r="1.8" fill="#fff" />
          <circle cx="76" cy="51" r="1.8" fill="#fff" />
        </g>
        <path className="c-smile" d="M40 53 q6 -7 12 0 M68 53 q6 -7 12 0" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <path className="c-lids" d="M40 53 q6 5 12 0 M68 53 q6 5 12 0" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <path className="c-mouth" d="M54 65 L66 65 L60 76 Z" fill="#8f1d22" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M53 61 L67 61 L60 70 Z" fill="#f2a93b" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      </g>
    </svg>
  )
}
