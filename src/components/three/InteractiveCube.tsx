import { useEffect, useRef, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { useInView } from '../../hooks/useInView'

const FACES = [
  { label: 'Design', note: '01' },
  { label: 'Motion', note: '02' },
  { label: '3D', note: '03' },
  { label: 'Code', note: '04' },
  { label: 'Brand', note: '05' },
  { label: 'Craft', note: '06' },
]

/** Drag-to-rotate CSS 3D cube with inertia and slow auto-spin. Arrow keys rotate it too. */
function InteractiveCube() {
  const [viewRef, inView] = useInView<HTMLDivElement>(0.1, false, '0px')
  const cubeRef = useRef<HTMLDivElement>(null)
  const state = useRef({ x: -22, y: 34, vx: 0, vy: 0.18, dragging: false, lastX: 0, lastY: 0 })
  const activeRef = useRef(false)
  activeRef.current = inView

  useEffect(() => {
    const cube = cubeRef.current
    if (!cube) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    const paint = () => { cube.style.transform = `rotateX(${state.current.x}deg) rotateY(${state.current.y}deg)` }
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!activeRef.current) return
      const s = state.current
      if (!s.dragging) {
        s.y += s.vy
        s.x += s.vx
        s.vx *= 0.95
        s.vy += (0.18 - s.vy) * 0.03 // ease back to idle spin
        if (reduce) { s.vy = 0; s.vx = 0 }
      }
      paint()
    }
    paint()
    if (!reduce) raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const s = state.current
    s.dragging = true
    s.lastX = event.clientX
    s.lastY = event.clientY
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const s = state.current
    if (!s.dragging) return
    const dx = event.clientX - s.lastX
    const dy = event.clientY - s.lastY
    s.lastX = event.clientX
    s.lastY = event.clientY
    s.y += dx * 0.45
    s.x = Math.max(-80, Math.min(80, s.x - dy * 0.45))
    s.vy = dx * 0.2
    s.vx = -dy * 0.2
    if (cubeRef.current) cubeRef.current.style.transform = `rotateX(${s.x}deg) rotateY(${s.y}deg)`
  }
  const endDrag = () => { state.current.dragging = false }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const s = state.current
    const step = 28
    if (event.key === 'ArrowLeft') s.vy = -step * 0.3
    else if (event.key === 'ArrowRight') s.vy = step * 0.3
    else if (event.key === 'ArrowUp') s.vx = -step * 0.3
    else if (event.key === 'ArrowDown') s.vx = step * 0.3
    else return
    event.preventDefault()
  }

  return (
    <div
      ref={viewRef}
      className="lab-cube-wrap"
      role="group"
      aria-label="Interactive 3D cube. Drag or use arrow keys to rotate."
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
    >
      <div className="lab-cube-shadow" aria-hidden="true" />
      <div ref={cubeRef} className="lab-cube">
        {FACES.map((face, index) => (
          <div key={face.label} className={`lab-face lab-face--${index + 1}`}>
            <span>{face.note}</span>
            <strong>{face.label}</strong>
          </div>
        ))}
      </div>
    </div>
  )
}

export default InteractiveCube
