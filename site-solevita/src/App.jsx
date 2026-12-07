import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useMotionValueEvent, useMotionValue, useSpring, useInView, animate } from 'motion/react'

const STORE = 'https://solevitaufficiale.it/products/cuscino-solevita-3-0'
const calm = [0.16, 1, 0.3, 1]

const COLORS = [
  { id: 'bianco', name: 'Bianco', hex: '#F4F4F1' },
  { id: 'azzurro', name: 'Azzurro', hex: '#BFD6E6' },
  { id: 'grigio-chiaro', name: 'Grigio chiaro', hex: '#C9CDCF' },
  { id: 'grigio-scuro', name: 'Grigio scuro', hex: '#4A5157' },
]

const OFFERS = [
  {
    id: 'uno', title: '1 cuscino', price: 59.9, pillows: 1,
    gifts: ['Federa in bambù in più (valore 17,90 €)', 'E-book del sonno (valore 9,90 €)'],
  },
  {
    id: 'coppia', title: 'Pack Coppia', price: 89.9, pillows: 2, tag: 'Per due',
    gifts: ['2 federe in bambù in più', '2 mascherine per dormire 3D', 'E-book del sonno'],
  },
]

const MODES = {
  lato: { label: 'Dormo sul fianco', cm: 12, L: 140, R: 118, head: 90, text: 'Il lato alto (12 cm) riempie lo spazio tra spalla e orecchio: la testa non cade verso il materasso.' },
  schiena: { label: 'Sulla schiena o a pancia in giù', cm: 10, L: 118, R: 140, head: 112, text: 'Giri il cuscino: il lato da 10 cm sostiene la nuca senza spingere il mento verso il petto.' },
}

const FAQ = [
  ['Quale altezza scelgo?', 'Se dormi sul fianco usa il lato da 12 cm. Se dormi sulla schiena o a pancia in giù, giralo e usa il lato da 10 cm. Puoi cambiare quando vuoi.'],
  ['Come si lava?', 'La federa in fibra di bambù si sfila e va in lavatrice a 30 °C. L’imbottitura in memory foam non va lavata in lavatrice.'],
  ['Quanto è grande?', '60 × 40 cm, adatto a una federa standard da guanciale rettangolare.'],
  ['Quando arriva?', 'La spedizione è gratuita in Italia e la consegna richiede 4–5 giorni lavorativi.'],
  ['E se non mi trovo bene?', 'Hai 60 notti per provarlo. Se non sei soddisfatto, ti rimborsiamo.'],
  ['Posso pagare a rate?', 'Sì, con Scalapay. Accettiamo anche carte, Apple Pay, Google Pay, PayPal e Shop Pay.'],
]

const eur = n => n.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' })

const reveal = {
  initial: { opacity: 0, y: 70, filter: 'blur(10px)' },
  whileInView: { opacity: 1, y: 0, filter: 'blur(0px)' },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 1.1, ease: calm },
}
const lift = { whileHover: { y: -8, transition: { type: 'spring', stiffness: 300, damping: 20 } } }

/* Alterne automatiquement les deux hauteurs tant que personne n'a cliqué. */
function useCycle(auto) {
  const [mode, setMode] = useState('lato')
  useEffect(() => {
    if (!auto) return
    const t = setInterval(() => setMode(m => (m === 'lato' ? 'schiena' : 'lato')), 2600)
    return () => clearInterval(t)
  }, [auto])
  return [mode, setMode]
}

/* Bouton qui se laisse attirer par le curseur. */
function Magnetic({ children, ...rest }) {
  const x = useSpring(useMotionValue(0), { stiffness: 200, damping: 14 })
  const y = useSpring(useMotionValue(0), { stiffness: 200, damping: 14 })
  const move = e => {
    const r = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - r.left - r.width / 2) * 0.3)
    y.set((e.clientY - r.top - r.height / 2) * 0.4)
  }
  return <motion.a {...rest} style={{ x, y }} onMouseMove={move} onMouseLeave={() => { x.set(0); y.set(0) }} whileTap={{ scale: 0.95 }}>{children}</motion.a>
}

