import React from 'react'
import { AbsoluteFill, staticFile, useCurrentFrame, spring, interpolate, delayRender, continueRender } from 'remotion'

const hd = delayRender('fonts-styles')
Promise.all([['Anton', 'Anton'], ['Archivo', 'Archivo'], ['Bungee', 'Bungee'], ['DMSerif', 'DMSerifDisplay'], ['SpaceMono', 'SpaceMono'], ['RubikMono', 'RubikMonoOne']]
  .map(([n, f]) => new FontFace(n, `url(${staticFile(f + '.woff2')})`).load()))
  .then(fs => { fs.forEach(f => document.fonts.add(f)); continueRender(hd) })

const WORDS = ['Il', 'n’y', 'a', 'pas', 'de', 'formation', 'miracle.']
const STEP = 9
const sp = (f: number, at: number, d = 12, s = 180) => spring({ frame: f - at, fps: 30, config: { damping: d, stiffness: s } })
const Label = ({ n, name, dark = true }: { n: number; name: string; dark?: boolean }) => (
  <div style={{ position: 'absolute', top: 60, left: 60, fontFamily: 'Archivo', fontSize: 54, color: dark ? '#fff' : '#111', opacity: 0.85 }}>{n}. {name}</div>
)

const Impact = () => {
  const f = useCurrentFrame()
  return <AbsoluteFill style={{ background: '#0B0B0F', justifyContent: 'center', alignItems: 'center', padding: 80 }}>
    <Label n={1} name="Impact (ta vidéo actuelle)" />
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 30px' }}>
      {WORDS.map((w, i) => { const p = sp(f, i * STEP); const hot = i === 3 || i === 6
        return <span key={i} style={{ fontFamily: 'Anton', fontSize: hot ? 230 : 170, textTransform: 'uppercase', lineHeight: 1.05, color: hot ? (i === 6 ? '#FF2D2D' : '#FFD60A') : '#fff', opacity: f >= i * STEP ? 1 : 0, transform: `translateY(${(1 - p) * 80}px) scale(${0.5 + p * 0.5})`, display: 'inline-block' }}>{w}</span> })}
    </div>
  </AbsoluteFill>
}

const Karaoke = () => {
  const f = useCurrentFrame()
  const cur = Math.min(WORDS.length - 1, Math.floor(f / STEP))
  return <AbsoluteFill style={{ background: 'linear-gradient(#2a3440, #0d1014)', justifyContent: 'flex-end', alignItems: 'center', padding: '0 70px 520px' }}>
    <Label n={2} name="Karaoké TikTok" />
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '18px 22px' }}>
      {WORDS.map((w, i) => { const on = i === cur, p = sp(f, i * STEP, 10, 260)
        return <span key={i} style={{ fontFamily: 'Archivo', fontWeight: 600, fontSize: 120, color: '#fff', padding: '4px 22px', borderRadius: 22, background: on ? '#2BD576' : 'transparent', textShadow: on ? 'none' : '0 6px 0 rgba(0,0,0,.7)', transform: `scale(${on ? 1 + 0.12 * p : 1}) rotate(${on ? -2 : 0}deg)`, display: 'inline-block', opacity: i <= cur ? 1 : 0.35 }}>{w}</span> })}
    </div>
  </AbsoluteFill>
}

