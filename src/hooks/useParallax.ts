import { useEffect, useRef } from 'react'

/** Writes --p (-1..1, section centre relative to viewport centre) on the element while it is visible. */
export function useParallax<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let visible = false
    let raf = 0

    const update = () => {
      raf = 0
      const rect = el.getBoundingClientRect()
      const p = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight
      el.style.setProperty('--p', Math.max(-1.5, Math.min(1.5, p)).toFixed(3))
    }
    const onScroll = () => {
      if (visible && !raf) raf = requestAnimationFrame(update)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) onScroll()
    })
    observer.observe(el)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    update()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return ref
}