/* Prix qui défile jusqu'à sa valeur quand il arrive à l'écran. */
function CountUp({ value }) {
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, amount: 0.6 })
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!seen) return
    const c = animate(0, value, { duration: 1.4, ease: calm, onUpdate: setV })
    return () => c.stop()
  }, [seen, value])
  return <span ref={ref}>{eur(seen ? v : 0)}</span>
}

function pillowPath(L, D, R) {
  return `M40 250 L40 ${L + 30} C40 ${L} 70 ${L} 100 ${L} C150 ${L} 170 ${D} 220 ${D} C270 ${D} 300 ${R} 360 ${R} C420 ${R} 460 ${R} 460 ${R + 30} L460 250 Z`
}

/* Vue en coupe : tête, nuque, épaules, oreiller. */
function Section({ mode = 'lato', intro = false, fill = 'var(--pillow)' }) {
  const m = MODES[mode]
  const D = m.head + 55
  const spring = { type: 'spring', stiffness: 140, damping: 16 }
  return (
    <svg viewBox="0 0 640 290" className="scene" role="img"
      aria-label={`Sezione del cuscino: lato da ${m.cm} cm, testa e colonna allineate`}>
      <line x1="0" y1="250" x2="640" y2="250" className="bed" />
      <motion.path className="pillow" fill={fill} initial={false} animate={{ d: pillowPath(m.L, D, m.R) }} transition={spring} />
      {/* repère de hauteur dans le lobe nuque */}
      <motion.line x1="372" x2="372" y2="242" className="dim" initial={false} animate={{ y1: m.R + 12 }} transition={spring} />
      <motion.text x="384" className="dim-t" initial={false} animate={{ y: (m.R + 250) / 2 + 8 }} transition={spring}>{m.cm} cm</motion.text>
      {/* corps : nuque posée sur le lobe, buste posé sur le lit */}
      <motion.rect x="236" width="260" height="40" rx="20" className="body" initial={false} animate={{ y: m.head - 20 }} transition={spring} />
      <motion.rect x="472" width="240" rx="44" className="body" initial={false} animate={{ y: m.head - 48, height: 250 - (m.head - 48) }} transition={spring} />
      <motion.circle cx="220" r="55" className="body" initial={false} animate={{ cy: m.head }} transition={spring} />
      <motion.line x1="150" x2="640" className="align" initial={intro ? { pathLength: 0, y1: m.head, y2: m.head } : false}
        animate={{ pathLength: 1, y1: m.head, y2: m.head }}
        transition={intro ? { pathLength: { delay: 0.9, duration: 1.4, ease: calm }, default: spring } : spring} />
    </svg>
  )
}

function PillowFront({ hex }) {
  return (
    <motion.svg key={hex} initial={{ scale: 0.9, rotate: -3 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 12 }} viewBox="0 0 400 260" className="front" role="img" aria-label="Cuscino Solevita, vista frontale">
      <ellipse cx="200" cy="236" rx="170" ry="12" className="shadow" />
      <motion.rect x="30" y="40" width="340" height="180" rx="46" animate={{ fill: hex }} transition={{ duration: 0.5 }} className="front-body" />
      <path d="M50 110 C140 90 260 90 350 110" className="seam" />
      <path d="M50 160 C140 180 260 180 350 160" className="seam" />
    </motion.svg>
  )
}

function Header({ count, openCart }) {
  return (
    <header className="top">
      <a href="#inizio" className="logo">Solevita</a>
      <nav className="nav scroll" aria-label="Sezioni">
        <a href="#altezze">Le due altezze</a>
        <a href="#materiali">Materiali</a>
        <a href="#colori">Colori</a>
        <a href="#offerte">Offerte</a>
        <a href="#domande">Domande</a>
      </nav>
      <button className="cart-btn" onClick={openCart} aria-label={`Carrello, ${count} articoli`}>
        Carrello <motion.span key={count} className="badge" initial={{ scale: 1.8 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 12 }}>{count}</motion.span>
      </button>
    </header>
  )
}

