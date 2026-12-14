import { useEffect, useRef } from 'react'
import { blip } from '../sound'

/** Crosshair cursor (difference-blended) that grows over interactive elements. */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return
    document.documentElement.classList.add('has-cursor')
    const el = ref.current!
    let x = innerWidth / 2,
      y = innerHeight / 2,
      cx = x,
      cy = y,
      raf = 0
    let lastHot: Element | null = null
    const move = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      const hot = (e.target as Element).closest('a, button, input, [data-hot]')
      el.classList.toggle('hot', !!hot)
      if (hot && hot !== lastHot) blip(1900, 0.03)
      lastHot = hot
    }
    const down = () => el.classList.add('down')
    const up = () => el.classList.remove('down')
    const loop = () => {
      cx += (x - cx) * 0.35
      cy += (y - cy) * 0.35
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    loop()
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [])
  return (
    <div ref={ref} className="cursor" aria-hidden>
      <i />
    </div>
  )
}
