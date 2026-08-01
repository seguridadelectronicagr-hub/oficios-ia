import { getPresupuestoTotals } from './calculations'
import type { Presupuesto } from './types'

interface PresupuestoCardProps {
  presupuesto: Presupuesto
  onSelect: (presupuesto: Presupuesto) => void
}

export function PresupuestoCard({ presupuesto, onSelect }: PresupuestoCardProps) {
  const totals = getPresupuestoTotals(
    presupuesto.materiales,
    presupuesto.manoObra,
    presupuesto.descuentoPorcentaje,
    presupuesto.descuentoImporte,
  )

  return (
    <button type="button" className="presupuesto-card" onClick={() => onSelect(presupuesto)}>
      <div className="presupuesto-card__main">
        <p className="presupuesto-card__numero">#{presupuesto.numero}</p>
        <p className="presupuesto-card__cliente">{presupuesto.clienteNombre}</p>
        <p className="presupuesto-card__descripcion">{presupuesto.titulo || 'Sin título'}</p>
      </div>
      <div className="presupuesto-card__meta">
        <span className={`estado estado--${presupuesto.estado}`}>{presupuesto.estado}</span>
        <span>{new Date(presupuesto.fechaCreacion).toLocaleDateString()}</span>
        <p className="presupuesto-card__total">${totals.total.toFixed(2)}</p>
      </div>
    </button>
  )
}
