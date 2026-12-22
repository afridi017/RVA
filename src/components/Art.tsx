import type { ReactNode } from 'react'
import type { ArtStyle, Artwork, Tone } from '../content/types'

/** Background plus three accents for each tone. */
const PALETTE: Record<Tone, [string, string, string, string]> = {
  pine: ['#21493a', '#f0a83a', '#f5efe3', '#d9512c'],
  marigold: ['#f0a83a', '#d9512c', '#21493a', '#f5efe3'],
  tomato: ['#d9512c', '#f5efe3', '#f0a83a', '#1c231f'],
  sky: ['#9cc3d0', '#21493a', '#f5efe3', '#d9512c'],
  blush: ['#f2c4ae', '#d9512c', '#21493a', '#f0a83a'],
}

type Draw = (colors: [string, string, string, string]) => ReactNode

const polar = (cx: number, cy: number, radius: number, degrees: number) => {
  const angle = (degrees * Math.PI) / 180
  return `${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`
}

const DRAWINGS: Record<ArtStyle, Draw> = {
  sunburst: ([, a, b, c]) => (
    <>
      {Array.from({ length: 8 }, (_, i) => {
        const start = 180 + i * 22.5 + 5
        return <polygon key={i} points={`200,270 ${polar(200, 270, 520, start)} ${polar(200, 270, 520, start + 11)}`} fill={a} />
      })}
      <circle cx="200" cy="232" r="86" fill={b} />
      <rect x="0" y="232" width="400" height="68" fill={c} />
      <rect x="60" y="250" width="280" height="6" rx="3" fill={b} />
      <rect x="110" y="268" width="180" height="6" rx="3" fill={b} />
    </>
  ),
  arches: ([bg, a, b, c]) => (
    <>
      {[
        [150, a],
        [112, c],
        [76, b],
        [42, bg],
      ].map(([radius, fill]) => (
        <path
          key={radius}
          d={`M${200 - Number(radius)} 300V${210 - Number(radius) * 0.35}a${radius} ${radius} 0 0 1 ${Number(radius) * 2} 0V300Z`}
          fill={String(fill)}
        />
      ))}
      <circle cx="342" cy="52" r="24" fill={b} />
      <circle cx="54" cy="70" r="10" fill={a} />
    </>
  ),
  tiles: ([, a, b, c]) => {
    const fills = [a, b, c]
    return (
      <>
        {Array.from({ length: 12 }, (_, i) => {
          const x = (i % 4) * 100
          const y = Math.floor(i / 4) * 100
          const fill = fills[(i * 2 + Math.floor(i / 4)) % 3]
          const turn = ((i * 3) % 4) * 90
          if (i % 5 === 2) return <circle key={i} cx={x + 50} cy={y + 50} r="36" fill={fill} />
          return (
            <path key={i} d={`M${x} ${y}h100a100 100 0 0 1-100 100z`} fill={fill} transform={`rotate(${turn} ${x + 50} ${y + 50})`} />
          )
        })}
      </>
    )
  },
  waves: ([bg, a, b, c]) => {
    const fills = [a, b, c, a]
    return (
      <>
        {Array.from({ length: 4 }, (_, row) =>
          Array.from({ length: 7 }, (_, col) => {
            const cx = col * 80 - (row % 2) * 40
            const cy = 110 + row * 60
            return (
              <g key={`${row}-${col}`}>
                <circle cx={cx} cy={cy} r="46" fill={fills[row]} />
                <circle cx={cx} cy={cy} r="28" fill="none" stroke={bg} strokeWidth="6" />
              </g>
            )
          }),
        )}
      </>
    )
  },
  orbit: ([, a, b, c]) => (
    <>
      {[46, 84, 122, 162].map((r) => (
        <circle key={r} cx="200" cy="150" r={r} fill="none" stroke={b} strokeWidth="2.5" />
      ))}
      <circle cx="200" cy="150" r="26" fill={a} />
      {[
        [46, -30, c],
        [84, 150, a],
        [122, 20, b],
        [122, 205, c],
        [162, -20, a],
      ].map(([r, deg, fill]) => {
        const [x, y] = polar(200, 150, Number(r), Number(deg)).split(',')
        return <circle key={`${r}-${deg}`} cx={x} cy={y} r="11" fill={String(fill)} />
      })}
    </>
  ),
  stairs: ([, a, b, c]) => (
    <>
      <circle cx="86" cy="86" r="44" fill={c} />
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={i * 66.7} y={250 - i * 34} width="67" height={50 + i * 34} fill={i % 2 ? b : a} />
      ))}
      <path d="M20 232 86 198 153 164 220 130 286 96 353 62" fill="none" stroke={c} strokeWidth="4" strokeDasharray="2 12" strokeLinecap="round" />
    </>
  ),
}

interface ArtProps extends Artwork {
  alt?: string
  className?: string
}

/** Shows `image` when you provide one, otherwise the generated placeholder. */
export function Art({ art, tone, image, alt = '', className = '' }: ArtProps) {
  if (image) {
    return (
      <div className={`art ${className}`}>
        <img src={image} alt={alt} loading="lazy" decoding="async" />
      </div>
    )
  }

  const colors = PALETTE[tone]
  return (
    <div className={`art art--generated ${className}`} {...(alt ? { role: 'img', 'aria-label': alt } : {})}>
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <rect width="400" height="300" fill={colors[0]} />
        {DRAWINGS[art](colors)}
      </svg>
    </div>
  )
}
