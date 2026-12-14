import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { setSound } from '../sound'
import SoundRing from './SoundRing'

const PATHS = [
  'HTTPS://SHUBHAM.DEV/BOOT/KERNEL_07',
  'HTTPS://SHUBHAM.DEV/CAREER/SMC_GLOBAL',
  'HTTPS://SHUBHAM.DEV/SKILLS/REACT_NEXT_TS',
  'HTTPS://SHUBHAM.DEV/PERF/LCP_1.8S',
  'HTTPS://SHUBHAM.DEV/DATABASE/RESUME.PDF',
]

export default function Loader({ onDone }: { onDone: () => void }) {
  const [p, setP] = useState(0)
  const [visible, setVisible] = useState(true)
  const [sound, setLocalSound] = useState(false)

  useEffect(() => {
    let raf = 0
    const start = performance.now()
    const tick = (t: number) => {
      const k = Math.min((t - start) / 2800, 1)
      // stepped, slightly irregular progress feels like real loading
      const eased = 1 - Math.pow(1 - k, 2.2)
      setP(Math.floor(eased * 100))
      if (k < 1) raf = requestAnimationFrame(tick)
      else setTimeout(() => setVisible(false), 450)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const path = PATHS[Math.min(Math.floor((p / 100) * PATHS.length), PATHS.length - 1)]

  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          className="loader"
          exit={{ opacity: 0, transition: { duration: 0.6 } }}
          role="progressbar"
          aria-valuenow={p}
          aria-label="Loading"
        >
          <div className="loader-line">
            <div className="loader-track">
              <motion.div className="loader-fill" style={{ width: `${p}%` }} />
            </div>
            <div className="loader-meta">
              <span>▸▸ LOADING - {p}%</span>
              <span className="loader-path">{path}</span>
            </div>
          </div>
          <button
            className="loader-sound"
            onClick={() => {
              setSound(!sound)
              setLocalSound(!sound)
            }}
          >
            <SoundRing on={sound} size={52} />
            <span>{sound ? 'SOUND ENABLED' : 'CLICK TO ENABLE SOUND'}</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