function Hero() {
  const words = ['Svegliati', 'senza', 'dolore.']
  const [mode] = useCycle(true)
  return (
    <section className="hero band" id="inizio">
      <div className="hero-text">
        <h1>
          {words.map((w, i) => (
            <span key={w} className="mask">
              <motion.span className="w" initial={{ y: '110%', rotate: 6 }} animate={{ y: 0, rotate: 0 }}
                transition={{ delay: 0.2 + i * 0.18, duration: 1.2, ease: calm }}>{w}</motion.span>
            </span>
          ))}
        </h1>
        <motion.p className="lead" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 1, ease: calm }}>
          Spesso il problema non è il collo: è un cuscino che lo tiene piegato 7–8 ore a notte.
          Solevita 3.0 ha due altezze in un solo cuscino. Lo giri e si adatta a come dormi.
        </motion.p>
        <motion.div className="hero-cta" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 1, ease: calm }}>
          <Magnetic className="btn" href="#offerte">Scegli il tuo cuscino · da {eur(59.9)}</Magnetic>
          <ul className="assure">
            <li>Spedizione gratuita in Italia</li>
            <li>60 notti di prova</li>
          </ul>
        </motion.div>
      </div>
      <motion.div className="hero-pic" initial={{ opacity: 0, scale: 0.9, y: 40 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: 0.3, duration: 1.3, ease: calm }}>
        <AnimatePresence mode="wait">
          <motion.span key={mode} className="chip" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: 0.35 }}>
            {MODES[mode].label} · {MODES[mode].cm} cm
          </motion.span>
        </AnimatePresence>
        <Section mode={mode} intro />
        <p className="caption"><span className="key-align" /> testa e colonna in linea, in entrambe le posizioni</p>
      </motion.div>
    </section>
  )
}

