import { useId, useState } from 'react'
import { useSettings, type Wallpaper as WallpaperId } from '../lib/settings'

/**
 * Desktop wallpapers — one static SVG each (a few KB; no image download, filter, animation or WebGL).
 * Each is composed on a 1600×900 canvas and cropped to fill, so a Settings preview is an exact miniature and a
 * phone shows the middle of the same scene. The visitor's accent colour (--neon-rgb) appears as one source of light.
 * They stay dark in both themes, like an OS wallpaper, with a slight lift in the light theme.
 */
const accent = 'rgb(var(--neon-rgb))'
const hair = { vectorEffect: 'non-scaling-stroke' } as const

type SceneProps = { id: string }

const Fill = ({ fill }: { fill: string }) => <rect width="1600" height="900" fill={fill} />

type Stop = [offset: number, color: string, opacity?: number]
const stops = (list: Stop[]) => list.map(([offset, color, opacity = 1]) => <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />)

const Linear = ({ id, to = [0, 1], list }: { id: string; to?: [number, number]; list: Stop[] }) => (
  <linearGradient id={id} x1="0" y1="0" x2={to[0]} y2={to[1]}>
    {stops(list)}
  </linearGradient>
)

/** A soft pool of light, positioned in canvas units. */
const Light = ({ id, cx, cy, rx, ry, color, strength }: { id: string; cx: number; cy: number; rx: number; ry: number; color: string; strength: number }) => (
  <>
    <radialGradient id={id}>
      {stops([
        [0, color, strength],
        [0.45, color, strength * 0.4],
        [1, color, 0],
      ])}
    </radialGradient>
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id})`} />
  </>
)

/* ── graphite: a fine grid under a soft top light, with one titanium horizon ── */
function Graphite({ id }: SceneProps) {
  return (
    <>
      <defs>
        <Linear id={`${id}base`} list={[[0, '#1d2025'], [0.55, '#121418'], [1, '#08090b']]} />
        <pattern id={`${id}grid`} width="56" height="56" patternUnits="userSpaceOnUse">
          <path d="M56 0H0V56" fill="none" stroke="#fff" strokeOpacity="0.07" strokeWidth="1" />
        </pattern>
        <radialGradient id={`${id}fade`} gradientUnits="userSpaceOnUse" cx="860" cy="260" r="760">
          {stops([[0, '#fff'], [1, '#000']])}
        </radialGradient>
        <mask id={`${id}mask`}>
          <Fill fill={`url(#${id}fade)`} />
        </mask>
        <Linear id={`${id}planet`} list={[[0, '#191c21'], [0.6, '#0b0c0f'], [1, '#07080a']]} />
        <Linear id={`${id}rim`} to={[1, 0]} list={[[0, '#fff', 0], [0.5, '#fff', 0.34], [1, '#fff', 0.04]]} />
        <linearGradient id={`${id}spark`} gradientUnits="userSpaceOnUse" x1="860" y1="0" x2="1540" y2="0">
          {stops([[0, accent, 0], [0.62, accent, 0.95], [1, accent, 0]])}
        </linearGradient>
      </defs>
      <Fill fill={`url(#${id}base)`} />
      <Light id={`${id}top`} cx={940} cy={-90} rx={880} ry={560} color="#d9e0ea" strength={0.17} />
      <rect width="1600" height="900" fill={`url(#${id}grid)`} mask={`url(#${id}mask)`} />
      <Light id={`${id}glow`} cx={1210} cy={650} rx={640} ry={270} color={accent} strength={0.2} />
      <circle cx="760" cy="2090" r="1480" fill={`url(#${id}planet)`} />
      <circle cx="760" cy="2090" r="1480" fill="none" stroke={`url(#${id}rim)`} strokeWidth="1.2" {...hair} />
      <path d="M860 613.4 A1480 1480 0 0 1 1540 818" fill="none" stroke={`url(#${id}spark)`} strokeWidth="1.8" {...hair} />
    </>
  )
}

