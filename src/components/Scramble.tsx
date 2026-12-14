import { useInView } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

const GLYPHS = '!<>-_\\/[]{}—=+*^?#01ABCDEFXYZ'

/** Text that "decrypts" from random glyphs when it scrolls into view (or when `play` flips true). */
export default function Scramble({
  text,
  className,
  speed = 28,
  delay = 0,
  play,
}: {
  text: string
  className?: string
  speed?: number
  delay?: number
  play?: boolean
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const go = play ?? inView
  const [out, setOut] = useState(() => text.replace(/\S/g, ' '))

  useEffect(() => {
    if (!go) return
    let raf = 0
    let start = 0
    const total = text.length * speed + 300
    const tick = (t: number) => {
      if (!start) start = t + delay
      const el = Math.max(t - start, 0)
      const solved = Math.floor((el / total) * text.length * 1.15)
      let s = ''
      for (let i = 0; i < text.length; i++) {
        const ch = text[i]
        if (ch === ' ' || i < solved) s += ch
        else if (el > 0 && i < solved + 8) s += GLYPHS[(Math.random() * GLYPHS.length) | 0]
        else s += ' '
      }
      setOut(s)
      if (solved < text.length) raf = requestAnimationFrame(tick)
      else setOut(text)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [go, text, speed, delay])

  return (
    <span ref={ref} className={className} aria-label={text}>
      <span aria-hidden>{out}</span>
    </span>
  )
}
