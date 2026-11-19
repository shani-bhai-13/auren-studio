import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

type ModalProps = { open: boolean; title: string; onClose: () => void; children: ReactNode }

function Modal({ open, title, onClose, children }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    dialogRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => { document.removeEventListener('keydown', handleKeyDown); previous?.focus() }
  }, [open, onClose])
  if (!open) return null
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-modal-title" ref={dialogRef} tabIndex={-1}><header><h2 id="admin-modal-title">{title}</h2><button type="button" className="inquiry-close" onClick={onClose} aria-label="Close dialog">×</button></header>{children}</section></div>
}
export default Modal