function Problem() {
  const rows = [
    ['Cuscino classico', 'L’imbottitura si sposta durante la notte e non c’è un sostegno pensato per la nuca.'],
    ['Ergonomico di vecchia generazione', 'Una sola altezza: va bene per una posizione, meno per le altre.'],
    ['Solevita 3.0', 'Morbido dove appoggia la testa, sostegno sotto la nuca, due altezze da scegliere.'],
  ]
  return (
    <section className="band problem">
      <motion.h2 {...reveal}>Hai già cambiato cuscino più volte?</motion.h2>
      <div className="compare">
        {rows.map(([t, d], i) => (
          <motion.div key={t} className={`cmp${i === 2 ? ' ours' : ''}`} {...reveal} {...lift} transition={{ ...reveal.transition, delay: i * 0.08 }}>
            <h3>{t}</h3><p>{d}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

function Heights() {
  const [auto, setAuto] = useState(true)
  const [mode, setMode] = useCycle(auto)
  const pick = k => { setAuto(false); setMode(k) }
  return (
    <section className="band heights" id="altezze">
      <motion.div className="heights-head" {...reveal}>
        <h2>Due altezze. Un solo gesto.</h2>
        <p>Scegli come dormi e guarda cosa succede alla nuca.</p>
      </motion.div>
      <div className="toggle" role="radiogroup" aria-label="Posizione di sonno">
        {Object.entries(MODES).map(([k, m]) => (
          <button key={k} role="radio" aria-checked={mode === k} className={mode === k ? 'on' : ''} onClick={() => pick(k)}>
            {mode === k && <motion.span layoutId="pill" className="pill" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <span className="lbl">{m.label}</span>
            <span className="cm">{m.cm} cm</span>
          </button>
        ))}
      </div>
      <motion.div className="heights-pic" {...reveal}><Section mode={mode} /></motion.div>
      <AnimatePresence mode="wait">
        <motion.p key={mode} className="heights-text" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
          {MODES[mode].text}
        </motion.p>
      </AnimatePresence>
    </section>
  )
}

function Materials() {
  const specs = [
    ['Memory foam 3.0', 'Cede dove appoggia la testa e sostiene sotto la nuca, così testa e colonna restano in linea.'],
    ['Due altezze', '12 cm per chi dorme sul fianco, 10 cm per chi dorme sulla schiena o a pancia in giù.'],
    ['Federa in bambù', 'In fibra di bambù, sfoderabile e lavabile in lavatrice a 30 °C.'],
    ['60 × 40 cm', 'Misura standard da guanciale: entra in qualsiasi letto.'],
  ]
  return (
    <section className="band materials" id="materiali">
      <motion.h2 {...reveal}>Com’è fatto</motion.h2>
      <dl className="specs">
        {specs.map(([t, d], i) => (
          <motion.div key={t} {...reveal} transition={{ ...reveal.transition, delay: i * 0.06 }}>
            <motion.span className="rule" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.12, duration: 1, ease: calm }} />
            <dt>{t}</dt><dd>{d}</dd>
          </motion.div>
        ))}
      </dl>
    </section>
  )
}

function Colors({ color, setColor }) {
  const c = COLORS.find(x => x.id === color)
  return (
    <section className="band colors" id="colori">
      <motion.div {...reveal}>
        <h2>Quattro colori</h2>
        <p>Scegli la federa che sta meglio con la tua camera. La scelta resta per l’ordine.</p>
        <div className="swatches" role="radiogroup" aria-label="Colore">
          {COLORS.map(x => (
            <motion.button key={x.id} role="radio" aria-checked={x.id === color} className="sw" onClick={() => setColor(x.id)} whileHover={{ y: -3 }} whileTap={{ scale: 0.92 }}>
              <span className="dot" style={{ background: x.hex }} />{x.name}
            </motion.button>
          ))}
        </div>
      </motion.div>
      <div className="colors-pic">
        <PillowFront hex={c.hex} />
        <p className="caption">Colore scelto: {c.name}</p>
      </div>
    </section>
  )
}

function Offers({ color, setColor, add }) {
  const [done, setDone] = useState(null)
  const c = COLORS.find(x => x.id === color)
  const onAdd = o => { add(o); setDone(o.id); setTimeout(() => setDone(null), 1800) }
  return (
    <section className="band offers" id="offerte">
      <motion.div className="offers-head" {...reveal}>
        <h2>Scegli la tua offerta</h2>
        <p>Colore: <strong>{c.name}</strong> ·{' '}
          <select value={color} onChange={e => setColor(e.target.value)} aria-label="Cambia colore">
            {COLORS.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
        </p>
      </motion.div>
      <div className="cards">
        {OFFERS.map((o, i) => (
          <motion.article key={o.id} className={`card${o.tag ? ' feat' : ''}`} {...reveal} {...lift} transition={{ ...reveal.transition, delay: i * 0.1 }}>
            <header>
              <h3>{o.title}</h3>
              {o.tag && <span className="tag">{o.tag}</span>}
            </header>
            <p className="price"><CountUp value={o.price} /></p>
            <p className="per">{o.pillows > 1 ? `${eur(o.price / o.pillows)} a cuscino` : 'Spedizione gratuita inclusa'}</p>
            <ul className="gifts">{o.gifts.map(g => <li key={g}>{g}</li>)}</ul>
            <button className="btn wide" onClick={() => onAdd(o)}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={done === o.id ? 'ok' : 'add'} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={{ duration: 0.2 }}>
                  {done === o.id ? `Aggiunto · ${o.title}, ${c.name.toLowerCase()}` : 'Aggiungi al carrello'}
                </motion.span>
              </AnimatePresence>
            </button>
          </motion.article>
        ))}
      </div>
    </section>
  )
}

function Promise() {
  const items = [
    ['60 notti di prova', 'Dormici due mesi. Se non ti trovi bene, ti rimborsiamo.'],
    ['Spedizione gratuita', 'In tutta Italia, consegna in 4–5 giorni lavorativi.'],
    ['Paghi come vuoi', 'Carte, Apple Pay, Google Pay, PayPal, Shop Pay, o in 3 rate con Scalapay.'],
  ]
  return (
    <section className="band promise">
      {items.map(([t, d], i) => (
        <motion.div key={t} {...reveal} transition={{ ...reveal.transition, delay: i * 0.08 }}>
          <h3>{t}</h3><p>{d}</p>
        </motion.div>
      ))}
    </section>
  )
}

function Faq() {
  return (
    <section className="band faq" id="domande">
      <motion.h2 {...reveal}>Domande frequenti</motion.h2>
      <div className="qs">
        {FAQ.map(([q, a]) => (
          <details key={q}><summary>{q}</summary><p>{a}</p></details>
        ))}
      </div>
    </section>
  )
}

function Cart({ open, close, items, setQty }) {
  const total = items.reduce((s, i) => s + i.price * i.qty, 0)
  useEffect(() => {
    if (!open) return
    const k = e => e.key === 'Escape' && close()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, close])
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="veil" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="drawer" role="dialog" aria-modal="true" aria-label="Carrello"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.45, ease: calm }}>
            <div className="drawer-top">
              <h2>Il tuo carrello</h2>
              <button className="x" onClick={close} aria-label="Chiudi">Chiudi</button>
            </div>
            {items.length === 0 ? (
              <p className="empty">Il carrello è vuoto. <a href="#offerte" onClick={close}>Scegli un’offerta</a></p>
            ) : (
              <>
                <ul className="lines">
                  {items.map(i => (
                    <li key={i.key}>
                      <span className="dot" style={{ background: COLORS.find(c => c.id === i.color).hex }} />
                      <div><strong>{i.title}</strong><small>{COLORS.find(c => c.id === i.color).name}</small></div>
                      <div className="qty">
                        <button onClick={() => setQty(i.key, i.qty - 1)} aria-label="Togli uno">−</button>
                        <span>{i.qty}</span>
                        <button onClick={() => setQty(i.key, i.qty + 1)} aria-label="Aggiungi uno">+</button>
                      </div>
                      <span className="num">{eur(i.price * i.qty)}</span>
                    </li>
                  ))}
                </ul>
                <dl className="sum">
                  <div><dt>Spedizione</dt><dd>Gratuita</dd></div>
                  <div className="tot"><dt>Totale</dt><dd className="num">{eur(total)}</dd></div>
                </dl>
                <a className="btn wide" href={STORE} target="_blank" rel="noopener">Vai al pagamento</a>
                <p className="fine">60 notti di prova · pagamento sicuro sul negozio ufficiale</p>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

export default function App() {
  const [color, setColor] = useState('bianco')
  const [items, setItems] = useState([])
  const [open, setOpen] = useState(false)
  const [bar, setBar] = useState(false)
  const { scrollY, scrollYProgress } = useScroll()
  useMotionValueEvent(scrollY, 'change', v => setBar(v > 520))

  const add = o => {
    const key = `${o.id}-${color}`
    setItems(xs => xs.some(x => x.key === key)
      ? xs.map(x => x.key === key ? { ...x, qty: x.qty + 1 } : x)
      : [...xs, { key, title: o.title, price: o.price, color, qty: 1 }])
    setOpen(true)
  }
  const setQty = (key, q) => setItems(xs => q <= 0 ? xs.filter(x => x.key !== key) : xs.map(x => x.key === key ? { ...x, qty: q } : x))
  const count = items.reduce((s, i) => s + i.qty, 0)

  return (
    <>
      <motion.div className="progress" style={{ scaleX: scrollYProgress }} />
      <Header count={count} openCart={() => setOpen(true)} />
      <main>
        <Hero />
        <Problem />
        <Heights />
        <Materials />
        <Colors color={color} setColor={setColor} />
        <Offers color={color} setColor={setColor} add={add} />
        <Promise />
        <Faq />
      </main>
      <footer className="foot band">
        <p className="logo">Solevita</p>
        <p>Cuscino 3.0 · memory foam · due altezze · Italia</p>
        <p><a href={STORE} target="_blank" rel="noopener">Negozio ufficiale</a> · © 2026 Solevita</p>
      </footer>
      <AnimatePresence>
        {bar && !open && (
          <motion.div className="sticky" initial={{ y: 90 }} animate={{ y: 0 }} exit={{ y: 90 }} transition={{ duration: 0.35, ease: calm }}>
            <span>Solevita 3.0 · da <strong>{eur(59.9)}</strong></span>
            <a className="btn" href="#offerte">Scegli</a>
          </motion.div>
        )}
      </AnimatePresence>
      <Cart open={open} close={() => setOpen(false)} items={items} setQty={setQty} />
    </>
  )
}
