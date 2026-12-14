import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { RESUME_FILENAME, RESUME_URL, profile } from '../data'
import { blip, setSound, soundOn } from '../sound'

type Line = { id: number; kind: 'in' | 'out' | 'err'; text: string }

const SECTIONS: Record<string, string> = {
  home: 'top',
  top: 'top',
  about: 'profile',
  profile: 'profile',
  skills: 'skills',
  logs: 'logs',
  experience: 'logs',
  work: 'logs',
  projects: 'projects',
  contact: 'contact',
}

const HELP =
  'commands: resume · about · skills · logs · projects · contact · email · linkedin · github · sound · clear'

function download() {
  const a = document.createElement('a')
  a.href = RESUME_URL
  a.download = RESUME_FILENAME
  document.body.appendChild(a)
  a.click()
  a.remove()
}

function go(id: string) {
  if (id === 'top') window.scrollTo({ top: 0, behavior: 'smooth' })
  else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

export default function Console() {
  const [value, setValue] = useState('')
  const [lines, setLines] = useState<Line[]>([])
  const [time, setTime] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const seq = useRef(0)

  // "/" focuses the console from anywhere
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== input.current) {
        e.preventDefault()
        input.current?.focus()
      }
      if (e.key === 'Escape') input.current?.blur()
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  // IST clock
  useEffect(() => {
    const f = () =>
      setTime(new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit' }))
    f()
    const t = setInterval(f, 1000)
    return () => clearInterval(t)
  }, [])

  // auto-clear the output after a while
  useEffect(() => {
    if (!lines.length) return
    const t = setTimeout(() => setLines([]), 9000)
    return () => clearTimeout(t)
  }, [lines])

  const print = (kind: Line['kind'], text: string) =>
    setLines((l) => [...l, { id: ++seq.current, kind, text }].slice(-4))

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase()
    if (!cmd) return
    print('in', `> ${cmd}`)
    const [head, arg] = cmd.split(/\s+/)
    if (head === 'help' || head === '?') print('out', HELP)
    else if (['resume', 'cv', 'download', 'pdf'].includes(head)) {
      download()
      print('out', `downloading ${RESUME_FILENAME} …`)
    } else if (SECTIONS[head]) {
      go(SECTIONS[head])
      print('out', `opening /${SECTIONS[head]}`)
    } else if (head === 'email' || head === 'mail') {
      window.location.href = `mailto:${profile.email}`
      print('out', `composing mail to ${profile.email}`)
    } else if (head === 'linkedin') {
      window.open(profile.linkedin, '_blank', 'noopener')
      print('out', 'opening linkedin')
    } else if (head === 'github') {
      window.open(profile.github, '_blank', 'noopener')
      print('out', 'opening github')
    } else if (head === 'sound') {
      const next = arg === 'on' ? true : arg === 'off' ? false : !soundOn()
      setSound(next)
      print('out', `sound ${next ? 'on' : 'off'}`)
    } else if (head === 'clear' || head === 'cls') setLines([])
    else if (head === 'whoami') print('out', `${profile.name.toLowerCase()} — ${profile.role.toLowerCase()}, ${profile.location.toLowerCase()}`)
    else if (head === 'sudo') print('err', 'permission denied: nice try')
    else print('err', `command not found: ${head} (try "help")`)
  }

  return (
    <div className="console">
      <AnimatePresence>
        {lines.length > 0 && (
          <motion.div
            className="console-out"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
          >
            {lines.map((l) => (
              <p key={l.id} className={l.kind}>
                {l.text}
              </p>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <form
        className="console-bar"
        onSubmit={(e) => {
          e.preventDefault()
          blip(900, 0.06)
          run(value)
          setValue('')
        }}
      >
        <label htmlFor="cmd" className="prompt">
          &gt;
        </label>
        <input
          id="cmd"
          ref={input}
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            blip(2400 + Math.random() * 600, 0.02)
          }}
          placeholder='type your command — try "help" or "resume"'
          autoComplete="off"
          spellCheck={false}
        />
        <span className="console-hint">
          press <kbd>/</kbd>
        </span>
        <span className="console-status">
          <i /> system online
        </span>
        <span className="console-time">IST {time}</span>
      </form>
    </div>
  )
}