/* ── ridgeline: layered mountains at dusk, the accent colour on the horizon ── */
function ridge(base: number, height: number, period: number, seed: number) {
  const pts: string[] = []
  for (let x = -40; x <= 1640; x += 20) {
    const peak = Math.pow(1 - Math.abs(Math.sin(x / period + seed)), 1.35)
    const y = base - height * (0.72 * peak + 0.2 * Math.sin(x / (period * 0.43) + seed * 2.1) + 0.08 * Math.sin(x / (period * 0.17) + seed * 3.7))
    pts.push(`${x} ${y.toFixed(1)}`)
  }
  return `M${pts.join(' L')}`
}
const ridges = [
  { line: ridge(640, 190, 240, 0.9), top: '#2b333f', bottom: '#1b212a', rim: 0.16 },
  { line: ridge(716, 150, 190, 2.4), top: '#1d232c', bottom: '#12161c', rim: 0.11 },
  { line: ridge(806, 128, 270, 4.1), top: '#12161c', bottom: '#0b0e12', rim: 0.08 },
  { line: ridge(884, 86, 160, 5.6), top: '#0a0c10', bottom: '#060709', rim: 0.05 },
]

function Ridgeline({ id }: SceneProps) {
  return (
    <>
      <defs>
        <Linear id={`${id}sky`} list={[[0, '#06080d'], [0.45, '#111722'], [0.72, '#27303d'], [1, '#27303d']]} />
        {ridges.map((r, i) => (
          <Linear key={i} id={`${id}r${i}`} list={[[0, r.top], [1, r.bottom]]} />
        ))}
        <Linear id={`${id}mist`} list={[[0, '#aebbd0', 0], [0.6, '#aebbd0', 0.075], [1, '#aebbd0', 0]]} />
      </defs>
      <Fill fill={`url(#${id}sky)`} />
      <Light id={`${id}sun`} cx={930} cy={560} rx={760} ry={300} color={accent} strength={0.3} />
      <Light id={`${id}core`} cx={930} cy={570} rx={330} ry={96} color={accent} strength={0.34} />
      {ridges.map((r, i) => (
        <g key={i}>
          <path d={`${r.line} V900 H-40Z`} fill={`url(#${id}r${i})`} />
          <path d={r.line} fill="none" stroke="#e8eef8" strokeOpacity={r.rim} strokeWidth="1" {...hair} />
          {i < 3 && <rect y={610 + i * 86} width="1600" height="130" fill={`url(#${id}mist)`} />}
        </g>
      ))}
    </>
  )
}

/* ── titanium: brushed planes, edge highlights and one fold of accent light ── */
function Titanium({ id }: SceneProps) {
  return (
    <>
      <defs>
        <Linear id={`${id}base`} to={[1, 1]} list={[[0, '#1b1d21'], [1, '#08090b']]} />
        <Linear id={`${id}a`} to={[1, 0.6]} list={[[0, '#4a4e56'], [0.35, '#2a2d33'], [1, '#131519']]} />
        <Linear id={`${id}b`} to={[0.9, 1]} list={[[0, '#62666e'], [0.28, '#34373e'], [0.8, '#17191d']]} />
        <Linear id={`${id}c`} to={[1, 1]} list={[[0, '#2c2f35'], [1, '#0c0d10']]} />
        <Linear id={`${id}edge`} list={[[0, '#fff', 0.55], [0.55, '#fff', 0.14], [1, '#fff', 0]]} />
        <linearGradient id={`${id}fold`} gradientUnits="userSpaceOnUse" x1="1330" y1="0" x2="760" y2="900">
          {stops([[0, accent, 0], [0.55, accent, 1], [1, accent, 0]])}
        </linearGradient>
        <pattern id={`${id}brush`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <rect width="1.4" height="5" fill="#fff" fillOpacity="0.022" />
        </pattern>
      </defs>
      <Fill fill={`url(#${id}base)`} />
      <path d="M430 -20 H1120 L520 920 H-20 V680Z" fill={`url(#${id}c)`} />
      <path d="M430 -20 L-20 680" fill="none" stroke={`url(#${id}edge)`} strokeOpacity="0.45" {...hair} />
      <path d="M930 -20 H1620 V300 L1080 920 H420Z" fill={`url(#${id}a)`} />
      <path d="M930 -20 L420 920" fill="none" stroke={`url(#${id}edge)`} {...hair} />
      <Light id={`${id}spill`} cx={1060} cy={500} rx={400} ry={470} color={accent} strength={0.17} />
      <path d="M1330 -20 H1620 V920 H760Z" fill={`url(#${id}b)`} />
      <path d="M1334 -20 L760 920" fill="none" stroke={`url(#${id}fold)`} strokeWidth="2.2" {...hair} />
      <path d="M1620 300 L1080 920" fill="none" stroke={`url(#${id}edge)`} strokeOpacity="0.4" {...hair} />
      <Fill fill={`url(#${id}brush)`} />
      <Light id={`${id}top`} cx={1180} cy={-60} rx={620} ry={380} color="#eef2f8" strength={0.13} />
    </>
  )
}

/* ── midnight: blue contour lines, one of them lit ── */

/** A wavy contour line, generated deterministically so it never changes between renders. */
function contour(cx: number, cy: number, rx: number, ry: number, seed: number) {
  const pts: string[] = []
  const n = 72
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2
    const wob = 1 + 0.07 * Math.sin(a * 3 + seed) + 0.045 * Math.sin(a * 5 - seed * 1.7) + 0.025 * Math.sin(a * 9 + seed * 2.3)
    pts.push(`${i ? 'L' : 'M'}${(cx + Math.cos(a) * rx * wob).toFixed(1)} ${(cy + Math.sin(a) * ry * wob).toFixed(1)}`)
  }
  return pts.join(' ') + 'Z'
}
const rings = [
  ...[60, 112, 170, 232, 300, 374, 454, 540, 634].map((r, i) => ({ d: contour(1150, 340, r * 1.28, r * 0.82, 1 + i * 0.3), o: 0.4 - i * 0.03, lit: i === 3 })),
  ...[50, 100, 160, 228, 306, 392].map((r, i) => ({ d: contour(250, 790, r * 1.2, r * 0.76, 3 + i * 0.45), o: 0.3 - i * 0.035, lit: false })),
]

