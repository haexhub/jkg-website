'use client'

import React, { useEffect, useRef, useState } from 'react'

/*
 * Unser Sonnensystem nach echten Bahnelementen (NASA/JPL, „Keplerian Elements for
 * Approximate Positions of the Major Planets“, Epoche J2000).
 *
 * Maßstabsgetreu:  Bahnform (Exzentrizität), Lage des Perihels, Bahnneigung, Umlaufzeiten
 *                  und die Stellung der Planeten am jeweiligen Datum (Keplergleichung).
 * Nicht maßstäblich: die Abstände zwischen den Bahnen (logarithmisch gestaucht – jede Bahn wird
 *                  als Ganzes skaliert, ihre Form bleibt also exakt) und die Planetengrößen.
 */

const W = 720
const H = 380
const SUN = { x: 360, y: 166, r: 17 }
const ELEVATION = (30 * Math.PI) / 180 // Blick 30° über die Ekliptik
const SIN_E = Math.sin(ELEVATION)
const COS_E = Math.cos(ELEVATION)
const DEPTH = 1400
const DAYS_PER_SECOND = 365.25 / 20 // ein Erdjahr in 20 Sekunden
const DAY_MS = 86_400_000
const J2000 = Date.UTC(2000, 0, 1, 12)
const DEG = Math.PI / 180
const TAU = Math.PI * 2

/** Bahnradius in Pixeln: logarithmische Stauchung (Merkur 34 px … Neptun 300 px) */
const displayRadius = (a: number) => 34 + 61 * Math.log(a / 0.387)

type Elements = {
  id: string
  name: string
  a: number // große Halbachse [AE]
  e: number // Exzentrizität
  i: number // Bahnneigung [°]
  L: number // mittlere Länge J2000 [°]
  Ldot: number // [°/Jahrhundert]
  peri: number // Länge des Perihels [°]
  node: number // Länge des aufsteigenden Knotens [°]
  r: number // Darstellungsgröße [px]
  fill: string
  rings?: boolean
}

const ELEMENTS: Elements[] = [
  {
    id: 'merkur',
    name: 'Merkur',
    a: 0.38709927,
    e: 0.20563593,
    i: 7.00497902,
    L: 252.2503235,
    Ldot: 149472.67411175,
    peri: 77.45779628,
    node: 48.33076593,
    r: 3,
    fill: '#bdb6ab',
  },
  {
    id: 'venus',
    name: 'Venus',
    a: 0.72333566,
    e: 0.00677672,
    i: 3.39467605,
    L: 181.9790995,
    Ldot: 58517.81538729,
    peri: 131.60246718,
    node: 76.67984255,
    r: 4.9,
    fill: '#e6cf9c',
  },
  {
    id: 'erde',
    name: 'Erde',
    a: 1.00000261,
    e: 0.01671123,
    i: 0,
    L: 100.46457166,
    Ldot: 35999.37244981,
    peri: 102.93768193,
    node: 0,
    r: 5.1,
    fill: 'url(#kp-erde)',
  },
  {
    id: 'mars',
    name: 'Mars',
    a: 1.52371034,
    e: 0.0933941,
    i: 1.84969142,
    L: -4.55343205,
    Ldot: 19140.30268499,
    peri: -23.94362959,
    node: 49.55953891,
    r: 3.9,
    fill: '#c8562a',
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    a: 5.202887,
    e: 0.04838624,
    i: 1.30439695,
    L: 34.39644051,
    Ldot: 3034.74612775,
    peri: 14.72847983,
    node: 100.47390909,
    r: 11,
    fill: 'url(#kp-jupiter)',
  },
  {
    id: 'saturn',
    name: 'Saturn',
    a: 9.53667594,
    e: 0.05386179,
    i: 2.48599187,
    L: 49.95424423,
    Ldot: 1222.49362201,
    peri: 92.59887831,
    node: 113.66242448,
    r: 8.8,
    fill: 'url(#kp-saturn)',
    rings: true,
  },
  {
    id: 'uranus',
    name: 'Uranus',
    a: 19.18916464,
    e: 0.04725744,
    i: 0.77263783,
    L: 313.23810451,
    Ldot: 428.48202785,
    peri: 170.9542763,
    node: 74.01692503,
    r: 7,
    fill: '#9fd6df',
  },
  {
    id: 'neptun',
    name: 'Neptun',
    a: 30.06992276,
    e: 0.00859048,
    i: 1.77004347,
    L: -55.12002969,
    Ldot: 218.45945325,
    peri: 44.96476227,
    node: 131.78422574,
    r: 6.8,
    fill: '#4d74d6',
  },
]

