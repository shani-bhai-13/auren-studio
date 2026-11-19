import { useEffect, useRef } from 'react'

/**
 * Pointer-driven 3D tilt. Writes --rx/--ry (deg) and --mx/--my (%) onto the element;
 * CSS decides what to do with them. No-op on touch devices and with reduced motion.
 */
export function useTilt<T extends HTMLElement>(max = 7) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!canHover || reduce) return

    let raf = 0
    const set = (name: string, value: string) => el.style.setProperty(name, value)

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width
      const y = (event.clientY - rect.top) / rect.height
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        set('--rx', `${((0.5 - y) * max * 2).toFixed(2)}deg`)
        set('--ry', `${((x - 0.5) * max * 2).toFixed(2)}deg`)
        set('--mx', `${(x * 100).toFixed(1)}%`)
        set('--my', `${(y * 100).toFixed(1)}%`)
        set('--px', (x - 0.5).toFixed(3))
        set('--py', (y - 0.5).toFixed(3))
      })
    }
    const onLeave = () => {
      cancelAnimationFrame(raf)
      set('--rx', '0deg')
      set('--ry', '0deg')
      set('--px', '0')
      set('--py', '0')
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [max])

  return ref
}
