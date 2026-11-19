/** Depth-layered CSS shapes; vertical offset per shape is driven by the parent's --p (see useParallax). */
function FloatingShapes() {
  return (
    <div className="floating-shapes" aria-hidden="true">
      <span className="fs fs--ring" style={{ ['--depth' as string]: 120 }} />
      <span className="fs fs--cube" style={{ ['--depth' as string]: -80 }}><i /><i /><i /><i /><i /><i /></span>
      <span className="fs fs--sphere" style={{ ['--depth' as string]: 200 }} />
      <span className="fs fs--pill" style={{ ['--depth' as string]: -150 }} />
    </div>
  )
}

export default FloatingShapes