/** Vorberechnete Drehmatrix (Bahnebene → Ekliptik) und Skalierung je Planet */
const PLANETS = ELEMENTS.map((p) => {
  const w = (p.peri - p.node) * DEG
  const O = p.node * DEG
  const I = p.i * DEG
  const [cw, sw, cO, sO, cI, sI] = [
    Math.cos(w),
    Math.sin(w),
    Math.cos(O),
    Math.sin(O),
    Math.cos(I),
    Math.sin(I),
  ]
  return {
    ...p,
    b: p.a * Math.sqrt(1 - p.e * p.e),
    k: displayRadius(p.a) / p.a,
    m: [
      cw * cO - sw * sO * cI,
      -sw * cO - cw * sO * cI,
      cw * sO + sw * cO * cI,
      -sw * sO + cw * cO * cI,
      sw * sI,
      cw * sI,
    ],
  }
})
type Planet = (typeof PLANETS)[number]

const round = (n: number) => Math.round(n * 100) / 100

/** Keplergleichung M = E − e·sin E (Newton-Verfahren) */
function eccentricAnomaly(M: number, e: number) {
  let E = M + e * Math.sin(M)
  for (let n = 0; n < 6; n++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E))
  return E
}

/** Punkt der Bahn (exzentrische Anomalie E) → Bildschirm */
function project(p: Planet, E: number) {
  const xp = p.a * (Math.cos(E) - p.e) // Sonne im Brennpunkt
  const yp = p.b * Math.sin(E)
  const X = (p.m[0]! * xp + p.m[1]! * yp) * p.k
  const Y = (p.m[2]! * xp + p.m[3]! * yp) * p.k
  const Z = (p.m[4]! * xp + p.m[5]! * yp) * p.k
  const up = Y * SIN_E + Z * COS_E
  const toward = -Y * COS_E + Z * SIN_E // > 0: zwischen Betrachter und Sonne
  const f = DEPTH / (DEPTH - toward)
  return { X, up, toward, f, x: SUN.x + X * f, y: SUN.y - up * f }
}

function positionAt(p: Planet, days: number) {
  const L = p.L + (p.Ldot * days) / 36525
  const M = ((((L - p.peri) * DEG) % TAU) + TAU) % TAU
  return project(p, eccentricAnomaly(M, p.e))
}

/** Bahn in vordere und hintere Abschnitte zerlegen (Verdeckung durch die Sonne) */
function orbitPaths(p: Planet) {
  const front: string[] = []
  const back: string[] = []
  let cur: { front: boolean; d: string } | null = null
  for (let n = 0; n <= 240; n++) {
    const pt = project(p, (n / 240) * TAU)
    const isFront = pt.toward >= 0
    const cmd = `${round(pt.x)} ${round(pt.y)}`
    if (!cur || cur.front !== isFront) {
      if (cur) (cur.front ? front : back).push(`${cur.d} L${cmd}`)
      cur = { front: isFront, d: `M${cmd}` }
    } else cur.d += ` L${cmd}`
  }
  if (cur) (cur.front ? front : back).push(cur.d)
  return { id: p.id, front: front.join(' '), back: back.join(' ') }
}
const ORBITS = PLANETS.map(orbitPaths)

/** Asteroidengürtel (2,1–3,3 AE), deterministisch, Umlauf nach dem 3. Keplerschen Gesetz */
const ASTEROIDS = (() => {
  let seed = 1619 // Harmonices Mundi
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  return Array.from({ length: 150 }, () => {
    const a = 2.1 + rand() * 1.2
    return {
      R: displayRadius(a),
      a,
      phase: rand() * TAU,
      z: (rand() - 0.5) * 6,
      s: round(0.5 + rand() * 0.6),
    }
  })
})()

