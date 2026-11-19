import { useInView } from '../../hooks/useInView'

export type ServiceObjectVariant = 'cube' | 'layers' | 'rings' | 'orb'

/** Lightweight CSS-3D miniature scenes, one per service. Transform-only animation, paused off-screen. */
function ServiceObject({ variant }: { variant: ServiceObjectVariant }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.05, false, '0px')
  return (
    <div ref={ref} className={`service-object service-object--${variant}`} data-active={inView} aria-hidden="true">
      <div className="so-stage">
        {variant === 'cube' && (
          <div className="so-cube">
            {['front', 'back', 'right', 'left', 'top', 'bottom'].map((face) => <span key={face} className={`so-face so-face--${face}`} />)}
          </div>
        )}
        {variant === 'layers' && (
          <div className="so-layers">
            {[0, 1, 2, 3].map((i) => <span key={i} className="so-layer" style={{ ['--i' as string]: i }} />)}
          </div>
        )}
        {variant === 'rings' && (
          <div className="so-rings">
            <span className="so-ring so-ring--a" /><span className="so-ring so-ring--b" /><span className="so-ring so-ring--c" /><span className="so-core" />
          </div>
        )}
        {variant === 'orb' && (
          <div className="so-orb">
            <span className="so-sphere" /><span className="so-orbit"><i /></span><span className="so-orbit so-orbit--two"><i /></span>
          </div>
        )}
      </div>
    </div>
  )
}

export default ServiceObject
