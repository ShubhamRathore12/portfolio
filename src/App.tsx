import { AnimatePresence, animate, motion, useInView, useScroll, useSpring } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import Console from './components/Console'
import Cursor from './components/Cursor'
import LiquidHero from './components/LiquidHero'
import Loader from './components/Loader'
import Scramble from './components/Scramble'
import SoundRing from './components/SoundRing'
import { RESUME_FILENAME, RESUME_URL, competencies, education, experience, metrics, profile, projects, skills } from './data'
import { onSoundChange, setSound, soundOn } from './sound'

const NAV = [
  { id: 'profile', label: 'Profile' },
  { id: 'skills', label: 'Skills' },
  { id: 'logs', label: 'Logs' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
]

const ease = [0.16, 1, 0.3, 1] as const

/* ---------- small pieces ---------- */

function Rise({ children, i = 0, className }: { children: ReactNode; i?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, delay: i * 0.07, ease }}
    >
      {children}
    </motion.div>
  )
}

/** Each line slides up out of a mask. */
function MaskLines({ lines, className }: { lines: string[]; className?: string }) {
  return (
    <p className={className}>
      {lines.map((l, i) => (
        <span key={i} className="mask">
          <motion.span
            initial={{ y: '110%' }}
            whileInView={{ y: '0%' }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 1, delay: i * 0.08, ease }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </p>
  )
}

function Counter({ value, decimals = 0, prefix = '', suffix = '' }: { value: number; decimals?: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, value, { duration: 1.8, ease, onUpdate: setV })
    return () => c.stop()
  }, [inView, value])
  return (
    <span ref={ref}>
      {prefix}
      {v.toFixed(decimals)}
      {suffix}
    </span>
  )
}

function SectionHead({ page, file, title }: { page: string; file: string; title: string }) {
  return (
    <div className="section-head">
      <div className="section-meta">
        <span>PAGE {page}</span>
        <span className="rule" />
        <Scramble text={file} />
      </div>
      <h2>
        <Scramble text={title} speed={45} />
      </h2>
    </div>
  )
}

function DownloadLink({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <a className={`dl ${className}`} href={RESUME_URL} download={RESUME_FILENAME}>
      {children}
    </a>
  )
}

/* ---------- app ---------- */

export default function App() {
  const [ready, setReady] = useState(() => new URLSearchParams(location.search).get('intro') === '0')
  const [active, setActive] = useState('top')
  const [sound, setSoundState] = useState(soundOn())
  const [openLog, setOpenLog] = useState(0)
  const [copied, setCopied] = useState(false)
  const { scrollYProgress } = useScroll()
  const bar = useSpring(scrollYProgress, { stiffness: 140, damping: 30 })

  useEffect(() => onSoundChange(setSoundState), [])

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    document.querySelectorAll('section[id]').forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  return (
    <>
      <Cursor />
      {!ready && <Loader onDone={() => setReady(true)} />}
      <motion.div className="progress" style={{ scaleX: bar }} />

      {/* ---------- NAV ---------- */}
      <header className="nav">
        <a href="#top" className="brand" aria-label="Back to top">
          <span className="brand-mark">SK</span>
          <span className="brand-name">{profile.name}</span>
        </a>
        <nav>
          {NAV.map((n, i) => (
            <a key={n.id} href={`#${n.id}`} className={active === n.id ? 'on' : ''}>
              <small>0{i + 1}</small>
              {n.label}
            </a>
          ))}
        </nav>
        <div className="nav-right">
          <button className="sound-btn" onClick={() => setSound(!sound)} aria-label={sound ? 'Turn sound off' : 'Turn sound on'}>
            <SoundRing on={sound} size={34} />
          </button>
          <DownloadLink className="pill">Résumé ↓</DownloadLink>
        </div>
      </header>

      <main>
        {/* ---------- HERO ---------- */}
        <section id="top" className="hero">
          <LiquidHero ready={ready} />
          <div className="hero-ui">
            <div className="hero-tl">
              <Scramble text="// initializing" play={ready} />
              <Scramble text="new files in database" play={ready} delay={500} />
              <ul>
                {['shubham_kumar.profile', 'frontend_lead.cfg', 'resume_2026.pdf'].map((f, i) => (
                  <motion.li key={f} initial={{ opacity: 0, x: -10 }} animate={ready ? { opacity: 1, x: 0 } : {}} transition={{ delay: 1.1 + i * 0.25 }}>
                    ▸ {f}
                  </motion.li>
                ))}
              </ul>
            </div>
            <div className="hero-tr">
              <Scramble text="STATUS — ONLINE" play={ready} delay={300} />
              <Scramble text={profile.location.toUpperCase()} play={ready} delay={700} />
              <Scramble text="EXP. 07+ YRS" play={ready} delay={1000} />
            </div>
            <motion.div
              className="hero-bottom"
              initial={{ opacity: 0, y: 24 }}
              animate={ready ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.6, duration: 1.1, ease }}
            >
              <div className="hero-id">
                <h1>
                  <Scramble text={profile.name.toUpperCase()} play={ready} delay={500} speed={40} />
                </h1>
                <p>
                  <span className="hero-role">{profile.role}</span>
                  <span>React · Next.js · React Native · TypeScript</span>
                </p>
              </div>
              <p className="blink">activate console for access…</p>
              <a href="#profile" className="scroll-cue" aria-label="Scroll to profile">
                <span>SCROLL</span>
                <i />
              </a>
            </motion.div>
          </div>
        </section>

        {/* ---------- PROFILE ---------- */}
        <section id="profile" className="block">
          <SectionHead page="002" file="shubham_kumar.profile" title="PROFILE" />
          <MaskLines
            className="statement"
            lines={['I lead frontend for two', 'trading platforms and make', 'them fast, accessible and', 'consistent, from design', 'system to production.']}
          />
          <div className="profile-grid">
            <Rise className="profile-text">
              <p>{profile.summary}</p>
              <div className="tags">
                {competencies.map((c) => (
                  <span key={c}>{c}</span>
                ))}
              </div>
            </Rise>
            <div className="datatable" role="table" aria-label="Key numbers">
              {metrics.map((m, i) => (
                <Rise key={m.label} i={i} className="row">
                  <span className="k">{m.label}</span>
                  <span className="dots" />
                  <strong className="v">
                    <Counter {...m} />
                  </strong>
                </Rise>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- SKILLS (inverted) ---------- */}
        <section id="skills" className="block invert">
          <SectionHead page="003" file="skills.json" title="SKILLS" />
          <div className="skill-rows">
            {skills.map((s, i) => (
              <Rise key={s.key} i={i % 4} className="skill-row">
                <span className="idx">[{String(i + 1).padStart(2, '0')}]</span>
                <h3>{s.label}</h3>
                <ul>
                  {s.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
                <span className="count">{String(s.items.length).padStart(2, '0')} ITEMS</span>
              </Rise>
            ))}
          </div>
        </section>

        {/* ---------- LOGS / EXPERIENCE ---------- */}
        <section id="logs" className="block">
          <SectionHead page="004" file="career.log" title="LOGS" />
          <div className="logs">
            {experience.map((job, j) => {
              const open = openLog === j
              return (
                <Rise key={job.company} i={j} className={`log ${open ? 'open' : ''}`}>
                  <button className="log-head" onClick={() => setOpenLog(open ? -1 : j)} aria-expanded={open}>
                    <span className="log-file">{job.file}</span>
                    <span className="log-role">{job.role}</span>
                    <span className="log-co">{job.company}</span>
                    <span className="log-period">{job.period}</span>
                    <span className={`log-status ${job.status === 'ACTIVE' ? 'live' : ''}`}>{job.status}</span>
                    <span className="log-toggle">{open ? '−' : '+'}</span>
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.ol
                        className="log-body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.6, ease }}
                      >
                        {job.objectives.map((o, k) => (
                          <motion.li
                            key={k}
                            initial={{ opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.15 + k * 0.05 }}
                          >
                            <span className="addr">0x{(k + 1).toString(16).padStart(2, '0').toUpperCase()}</span>
                            <span>{o}</span>
                          </motion.li>
                        ))}
                      </motion.ol>
                    )}
                  </AnimatePresence>
                </Rise>
              )
            })}
            <Rise className="log edu">
              <div className="log-head static">
                <span className="log-file">training.cert</span>
                <span className="log-role">{education.degree}</span>
                <span className="log-co">Education</span>
                <span className="log-period">{education.period}</span>
                <span className="log-status">COMPLETE</span>
                <span className="log-toggle" />
              </div>
            </Rise>
          </div>
        </section>

        {/* ---------- PROJECTS ---------- */}
        <section id="projects" className="block">
          <SectionHead page="005" file="projects/" title="PROJECTS" />
          <div className="projects">
            {projects.map((p, i) => (
              <Rise key={p.title} i={i} className="project">
                <div className="win-bar">
                  <span>▣ {p.file}</span>
                  <span>0{i + 1}/03</span>
                </div>
                <div className="pills" aria-hidden>
                  {Array.from({ length: 14 }, (_, k) => (
                    <i key={k} style={{ animationDelay: `${(k * 0.37 + i) % 2}s`, height: `${20 + ((k * 37 + i * 19) % 70)}%` }} />
                  ))}
                </div>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
                <div className="tags">
                  {p.stack.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </div>
              </Rise>
            ))}
          </div>
        </section>

        {/* ---------- CONTACT ---------- */}
        <section id="contact" className="block contact">
          <SectionHead page="006" file="connect.sh" title="CONTACT" />
          <DownloadLink className="mega">
            <span className="mega-label">Download résumé</span>
            <span className="mega-text" data-text="GET THE FILE ↓">
              GET THE FILE ↓
            </span>
          </DownloadLink>
          <div className="contact-grid">
            <button className="contact-cell" onClick={copyEmail}>
              <small>EMAIL</small>
              <span>{copied ? 'COPIED TO CLIPBOARD ✓' : profile.email}</span>
            </button>
            <a className="contact-cell" href={profile.linkedin} target="_blank" rel="noreferrer">
              <small>LINKEDIN</small>
              <span>/in/shubham-682253128 ↗</span>
            </a>
            <a className="contact-cell" href={profile.github} target="_blank" rel="noreferrer">
              <small>GITHUB</small>
              <span>/shubham-kumar ↗</span>
            </a>
          </div>
          <footer>
            <span>© {new Date().getFullYear()} {profile.name.toUpperCase()}</span>
            <span>BUILT WITH REACT · THREE.JS · WEBGL</span>
            <a href="#top">BACK TO TOP ↑</a>
          </footer>
        </section>
      </main>

      <Console />
    </>
  )
}
