import { formatMoney } from './utils'

interface PresupuestoPdfActionsProps {
  onView: () => void
  onSave: () => void
  onShare: () => void
  onWhatsApp: () => void
  total: number
}

export function PresupuestoPdfActions({ onView, onSave, onShare, onWhatsApp, total }: PresupuestoPdfActionsProps) {
  return (
    <div className="presupuesto-pdf-actions">
      <button type="button" className="button button--secondary" onClick={onView}>
        Ver PDF
      </button>
      <button type="button" className="button button--secondary" onClick={onSave}>
        Guardar PDF
      </button>
      <button type="button" className="button button--secondary" onClick={onShare}>
        Compartir
      </button>
      <button type="button" className="button button--primary" onClick={onWhatsApp}>
        Enviar por WhatsApp
      </button>
      <div className="presupuesto-pdf-actions__summary">
        <p>Total final: {formatMoney(total)}</p>
      </div>
    </div>
  )
}