const Editorial = () => {
  const f = useCurrentFrame()
  const line = interpolate(f, [6 * STEP + 6, 6 * STEP + 30], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  return <AbsoluteFill style={{ background: '#F7F7F5', justifyContent: 'center', padding: '0 110px' }}>
    <Label n={3} name="Éditorial" dark={false} />
    <div style={{ fontFamily: 'DMSerif', fontSize: 190, lineHeight: 1.0, color: '#111', letterSpacing: '-0.02em' }}>
      {WORDS.map((w, i) => { const o = interpolate(f, [i * STEP, i * STEP + 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
        return <span key={i} style={{ opacity: o, filter: `blur(${(1 - o) * 12}px)`, position: 'relative', display: 'inline-block', marginRight: 40 }}>{w}
          {i === 6 && <svg viewBox="0 0 600 60" style={{ position: 'absolute', left: 0, bottom: -30, width: '100%', overflow: 'visible' }}><path d="M5 40 C150 10 300 55 595 18" stroke="#2450B8" strokeWidth="14" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - line} /></svg>}
        </span> })}
    </div>
  </AbsoluteFill>
}

const Neon = () => {
  const f = useCurrentFrame()
  const flick = (i: number) => (f > i * STEP && f < i * STEP + 8 ? (f % 2 ? 0.25 : 1) : 1)
  return <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 50%, #1b0e2e, #07050c 70%)', justifyContent: 'center', alignItems: 'center', padding: 80 }}>
    <Label n={4} name="Néon" />
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px 34px' }}>
      {WORDS.map((w, i) => { const c = i >= 5 ? '#FF4FD8' : '#5CF2FF'
        return <span key={i} style={{ fontFamily: 'RubikMono', fontSize: i >= 5 ? 130 : 110, color: '#fff', textTransform: 'uppercase', opacity: f >= i * STEP ? flick(i) : 0, textShadow: `0 0 10px ${c}, 0 0 30px ${c}, 0 0 70px ${c}`, display: 'inline-block' }}>{w}</span> })}
    </div>
  </AbsoluteFill>
}

const Sticker = () => {
  const f = useCurrentFrame()
  const cols = ['#FFD60A', '#FF5C8A', '#5CF2FF', '#FFFFFF', '#2BD576', '#FF8A00', '#FF2D2D']
  return <AbsoluteFill style={{ background: '#2450B8', justifyContent: 'center', alignItems: 'center', padding: 70 }}>
    <Label n={5} name="Stickers" />
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '30px 26px' }}>
      {WORDS.map((w, i) => { const p = sp(f, i * STEP, 8, 260); const r = [-6, 4, -3, 7, -5, 3, -4][i]
        return <span key={i} style={{ fontFamily: 'Bungee', fontSize: i === 6 ? 150 : 110, color: '#111', background: cols[i], padding: '10px 30px', borderRadius: 18, border: '8px solid #111', boxShadow: '12px 14px 0 #111', transform: `rotate(${r}deg) scale(${f >= i * STEP ? interpolate(p, [0, 1], [2.2, 1]) : 0})`, display: 'inline-block' }}>{w}</span> })}
    </div>
  </AbsoluteFill>
}

const Terminal = () => {
  const f = useCurrentFrame()
  const full = WORDS.join(' ')
  const chars = Math.min(full.length, Math.floor(f * 0.75))
  const glitch = chars === full.length && f % 14 < 3
  return <AbsoluteFill style={{ background: '#030805', justifyContent: 'center', padding: '0 90px' }}>
    <Label n={6} name="Terminal / glitch" />
    <div style={{ fontFamily: 'SpaceMono', fontSize: 110, lineHeight: 1.25, color: '#39FF88', textShadow: '0 0 18px rgba(57,255,136,.6)', transform: glitch ? 'translateX(14px) skewX(-8deg)' : undefined }}>
      <span style={{ opacity: 0.6 }}>&gt; </span>{full.slice(0, chars)}<span style={{ opacity: f % 20 < 10 ? 1 : 0 }}>█</span>
    </div>
  </AbsoluteFill>
}

export const STYLES = [Impact, Karaoke, Editorial, Neon, Sticker, Terminal]

export const Showcase = () => (
  <AbsoluteFill style={{ background: '#000', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gridTemplateRows: '1fr 1fr', gap: 12, padding: 12 }}>
    {STYLES.map((S, i) => (
      <div key={i} style={{ position: 'relative', overflow: 'hidden', borderRadius: 18 }}>
        <div style={{ width: 1080, height: 1920, transform: 'scale(0.3)', transformOrigin: '0 0', position: 'absolute' }}><S /></div>
      </div>
    ))}
  </AbsoluteFill>
)
