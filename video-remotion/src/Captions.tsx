import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate, Easing } from 'remotion'
import { continueRender, delayRender } from 'remotion'

const fontFamily = 'Anton'
const h = delayRender('Anton')
new FontFace('Anton', `url(${staticFile('Anton.woff2')}) format('woff2')`).load().then(f => { document.fonts.add(f); continueRender(h) })
const YELLOW = '#FFD60A'
const RED = '#FF2D2D'

type W = { t: string; s: number; e: number; hot?: 'yellow' | 'red' | 'big' }
type Chunk = { s: number; e: number; words: W[]; size?: number; icon?: 'car' | 'x2'; style?: 'shout' | 'down' }

// Timings (secondes) issus de la transcription Whisper mot par mot.
const CHUNKS: Chunk[] = [
  { s: 0.0, e: 1.48, words: [{ t: 'Il', s: 0.6, e: 0.96 }, { t: 'est', s: 0.96, e: 1.2 }, { t: 'là', s: 1.2, e: 1.48 }] },
  { s: 1.48, e: 2.06, size: 190, words: [{ t: 'Gram,', s: 1.48, e: 1.7, hot: 'yellow' }] },
  { s: 2.08, e: 3.0, words: [{ t: 'première', s: 2.08, e: 2.26 }, { t: 'phrase,', s: 2.26, e: 2.66, hot: 'yellow' }] },
  { s: 3.06, e: 3.66, icon: 'x2', words: [{ t: 'première', s: 3.06, e: 3.34 }, { t: 'phrase', s: 3.34, e: 3.66, hot: 'yellow' }] },
  { s: 3.66, e: 4.08, words: [{ t: 'comme il', s: 3.66, e: 3.96 }, { t: 'me demande', s: 3.96, e: 4.08 }] },
  { s: 4.08, e: 5.3, icon: 'car', words: [{ t: 'dans la', s: 4.08, e: 4.3 }, { t: 'voiture', s: 4.3, e: 4.78, hot: 'yellow' }] },
  { s: 5.36, e: 6.2, size: 200, style: 'shout', words: [{ t: 'PUTAIN !', s: 5.36, e: 6.2, hot: 'red' }] },
  { s: 6.2, e: 7.38, size: 170, style: 'shout', words: [{ t: 'PUTAIN,', s: 6.2, e: 7.02, hot: 'red' }, { t: 'PUTAIN', s: 7.14, e: 7.38, hot: 'red' }] },
  { s: 7.38, e: 8.5, size: 200, words: [{ t: 'FRÈRE,', s: 7.38, e: 8.44, hot: 'yellow' }] },
  { s: 8.52, e: 10.14, style: 'down', words: [{ t: 'frère', s: 8.52, e: 8.82 }, { t: 'je suis', s: 8.82, e: 8.98 }, { t: 'DÉGOÛTÉ !', s: 8.98, e: 9.98, hot: 'big' }] },
]

const Car = ({ p }: { p: number }) => (
  <svg width="220" height="120" viewBox="0 0 220 120" style={{ transform: `translateX(${interpolate(p, [0, 1], [-260, 0])}px) scale(${p})` }}>
    <path d="M20 80 L36 44 Q42 32 56 32 L150 32 Q164 32 172 42 L196 72 Q206 74 206 86 L206 92 L14 92 L14 86 Q14 80 20 80 Z" fill={YELLOW} stroke="#000" strokeWidth="6" strokeLinejoin="round" />
    <path d="M52 44 L148 44 L166 70 L40 70 Z" fill="#000" opacity=".35" />
    <circle cx="58" cy="94" r="16" fill="#111" stroke="#000" strokeWidth="6" /><circle cx="164" cy="94" r="16" fill="#111" stroke="#000" strokeWidth="6" />
  </svg>
)

export const Captions = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const t = frame / fps
  const sp = (at: number, cfg = { damping: 12, stiffness: 180 }) => spring({ frame: frame - at * fps, fps, config: cfg })

  // Caméra : punch-in sur « Putain », tremblement, poussée lente sur « dégoûté ».
  const punch = sp(5.36, { damping: 8, stiffness: 220 }) * 0.1 - sp(7.38, { damping: 14, stiffness: 120 }) * 0.06
  const push = interpolate(t, [8.98, 10.1], [0, 0.12], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) })
  const shaking = (t > 5.36 && t < 7.4) || (t > 8.98 && t < 9.6)
  const amp = shaking ? (t > 8.98 ? 10 : 18) : 0
  const sx = Math.sin(frame * 2.7) * amp, sy = Math.cos(frame * 3.3) * amp
  const gray = interpolate(t, [8.98, 9.4], [0, 0.85], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const flash = (at: number) => interpolate(t, [at, at + 0.35], [0.45, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) * (t >= at ? 1 : 0)
  const red = Math.max(flash(5.36), flash(6.2), flash(7.14))

  const chunk = CHUNKS.find(c => t >= c.s && t < c.e)

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px) scale(${1 + punch + push})`, filter: `grayscale(${gray}) contrast(${1 + gray * 0.2})` }}>
        <OffthreadVideo src={staticFile('video.mp4')} />
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: RED, opacity: red, mixBlendMode: 'multiply' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(transparent 50%, rgba(0,0,0,.55))' }} />

      {chunk && (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', top: chunk.style === 'shout' ? 0 : 560 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '24px 28px', maxWidth: 940, transform: chunk.style === 'shout' ? `rotate(${Math.sin(frame * 1.9) * 3}deg)` : undefined }}>
            {chunk.words.map((w, i) => {
              const p = sp(w.s)
              const on = t >= w.s
              const active = t >= w.s && t < w.e + 0.08
              const size = (chunk.size ?? 120) * (w.hot === 'big' ? 1.5 : 1)
              const color = w.hot === 'red' ? RED : w.hot === 'yellow' && active ? YELLOW : w.hot === 'big' ? '#fff' : active ? YELLOW : '#fff'
              const drop = w.hot === 'big' ? interpolate(sp(w.s, { damping: 7, stiffness: 160 }), [0, 1], [-400, 0]) : interpolate(p, [0, 1], [60, 0])
              return (
                <span key={i} style={{
                  fontFamily, fontSize: size, lineHeight: 1.02, textTransform: 'uppercase', color, opacity: on ? 1 : 0,
                  transform: `translateY(${drop}px) scale(${interpolate(p, [0, 1], [0.4, 1]) * (active && !w.hot ? 1.08 : 1)})`,
                  WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', textShadow: '0 12px 0 rgba(0,0,0,.6)',
                  display: 'inline-block', whiteSpace: 'nowrap',
                }}>{w.t}</span>
              )
            })}
          </div>
          {chunk.icon === 'car' && <div style={{ marginTop: 30 }}><Car p={sp(4.3)} /></div>}
          {chunk.icon === 'x2' && (
            <div style={{ position: 'absolute', top: 'calc(50% - 230px)', right: 120, fontFamily, fontSize: 110, color: '#000', background: YELLOW, padding: '6px 34px', borderRadius: 30, border: '8px solid #000', transform: `rotate(${interpolate(sp(3.1), [0, 1], [-40, 12])}deg) scale(${sp(3.1)})` }}>×2</div>
          )}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  )
}