function asteroidAt(ast: (typeof ASTEROIDS)[number], days: number) {
  const ang = ast.phase + (TAU * days) / (365.25 * Math.pow(ast.a, 1.5))
  const X = Math.cos(ang) * ast.R
  const Y = Math.sin(ang) * ast.R
  const toward = -Y * COS_E + ast.z * SIN_E
  const f = DEPTH / (DEPTH - toward)
  return { x: round(SUN.x + X * f), y: round(SUN.y - (Y * SIN_E + ast.z * COS_E) * f) }
}

/** Beschriftung auf der sonnenabgewandten Seite des Planeten */
function labelAt(x: number, y: number, r: number) {
  const dx = x - SUN.x
  const dy = y - SUN.y
  const len = Math.hypot(dx, dy) || 1
  const gap = r + 6
  return {
    tx: round(x + (dx / len) * gap),
    ty: round(y + (dy / len) * gap + 4),
    anchor: (dx >= 0 ? 'start' : 'end') as 'start' | 'end',
  }
}

function frame(days: number) {
  return PLANETS.map((p) => {
    const pos = positionAt(p, days)
    const len = Math.hypot(pos.X, pos.up, pos.toward) || 1
    const x = round(pos.x)
    return {
      p,
      x,
      y: round(pos.y),
      f: round(pos.f),
      front: pos.toward >= 0,
      // Beleuchtung: Lichtpunkt zur Sonne hin; steht der Planet vor der Sonne, sehen wir seine Nachtseite
      lx: round(0.5 - (pos.X / len) * 0.3),
      ly: round(0.5 + (pos.up / len) * 0.3),
      // Nachtseite nur andeuten – sonst wirkt nur die helle Sichel sichtbar und der Planet scheinbar neben der Bahn
      night: round(Math.max(0, pos.toward / len) * 0.35),
      // hinter der Sonne verdeckt → Beschriftung ausblenden
      hidden: pos.toward < 0 && Math.hypot(pos.x - SUN.x, pos.y - SUN.y) < SUN.r,
      ...labelAt(pos.x, pos.y, p.r * pos.f * (p.rings ? 2.1 : 1)),
    }
  })
}
type PlanetState = ReturnType<typeof frame>[number]

const daysSinceJ2000 = (ms: number) => (ms - J2000) / DAY_MS
const formatDate = (days: number) =>
  new Date(J2000 + days * DAY_MS).toLocaleDateString('de-DE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Berlin',
  })

const RING_BACK = 'M-2.2 0 A2.2 0.5 0 0 1 2.2 0'
const RING_FRONT = 'M2.2 0 A2.2 0.5 0 0 1 -2.2 0'
const Rings: React.FC<{ d: string; r: number }> = ({ d, r }) => (
  <g transform={`rotate(-14) scale(${r})`} fill="none" strokeLinecap="round">
    <path d={d} stroke="#e8d7ad" strokeOpacity="0.85" strokeWidth="0.34" />
    <path d={d} transform="scale(0.74)" stroke="#bfa877" strokeOpacity="0.6" strokeWidth="0.3" />
  </g>
)

/** Jeder Planet existiert in beiden Ebenen; sichtbar ist nur der passende (keine DOM-Umhängerei). */
const PlanetNode: React.FC<{ s: PlanetState; layer: 'front' | 'back' }> = ({ s, layer }) => {
  const { p } = s
  return (
    <g
      data-planet={`${p.id}-${layer}`}
      transform={`translate(${s.x} ${s.y}) scale(${s.f})`}
      visibility={s.front === (layer === 'front') ? 'visible' : 'hidden'}
    >
      {p.rings && <Rings d={RING_BACK} r={p.r} />}
      <circle r={p.r} fill={p.fill} />
      <circle r={p.r} fill={`url(#kp-shade-${p.id})`} />
      <circle data-night r={p.r} fill="#02060c" fillOpacity={s.night} />
      {p.rings && <Rings d={RING_FRONT} r={p.r} />}
    </g>
  )
}

const Bands: React.FC<{ id: string; stops: string[] }> = ({ id, stops }) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    {stops.map((c, i) => (
      <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />
    ))}
  </linearGradient>
)

