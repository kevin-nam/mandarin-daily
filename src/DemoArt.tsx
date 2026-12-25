/* The drawings of the "Show a friend" demo: the egg, the duck and his fruit stall. Same hand as Xiǎojī. */
const INK = '#1a1917'

const SPOTS = <g fill="#f3d9a6"><circle cx="56" cy="60" r="7" /><circle cx="104" cy="74" r="9" /><circle cx="82" cy="38" r="5" /></g>
const SHADE = <path d="M132 128 C132 164 108 184 74 184 C116 194 146 160 142 120 Z" fill="#f1dcb2" />

/** `cracks`: how many times it's been knocked on (3 opens it). */
export function Egg({ cracks, onKnock }: { cracks: number; onKnock?: () => void }) {
  return (
    <button className={`egg ${cracks >= 3 ? 'open' : ''}`} onClick={onKnock} disabled={!onKnock} data-tap-free aria-label="Tap the egg">
      <svg key={cracks} className={cracks ? 'knock' : ''} viewBox="0 0 160 200" aria-hidden="true">
        {cracks < 3 ? (
          <>
            <path d="M80 12 C118 12 146 66 146 112 C148 158 120 190 80 190 C40 190 12 158 14 112 C14 66 42 12 80 12 Z" fill="#fff3da" stroke={INK} strokeWidth="5" />
            {SPOTS}{SHADE}
            {cracks > 0 && <path d="M80 74 L70 88 L84 98 L74 112" className="crack" />}
            {cracks > 1 && <path d="M74 112 L52 104 M84 98 L108 92 L118 102 M74 112 L82 126" className="crack" />}
          </>
        ) : (
          <>
            <g className="e-top">
              <path d="M80 12 C118 12 146 66 146 112 L128 98 L112 116 L96 98 L80 116 L64 98 L48 116 L32 98 L14 112 C14 66 42 12 80 12 Z" fill="#fff3da" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
              {SPOTS}
            </g>
            <g className="e-low">
              <path d="M14 112 L32 98 L48 116 L64 98 L80 116 L96 98 L112 116 L128 98 L146 112 C148 158 120 190 80 190 C40 190 12 158 14 112 Z" fill="#fff3da" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
              {SHADE}
            </g>
          </>
        )}
      </svg>
    </button>
  )
}

function Apple({ x, y, className }: { x: number; y: number; className?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={className}>
        <path d="M0 -9 C-6 -16 -17 -12 -16 0 C-15 11 -6 16 0 12 C6 16 15 11 16 0 C17 -12 6 -16 0 -9 Z" fill="#e8402f" stroke={INK} strokeWidth="3" />
        <path d="M8 -8 C13 -5 13 3 9 8" stroke="#b22a1f" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M0 -9 q1 -7 5 -9" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M3 -13 q8 -7 13 -1 q-7 5 -13 1" fill="#58a944" />
      </g>
    </g>
  )
}

export type DuckMood = 'calm' | 'quack' | 'shock' | 'happy'

function Duck({ mood }: { mood: DuckMood }) {
  return (
    <svg x="120" y="78" width="150" height="168" viewBox="0 0 170 190" className={`duck ${mood}`}>
      <g className="d-body">
        <path d="M85 14 C80 2 92 0 92 10 C98 2 107 8 98 18" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <path d="M85 16 C124 16 140 46 138 84 C146 112 150 176 85 176 C20 176 24 112 32 84 C30 46 46 16 85 16 Z" fill="#fff" stroke={INK} strokeWidth="4" />
        <path d="M128 40 C140 80 146 150 84 168 C140 172 148 130 136 86 C137 68 135 52 128 40 Z" fill="#dfe8e6" />
        <path d="M40 118 C60 128 110 128 130 118 L137 176 L33 176 Z" fill="#2f8f83" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <path d="M46 120 L58 92 M124 120 L112 92" stroke="#2f8f83" strokeWidth="8" />
        <circle cx="64" cy="58" r="6" fill={INK} /><circle cx="106" cy="58" r="6" fill={INK} />
        <circle cx="66" cy="56" r="1.9" fill="#fff" /><circle cx="108" cy="56" r="1.9" fill="#fff" />
        <path className="d-brow" d="M55 44 q9 -6 17 -1 M98 43 q9 -5 17 1" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <path className="d-low" d="M60 74 C68 92 102 92 110 74 Z" fill="#c9641f" stroke={INK} strokeWidth="3.5" />
        <path d="M56 72 C62 62 76 64 85 66 C94 64 108 62 114 72 C104 80 66 80 56 72 Z" fill="#f5a02c" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      </g>
    </svg>
  )
}

/** The fruit stall: apples at 三块 each. `sold`: two are gone. */
export function Stall({ duck, sold, shaken }: { duck: DuckMood; sold: boolean; shaken: boolean }) {
  return (
    <svg className={`stall ${shaken ? 'shaken' : ''}`} viewBox="0 0 390 330" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <path d="M48 60 V300 M342 60 V300" stroke="#7a4a2b" strokeWidth="10" />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`M${27 + i * 42} 20 h42 v46 a21 19 0 0 1 -42 0 Z`} fill={i % 2 ? '#fff6e4' : '#e8402f'} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      ))}
      <Duck mood={duck} />
      <path d="M22 222 H368 V330 H22 Z" fill="#c98448" stroke={INK} strokeWidth="4" />
      <path d="M22 222 H368 V242 H22 Z" fill="#e2a365" stroke={INK} strokeWidth="4" />
      <path d="M60 262 H330 M60 292 H330" stroke="#a9682f" strokeWidth="4" strokeLinecap="round" />
      {[[64, 208], [94, 210], [124, 208], [79, 186], [109, 186], [94, 164]].map(([x, y], i) => (
        <Apple key={i} x={x} y={y} className={sold && i > 3 ? 'gone' : 'here'} />
      ))}
      <g transform="rotate(-5 298 176)">
        <path d="M298 214 V206" stroke="#7a4a2b" strokeWidth="6" />
        <rect x="254" y="146" width="88" height="60" rx="8" fill="#fff6e4" stroke={INK} strokeWidth="4" />
        <text x="298" y="188" textAnchor="middle" fontFamily="Hanzi" fontWeight="700" fontSize="32" fill={INK}>三块</text>
      </g>
    </svg>
  )
}
