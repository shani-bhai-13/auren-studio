import { useEffect, useRef, useState } from 'react'
import { FRAGMENT_SHADER, VERTEX_SHADER } from './heroShader'

type HeroSceneProps = {
  onFallback?: () => void
  /** 'hero' = large centerpiece, 'cta' = contact-section sculpture (more twist) */
  variant?: 'hero' | 'cta'
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

/**
 * Self-contained WebGL hero centerpiece (no third-party 3D dependency).
 * Falls back (via onFallback) on reduced motion, missing WebGL, shader errors or context loss.
 */
function HeroScene({ onFallback, variant = 'hero' }: HeroSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onFallback?.()
      return
    }

    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' })
    const vs = gl && compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
    const fs = gl && compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
    const program = gl && vs && fs ? gl.createProgram() : null
    if (!gl || !vs || !fs || !program) {
      onFallback?.()
      return
    }
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      onFallback?.()
      return
    }
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const aPos = gl.getAttribLocation(program, 'aPos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)
    gl.clearColor(0, 0, 0, 0)

    const uRes = gl.getUniformLocation(program, 'uRes')
    const uTime = gl.getUniformLocation(program, 'uTime')
    const uMouse = gl.getUniformLocation(program, 'uMouse')
    const uScroll = gl.getUniformLocation(program, 'uScroll')
    const uSteps = gl.getUniformLocation(program, 'uSteps')
    const uTwist = gl.getUniformLocation(program, 'uTwist')
    const twist = variant === 'cta' ? 3 : 2

    const isSmall = window.matchMedia('(max-width: 768px)').matches
    const maxDpr = isSmall ? 1 : 1.5
    let quality = isSmall ? 0.7 : 1 // adaptive render scale
    let steps = isSmall ? 40 : 56
    const target = { x: 0, y: 0 }
    const current = { x: 0, y: 0 }
    let visible = true
    let raf = 0
    let last = performance.now()
    let slowFrames = 0
    const start = last

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const scale = Math.min(window.devicePixelRatio || 1, maxDpr) * quality
      const w = Math.max(2, Math.round(rect.width * scale))
      const h = Math.max(2, Math.round(rect.height * scale))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      gl.viewport(0, 0, w, h)
    }

    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2
      target.y = -((event.clientY - rect.top) / rect.height - 0.5) * 2
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!visible || document.hidden) return
      const dt = now - last
      last = now
      // Adaptive quality: drop render scale if frames stay slow.
      slowFrames = dt > 28 ? slowFrames + 1 : Math.max(0, slowFrames - 1)
      if (slowFrames > 20 && quality > 0.5) {
        quality -= 0.1
        steps = Math.max(32, steps - 4)
        slowFrames = 0
        resize()
      }
      current.x += (target.x - current.x) * 0.06
      current.y += (target.y - current.y) * 0.06
      const rect = canvas.getBoundingClientRect()
      const scroll = Math.min(1, Math.max(0, -rect.top / Math.max(rect.height, 1)))
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uTime, (now - start) / 1000)
      gl.uniform2f(uMouse, current.x, current.y)
      gl.uniform1f(uScroll, scroll)
      gl.uniform1f(uSteps, steps)
      gl.uniform1f(uTwist, twist)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const onLost = (event: Event) => {
      event.preventDefault()
      cancelAnimationFrame(raf)
      onFallback?.()
    }

    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting }, { threshold: 0 })
    observer.observe(canvas)
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    window.addEventListener('pointermove', onPointer, { passive: true })
    canvas.addEventListener('webglcontextlost', onLost)

    resize()
    raf = requestAnimationFrame(frame)
    setReady(true)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('pointermove', onPointer)
      canvas.removeEventListener('webglcontextlost', onLost)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      gl.deleteBuffer(buffer)
    }
  }, [onFallback, variant])

  return <canvas ref={canvasRef} className={`scene-canvas ${variant === 'hero' ? 'hero-scene' : 'cta-scene'}${ready ? ' is-ready' : ''}`} aria-hidden="true" />
}

export default HeroScene