function Midnight({ id }: SceneProps) {
  return (
    <>
      <defs>
        <Linear id={`${id}base`} to={[0.4, 1]} list={[[0, '#0c1430'], [0.55, '#080d1f'], [1, '#04060e']]} />
      </defs>
      <Fill fill={`url(#${id}base)`} />
      <Light id={`${id}blue`} cx={1150} cy={330} rx={820} ry={580} color="#2c4fa8" strength={0.46} />
      <Light id={`${id}low`} cx={210} cy={880} rx={620} ry={380} color="#1f3a80" strength={0.34} />
      <Light id={`${id}glow`} cx={1150} cy={340} rx={380} ry={250} color={accent} strength={0.11} />
      <g fill="none" strokeWidth="1">
        {rings.map((r, i) => (
          <path key={i} d={r.d} stroke={r.lit ? accent : '#a9c0f5'} strokeOpacity={r.lit ? 0.75 : r.o} strokeWidth={r.lit ? 1.6 : 1} {...hair} />
        ))}
      </g>
    </>
  )
}

/* the ids are the ones saved in visitors' settings */
const scenes: Record<WallpaperId, (p: SceneProps) => React.JSX.Element> = { grid: Graphite, wave: Ridgeline, geometric: Titanium, topo: Midnight }

/** The artwork on its own — also used for the preview thumbnails in Settings. */
export function WallpaperArt({ id }: { id: WallpaperId }) {
  const Scene = scenes[id]
  const uid = `wp${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  return (
    <div aria-hidden="true" data-wallpaper-art={id} className="pointer-events-none absolute inset-0 overflow-hidden bg-graphite">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        <Scene id={uid} />
      </svg>
      {/* calmer edges, a touch darker down the icon column */}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(0_0_0/0.3),transparent_22%),radial-gradient(ellipse_at_center,transparent_55%,rgb(0_0_0/0.42)_100%)]" />
      <div className="absolute inset-0 bg-[rgb(196_208_228/0.07)] dark:bg-transparent" />
    </div>
  )
}

/** The desktop background, following the visitor's choice in Settings; changing it crossfades. */
export function Wallpaper() {
  const { wallpaper } = useSettings()
  const [layers, setLayers] = useState<WallpaperId[]>([wallpaper])
  if (layers[layers.length - 1] !== wallpaper) setLayers([layers[layers.length - 1], wallpaper])

  return layers.map((id, i) => (
    <div
      key={id}
      className={`pointer-events-none absolute inset-0 ${i > 0 ? 'animate-crossfade' : ''}`}
      onAnimationEnd={(e) => e.target === e.currentTarget && setLayers((l) => l.slice(-1))}
    >
      <WallpaperArt id={id} />
    </div>
  ))
}