export const KeplerOrbit: React.FC<{ className?: string; epoch: number }> = ({
  className,
  epoch,
}) => {
  const svgRef = useRef<SVGSVGElement>(null)
  const dateRef = useRef<HTMLSpanElement>(null)
  const playingRef = useRef(true)
  const resumeRef = useRef<() => void>(() => {})
  const [playing, setPlaying] = useState(true)

  const startDays = daysSinceJ2000(epoch)
  const initial = frame(startDays)
  const initialAsteroids = ASTEROIDS.map((a) => asteroidAt(a, startDays))

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return

    const nodes = PLANETS.map((p) =>
      (['front', 'back'] as const).map((layer) => {
        const g = svg.querySelector<SVGGElement>(`[data-planet="${p.id}-${layer}"]`)!
        return { g, night: g.querySelector('[data-night]')! }
      }),
    )
    const labels = Array.from(svg.querySelectorAll<SVGTextElement>('[data-label]'))
    const grads = PLANETS.map((p) =>
      svg.querySelector<SVGRadialGradientElement>(`#kp-shade-${p.id}`)!,
    )
    const dots = Array.from(svg.querySelectorAll<SVGCircleElement>('[data-asteroid]'))

    // Bahnen im Browser neu setzen: Bahnlinie und Planet stammen so garantiert aus derselben Rechnung,
    // auch wenn das Server-HTML aus einem älteren Stand (Cache) kommt.
    for (const o of ORBITS) {
      svg.querySelector(`[data-orbit="${o.id}-back"]`)?.setAttribute('d', o.back)
      svg.querySelector(`[data-orbit="${o.id}-front"]`)?.setAttribute('d', o.front)
    }

    let days = daysSinceJ2000(Date.now()) // immer ab heute, auch wenn die Seite aus dem Cache kommt
    let shownDay = -1
    const draw = () => {
      frame(days).forEach((s, i) => {
        nodes[i]!.forEach(({ g, night }, layer) => {
          g.setAttribute('transform', `translate(${s.x} ${s.y}) scale(${s.f})`)
          g.setAttribute('visibility', s.front === (layer === 0) ? 'visible' : 'hidden')
          night.setAttribute('fill-opacity', String(s.night))
        })
        labels[i]!.setAttribute('x', String(s.tx))
        labels[i]!.setAttribute('y', String(s.ty))
        labels[i]!.setAttribute('text-anchor', s.anchor)
        labels[i]!.setAttribute('visibility', s.hidden ? 'hidden' : 'visible')
        for (const attr of ['cx', 'fx'] as const) grads[i]!.setAttribute(attr, String(s.lx))
        for (const attr of ['cy', 'fy'] as const) grads[i]!.setAttribute(attr, String(s.ly))
      })
      dots.forEach((dot, i) => {
        const pos = asteroidAt(ASTEROIDS[i]!, days)
        dot.setAttribute('cx', String(pos.x))
        dot.setAttribute('cy', String(pos.y))
      })
      const day = Math.floor(days + 0.5)
      if (day !== shownDay && dateRef.current) {
        shownDay = day
        dateRef.current.textContent = formatDate(days)
      }
    }
    draw()

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let raf = 0
    let visible = true
    let last = 0
    const tick = (now: number) => {
      days += (Math.min(now - last, 100) / 1000) * DAYS_PER_SECOND // nach Tab-Wechsel nicht springen
      last = now
      draw()
      raf = requestAnimationFrame(tick)
    }
    const run = () => {
      cancelAnimationFrame(raf)
      if (!visible || !playingRef.current) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
    resumeRef.current = run

    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting)
      run()
    })
    io.observe(svg)
    run()
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [])

  const toggle = () => {
    playingRef.current = !playingRef.current
    setPlaying(playingRef.current)
    resumeRef.current()
  }

  return (
    <figure className={className}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="block h-auto w-full"
        role="img"
        aria-label="Animation unseres Sonnensystems: Die acht Planeten umlaufen die Sonne auf ihren tatsächlichen Bahnen, ausgehend von ihrer heutigen Stellung."
      >
        <defs>
          <radialGradient id="kp-sun" cx="0.45" cy="0.42" r="0.6">
            <stop offset="0" stopColor="#fffdf4" />
            <stop offset="0.35" stopColor="#fff0b3" />
            <stop offset="0.72" stopColor="#ffcf4f" />
            <stop offset="1" stopColor="#f39c1e" />
          </radialGradient>
          <radialGradient id="kp-glow">
            <stop offset="0" stopColor="#ffd77a" stopOpacity="0.5" />
            <stop offset="0.22" stopColor="#ffc44d" stopOpacity="0.18" />
            <stop offset="0.6" stopColor="#ffb02e" stopOpacity="0.05" />
            <stop offset="1" stopColor="#ffb02e" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="kp-erde" cx="0.4" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#5aa3e6" />
            <stop offset="0.55" stopColor="#2c6fb8" />
            <stop offset="0.8" stopColor="#3d8a5a" />
            <stop offset="1" stopColor="#1f4f8a" />
          </radialGradient>
          <Bands
            id="kp-jupiter"
            stops={[
              '#d9c3a0',
              '#b98d62',
              '#efe1c6',
              '#c4956a',
              '#f0e3cb',
              '#a97c55',
              '#eadbc0',
              '#c9a27c',
              '#d8c2a2',
            ]}
          />
          <Bands
            id="kp-saturn"
            stops={['#e2cc9c', '#f2e4c1', '#d3b67f', '#efdfb8', '#dcc290', '#ecdcb6', '#d1b682']}
          />
          {initial.map((s) => (
            <radialGradient
              key={s.p.id}
              id={`kp-shade-${s.p.id}`}
              cx={s.lx}
              cy={s.ly}
              fx={s.lx}
              fy={s.ly}
              r="0.85"
            >
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.32" />
              <stop offset="0.3" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="0.65" stopColor="#02060c" stopOpacity="0.3" />
              <stop offset="1" stopColor="#02060c" stopOpacity="0.62" />
            </radialGradient>
          ))}
        </defs>

        {/* Hintere Bahnabschnitte und Planeten hinter der Sonne */}
        <g fill="none" stroke="#ffffff" strokeOpacity="0.13" strokeWidth="1">
          {ORBITS.map((o) => (
            <path key={o.id} data-orbit={`${o.id}-back`} d={o.back} />
          ))}
        </g>
        <g fill="#cfc6b6" fillOpacity="0.5">
          {initialAsteroids.map((pos, i) => (
            <circle key={i} data-asteroid cx={pos.x} cy={pos.y} r={ASTEROIDS[i]!.s} />
          ))}
        </g>
        <g>
          {initial.map((s) => (
            <PlanetNode key={s.p.id} s={s} layer="back" />
          ))}
        </g>

        {/* Sonne */}
        <circle cx={SUN.x} cy={SUN.y} r={SUN.r * 7} fill="url(#kp-glow)" />
        <circle cx={SUN.x} cy={SUN.y} r={SUN.r} fill="url(#kp-sun)" />

        {/* Vordere Bahnabschnitte und Planeten davor */}
        <g fill="none" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="1">
          {ORBITS.map((o) => (
            <path key={o.id} data-orbit={`${o.id}-front`} d={o.front} />
          ))}
        </g>
        <g>
          {initial.map((s) => (
            <PlanetNode key={s.p.id} s={s} layer="front" />
          ))}
        </g>

        {/* Beschriftungen ganz oben (auf kleinen Bildschirmen ausgeblendet) */}
        <g
          className="hidden sm:block"
          fontSize="11"
          fill="#ffffff"
          fillOpacity="0.72"
          stroke="#0e1f33"
          strokeOpacity="0.85"
          strokeWidth="3"
          paintOrder="stroke"
          style={{ fontFamily: 'var(--font-sans)', letterSpacing: '0.02em' }}
        >
          {initial.map((s) => (
            <text
              key={s.p.id}
              data-label
              x={s.tx}
              y={s.ty}
              textAnchor={s.anchor}
              visibility={s.hidden ? 'hidden' : 'visible'}
            >
              {s.p.name}
            </text>
          ))}
        </g>
      </svg>

      <figcaption className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-white/55">
        <span className="font-semibold text-white/85 tabular-nums">
          Planetenstellung am <span ref={dateRef}>{formatDate(startDays)}</span>
        </span>
        <button
          type="button"
          onClick={toggle}
          className="rounded border border-white/25 px-2.5 py-0.5 text-white/80 transition-colors hover:border-white/60 hover:text-white motion-reduce:hidden"
        >
          {playing ? 'Anhalten' : 'Weiterlaufen'}
        </button>
        <span className="basis-full">
          Echte Bahnen und Umlaufzeiten (1 Erdjahr ≈ 20 Sekunden). Abstände zwischen den Bahnen
          gestaucht, Planeten nicht maßstäblich.
        </span>
      </figcaption>
    </figure>
  )
}
