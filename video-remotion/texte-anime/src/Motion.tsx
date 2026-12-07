import React from 'react'
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate, Easing, delayRender, continueRender } from 'remotion'

const h = delayRender('fonts')
Promise.all([
  new FontFace('Anton', `url(${staticFile('Anton.woff2')})`).load(),
  new FontFace('Archivo', `url(${staticFile('Archivo.woff2')})`).load(),
]).then(fs => { fs.forEach(f => document.fonts.add(f)); continueRender(h) })

const Y = '#FFD60A', R = '#FF2D2D', INK = '#0B0B0F', W = '#FFFFFF', G = '#2BD576'
const FPS = 30, PER_WORD = 8, HOLD = 26

type Icon = 'cart' | 'signs' | 'check' | 'fakes' | 'scribble' | 'phone' | 'sparkle' | 'strike' | 'clock' | 'burst' | 'socials' | 'mega'
type Scene = { text: string; hot: string[]; bg: string; fg: string; accent: string; icon: Icon; big?: boolean }

// Le texte d'Halim, découpé en idées. Un mot entre * est mis en avant.
const SCENES: Scene[] = [
  { text: 'Tu veux te lancer dans l’e-commerce', hot: ['e-commerce'], bg: INK, fg: W, accent: Y, icon: 'cart' },
  { text: 'et tu ne sais pas par où commencer,', hot: ['où', 'commencer,'], bg: INK, fg: W, accent: Y, icon: 'signs' },
  { text: 'c’est normal.', hot: ['normal.'], bg: Y, fg: INK, accent: INK, icon: 'check', big: true },
  { text: 'Avec tous les faux formateurs qu’il y a actuellement,', hot: ['faux', 'formateurs'], bg: INK, fg: W, accent: R, icon: 'fakes' },
  { text: 'ça devient très compliqué.', hot: ['compliqué.'], bg: INK, fg: W, accent: R, icon: 'scribble' },
  { text: 'Tu passes des heures à scroller sur les réseaux sociaux', hot: ['heures', 'scroller'], bg: INK, fg: W, accent: Y, icon: 'phone' },
  { text: 'pour trouver la formation miracle.', hot: ['miracle.'], bg: INK, fg: W, accent: Y, icon: 'sparkle' },
  { text: 'Je tiens à te le dire tout de suite :', hot: ['tout', 'de', 'suite'], bg: W, fg: INK, accent: R, icon: 'mega' },
  { text: 'il n’y a pas de formation miracle.', hot: ['pas', 'miracle.'], bg: R, fg: W, accent: INK, icon: 'strike', big: true },
  { text: 'J’ai passé plus de 7 heures à me former en e-commerce', hot: ['7', 'heures'], bg: INK, fg: W, accent: Y, icon: 'clock' },
  { text: 'et ce que j’ai appris est vraiment une dinguerie.', hot: ['dinguerie.'], bg: Y, fg: INK, accent: R, icon: 'burst', big: true },
  { text: 'La plus grosse des valeurs est souvent sur YouTube ou sur Twitter.', hot: ['valeurs', 'YouTube', 'Twitter.'], bg: INK, fg: W, accent: Y, icon: 'socials' },
]

const words = (s: Scene) => s.text.split(' ')
const len = (s: Scene) => words(s).length * PER_WORD + HOLD + (s.big ? 10 : 0)
const STARTS = SCENES.reduce<number[]>((a, s, i) => [...a, i ? a[i - 1] + len(SCENES[i - 1]) : 0], [])
export const TOTAL = STARTS[SCENES.length - 1] + len(SCENES[SCENES.length - 1]) + 20

