import { useId } from 'react'

// Motifs zellige SVG, toujours décoratifs et de faible opacité.
export function ZelligeBackdrop({ className = '', opacity = 1 }) {
  const uid = useId().replace(/[:]/g, '')
  const patternId = `zellige-${uid}`
  const starId = `star-${uid}`

  return (
    <svg
      className={`zellige-backdrop ${className}`.trim()}
      viewBox="0 0 400 400"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      style={{ opacity }}
    >
      <defs>
        <pattern id={patternId} width="92" height="92" patternUnits="userSpaceOnUse">
          <g stroke="currentColor" strokeWidth="0.8" fill="none">
            <path d="M46 10 57 27 77 31 65 47 69 67 51 60 36 74 29 54 11 48 24 33 20 13 38 21 46 10Z" />
            <path d="M46 22 54 34 68 37 59 48 62 62 50 57 39 68 35 52 22 48 32 37 29 23 42 30 46 22Z" />
            <circle cx="46" cy="41" r="6" />
            <path d="M0 0h12M80 0h12M0 80v12M80 92h12M0 0v12M92 0v12M0 92h12M80 80h12" />
          </g>
        </pattern>
        <radialGradient id={starId} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.35" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="400" fill={`url(#${starId})`} />
      <rect width="400" height="400" fill={`url(#${patternId})`} />
    </svg>
  )
}

export function ZelligeBand({ className = '' }) {
  const uid = useId().replace(/[:]/g, '')
  const patternId = `band-${uid}`

  return (
    <svg
      className={`zellige-band ${className}`.trim()}
      viewBox="0 0 640 20"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <pattern id={patternId} width="80" height="20" patternUnits="userSpaceOnUse">
          <path
            d="M0 10h24l6-6 6 6 6-6 6 6h32l6-6 6 6 6-6 6 6h32"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path d="m40 2 2.4 5 5.6.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.6-.8L40 2Z" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="640" height="20" fill={`url(#${patternId})`} />
    </svg>
  )
}

export function ArabesqueCorner({ className = '', flip = false }) {
  return (
    <svg
      className={`arabesque-corner ${flip ? 'is-flipped' : ''} ${className}`.trim()}
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 94V44C2 21 21 2 44 2h50"
        stroke="currentColor"
        strokeWidth="1"
      />
      <path
        d="M12 94V48c0-20 16-36 36-36h46"
        stroke="currentColor"
        strokeWidth=".8"
        opacity=".6"
      />
      <path
        d="M32 82c0-18 11-29 25-38 8-5 12-13 12-22"
        stroke="currentColor"
        strokeWidth=".8"
        opacity=".45"
      />
      <path d="M16 22c8 0 14 6 14 14" stroke="currentColor" strokeWidth=".8" opacity=".45" />
      <circle cx="37" cy="45" r="2.2" fill="currentColor" opacity=".5" />
    </svg>
  )
}

export function ArchOrnament({ className = '' }) {
  return (
    <svg
      className={`arch-ornament ${className}`.trim()}
      viewBox="0 0 400 520"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 508V230C12 95 96 12 200 12s188 83 188 218v278"
        stroke="currentColor"
        strokeWidth="1"
      />
      <path
        d="M28 508V232C28 112 100 30 200 30s172 82 172 202v276"
        stroke="currentColor"
        strokeWidth=".7"
        opacity=".55"
      />
      <path
        d="M200 30v46M72 104c36 12 58 41 64 79M328 104c-36 12-58 41-64 79M200 476v24"
        stroke="currentColor"
        strokeWidth=".8"
        opacity=".5"
      />
    </svg>
  )
}
