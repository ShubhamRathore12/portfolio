/** Dashed ring with equalizer bars; the bars bounce while sound is on. */
export default function SoundRing({ on, size = 40 }: { on: boolean; size?: number }) {
  return (
    <span className={`sound-ring ${on ? 'on' : ''}`} style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="18.5" pathLength="100" strokeDasharray="22 3" />
      </svg>
      <span className="bars">
        {[0.5, 1, 0.35, 0.8, 0.6].map((h, i) => (
          <i key={i} style={{ height: `${h * 100}%`, animationDelay: `${i * 0.11}s` }} />
        ))}
      </span>
    </span>
  )
}