const useSp = (at = 0, cfg = { damping: 12, stiffness: 170 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig()
  return spring({ frame: f - at, fps, config: cfg })
}
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const

/* ---------- Illustrations ---------- */
const IconView: React.FC<{ icon: Icon; s: Scene; n: number }> = ({ icon, s, n }) => {
  const f = useCurrentFrame()
  const p = useSp(4)
  const a = s.accent, fg = s.fg
  const stroke = { stroke: fg, strokeWidth: 14, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' }
  const box = (c: React.ReactNode, vb = '0 0 400 400') => <svg viewBox={vb} width="560" height="560" style={{ overflow: 'visible' }}>{c}</svg>
  switch (icon) {
    case 'cart': {
      const x = interpolate(p, [0, 1], [-520, 0])
      return box(<g transform={`translate(${x} 0)`}>
        <path d="M40 90 H95 L135 270 H320 L355 140 H110" {...stroke} />
        <rect x="140" y="160" width="60" height="60" rx="8" fill={a} transform={`translate(0 ${interpolate(useSp(16), [0, 1], [-300, 0])})`} />
        <rect x="215" y="150" width="70" height="70" rx="8" fill={W} opacity=".9" transform={`translate(0 ${interpolate(useSp(22), [0, 1], [-300, 0])})`} />
        <circle cx="160" cy="320" r="22" fill={fg} style={{ transformOrigin: '160px 320px', transform: `rotate(${f * 12}deg)` }} />
        <circle cx="300" cy="320" r="22" fill={fg} />
      </g>)
    }
    case 'signs': return box(<g>
      <rect x="190" y="80" width="20" height="290" fill={fg} />
      {[[-1, 120, a], [1, 190, W], [-1, 260, a]].map(([d, y, c], i) => {
        const q = useSp(6 + i * 6)
        const wob = Math.sin((f + i * 20) / 6) * 8
        return <g key={i} transform={`translate(200 ${y}) rotate(${wob}) scale(${q})`}>
          <path d={d === 1 ? 'M0 -30 H130 L165 0 L130 30 H0 Z' : 'M0 -30 H-130 L-165 0 L-130 30 H0 Z'} fill={c as string} />
        </g>
      })}
      {[0, 1, 2].map(i => <text key={i} x={60 + i * 130} y={60} fontFamily="Anton" fontSize="90" fill={a} opacity={interpolate((f + i * 12) % 36, [0, 10, 36], [0, 1, 0])} transform={`translate(0 ${-((f + i * 12) % 36) * 2})`}>?</text>)}
    </g>)
    case 'check': {
      const d = interpolate(useSp(6, { damping: 20, stiffness: 120 }), [0, 1], [400, 0])
      return box(<g>
        <circle cx="200" cy="200" r={150 * p} fill={s.bg === Y ? INK : G} />
        <path d="M130 205 L180 255 L275 150" stroke={s.bg === Y ? Y : W} strokeWidth="30" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="400" strokeDashoffset={d} />
      </g>)
    }
    case 'fakes': return box(<g>
      {[0, 1, 2, 3, 4, 5].map(i => {
        const q = useSp(i * 4), x = 70 + (i % 3) * 130, y = 110 + Math.floor(i / 3) * 170
        const xq = useSp(18 + i * 4, { damping: 9, stiffness: 260 })
        return <g key={i} transform={`translate(${x} ${y}) scale(${q})`}>
          <circle cx="0" cy="-20" r="34" fill={fg} opacity=".9" /><path d="M-55 70 Q0 10 55 70 Z" fill={fg} opacity=".9" />
          <g transform={`scale(${xq})`} opacity={xq}><path d="M-48 -60 L48 70 M48 -60 L-48 70" stroke={R} strokeWidth="16" strokeLinecap="round" /></g>
        </g>
      })}
    </g>)
    case 'scribble': {
      const off = interpolate(f, [4, 50], [2600, 0], { ...clamp, easing: Easing.out(Easing.cubic) })
      return box(<path d="M40 200 C80 60 160 340 200 180 S300 40 330 200 S120 330 90 250 S260 100 300 300 S60 120 160 120 S360 260 360 160" stroke={a} strokeWidth="14" fill="none" strokeLinecap="round" strokeDasharray="2600" strokeDashoffset={off} transform={`rotate(${Math.sin(f / 5) * 3} 200 200)`} />)
    }
    case 'phone': {
      const scroll = (f * 14) % 120
      return box(<g transform={`translate(0 ${interpolate(p, [0, 1], [500, 0])})`}>
        <rect x="110" y="20" width="180" height="360" rx="34" fill={INK} stroke={fg} strokeWidth="12" />
        <clipPath id="scr"><rect x="124" y="36" width="152" height="328" rx="22" /></clipPath>
        <g clipPath="url(#scr)">{Array.from({ length: 6 }).map((_, i) => <g key={i} transform={`translate(0 ${i * 120 - scroll})`}>
          <rect x="134" y="46" width="132" height="76" rx="10" fill={i % 2 ? a : '#3A3A44'} /><rect x="134" y="128" width="90" height="10" rx="5" fill="#55555F" />
        </g>)}</g>
        <g transform="translate(330 70)"><circle r="52" fill={W} /><line x1="0" y1="0" x2="0" y2="-34" stroke={INK} strokeWidth="8" strokeLinecap="round" transform={`rotate(${f * 18})`} /><line x1="0" y1="0" x2="22" y2="0" stroke={INK} strokeWidth="8" strokeLinecap="round" transform={`rotate(${f * 1.5})`} /></g>
      </g>)
    }
    case 'sparkle': return box(<g>
      {[[200, 200, 1], [90, 110, .45], [320, 120, .35], [300, 310, .5], [100, 300, .3]].map(([x, y, k], i) => {
        const q = useSp(i * 5), r = Math.sin((f + i * 9) / 7) * 0.12 + 1
        return <path key={i} transform={`translate(${x} ${y}) scale(${(k as number) * q * r}) rotate(${f * (i % 2 ? 2 : -2)})`} d="M0 -120 C10 -30 30 -10 120 0 C30 10 10 30 0 120 C-10 30 -30 10 -120 0 C-30 -10 -10 -30 0 -120 Z" fill={i ? W : a} />
      })}
    </g>)
    case 'strike': {
      const q = useSp(n * PER_WORD - 6, { damping: 10, stiffness: 200 })
      return box(<g>
        <text x="200" y="240" textAnchor="middle" fontFamily="Anton" fontSize="130" fill={W} opacity=".95">MIRACLE</text>
        <line x1="10" y1="230" x2={10 + 380 * q} y2="160" stroke={INK} strokeWidth="26" strokeLinecap="round" />
      </g>)
    }
    case 'clock': {
      const v = Math.round(interpolate(f, [10, 60], [0, 7], { ...clamp, easing: Easing.out(Easing.cubic) }))
      return box(<g>
        <circle cx="200" cy="200" r="160" fill="none" stroke={fg} strokeWidth="14" />
        <circle cx="200" cy="200" r="160" fill="none" stroke={a} strokeWidth="14" strokeDasharray="1005" strokeDashoffset={1005 * (1 - v / 12)} transform="rotate(-90 200 200)" />
        <text x="200" y="250" textAnchor="middle" fontFamily="Anton" fontSize="150" fill={a}>{v} H</text>
      </g>)
    }
    case 'burst': return box(<g transform={`translate(200 200) rotate(${f * 1.2}) scale(${useSp(2, { damping: 7, stiffness: 200 })}) translate(-200 -200)`}>
      <path d={Array.from({ length: 24 }).map((_, i) => { const r = i % 2 ? 110 : 190, t = (i / 24) * Math.PI * 2; return `${i ? 'L' : 'M'}${200 + r * Math.cos(t)} ${200 + r * Math.sin(t)}` }).join(' ') + 'Z'} fill={s.accent} />
      <circle cx="200" cy="200" r="70" fill={s.bg} />
    </g>)
    case 'mega': {
      const pulse = (f % 24) / 24
      return box(<g transform={`translate(${interpolate(p, [0, 1], [-400, 0])} 0) rotate(-12 200 200)`}>
        <path d="M70 170 L230 90 L230 310 L70 230 Z" fill={INK} /><rect x="40" y="165" width="50" height="70" rx="12" fill={INK} />
        <rect x="100" y="230" width="34" height="90" rx="12" fill={INK} />
        {[0, 1, 2].map(k => <path key={k} d={`M${270 + k * 40} 130 Q${320 + k * 50} 200 ${270 + k * 40} 270`} stroke={R} strokeWidth="16" fill="none" strokeLinecap="round" opacity={interpolate((pulse + k / 3) % 1, [0, .2, 1], [0, 1, 0])} />)}
      </g>)
    }
    case 'socials': {
      const q1 = useSp(n * PER_WORD - 30), q2 = useSp(n * PER_WORD - 8), g = useSp(6)
      return box(<g>
        <g transform={`translate(200 60) scale(${g * 1.4}) rotate(${Math.sin(f / 8) * 8})`}><path d="M0 -60 L50 -20 L0 70 L-50 -20 Z" fill={a} /><path d="M-50 -20 H50 M0 -60 L-18 -20 L0 70 L18 -20 Z" stroke={INK} strokeWidth="5" fill="none" /></g>
        <g transform={`translate(110 280) scale(${q1})`}><rect x="-90" y="-62" width="180" height="124" rx="38" fill={R} /><path d="M-22 -36 L40 0 L-22 36 Z" fill={W} /></g>
        <g transform={`translate(300 280) scale(${q2})`}><rect x="-80" y="-80" width="160" height="160" rx="36" fill={W} /><path d="M-40 -42 L40 42 M40 -42 L-40 42" stroke={INK} strokeWidth="18" strokeLinecap="round" /></g>
      </g>)
    }
  }
}

/* ---------- Une scène ---------- */
const SceneView: React.FC<{ s: Scene; i: number }> = ({ s, i }) => {
  const f = useCurrentFrame()
  const ws = words(s), n = ws.length, L = len(s)
  const exit = interpolate(f, [L - 6, L], [0, 1], clamp)
  const enter = useSp(0, { damping: 16, stiffness: 140 })
  const shake = s.big ? Math.sin(f * 2.4) * interpolate(f, [n * PER_WORD, n * PER_WORD + 14], [14, 0], clamp) : 0
  const size = s.big ? 150 : n > 9 ? 96 : 112
  return (
    <AbsoluteFill style={{ backgroundColor: s.bg, clipPath: `circle(${interpolate(enter, [0, 1], [0, 150])}% at 50% ${i % 2 ? 30 : 70}%)` }}>
      <AbsoluteFill style={{ transform: `translate(${shake}px, ${-exit * 120}px)`, opacity: 1 - exit, padding: '0 80px 80px', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ height: 600, display: 'grid', placeItems: 'center' }}><IconView icon={s.icon} s={s} n={n} /></div>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 24px', marginTop: 60, maxWidth: 920 }}>
          {ws.map((w, k) => {
            const at = k * PER_WORD
            const p = spring({ frame: f - at, fps: FPS, config: { damping: 11, stiffness: 190 } })
            const hot = s.hot.includes(w)
            return (
              <span key={k} style={{
                display: 'inline-block', fontFamily: hot || s.big ? 'Anton' : 'Archivo', fontWeight: 600,
                fontSize: hot ? size * 1.18 : size * (s.big ? 1 : 0.78), lineHeight: 1.05, letterSpacing: hot ? 0 : '-0.01em',
                textTransform: hot || s.big ? 'uppercase' : 'none', color: hot ? s.accent : s.fg,
                opacity: f >= at ? 1 : 0, transform: `translateY(${interpolate(p, [0, 1], [70, 0])}px) scale(${interpolate(p, [0, 1], [hot ? 1.8 : 0.6, 1])}) rotate(${hot ? interpolate(p, [0, 1], [-8, 0]) : 0}deg)`,
                background: hot && s.bg === INK ? undefined : undefined,
              }}>{w}</span>
            )
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}

export const Motion = () => {
  const f = useCurrentFrame()
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      {SCENES.map((s, i) => (
        <Sequence key={i} from={STARTS[i]} durationInFrames={len(s) + (i === SCENES.length - 1 ? 20 : 8)}>
          <SceneView s={s} i={i} />
        </Sequence>
      ))}
      <div style={{ position: 'absolute', left: 0, bottom: 0, height: 14, width: `${(f / TOTAL) * 100}%`, background: Y }} />
    </AbsoluteFill>
  )
}
