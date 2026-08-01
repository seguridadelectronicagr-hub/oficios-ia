import { parseDecimal } from './utils'
import type { ManoObraItem } from './types'

interface PresupuestoFormManoObraProps {
  manoObra: ManoObraItem[]
  onAddManoObra: () => void
  onUpdateManoObra: (id: string, field: keyof ManoObraItem, value: string) => void
  onRemoveManoObra: (id: string) => void
  onFocus: () => void
}

export function PresupuestoFormManoObra({
  manoObra,
  onAddManoObra,
  onUpdateManoObra,
  onRemoveManoObra,
  onFocus,
}: PresupuestoFormManoObraProps) {
  return (
    <section className="presupuesto-form__section">
      <div className="presupuesto-form__section-header">
        <h3>Mano de obra</h3>
        <button type="button" className="button button--secondary" onClick={onAddManoObra}>
          Agregar concepto
        </button>
      </div>

      {manoObra.length === 0 ? (
        <p className="empty-state">Agrega conceptos de mano de obra para completar el presupuesto.</p>
      ) : (
        manoObra.map((item) => (
          <div key={item.id} className="presupuesto-form__item">
            <input
              type="text"
              value={item.descripcion}
              placeholder="Descripción"
              onChange={(event) => onUpdateManoObra(item.id, 'descripcion', event.target.value)}
              onFocus={onFocus}
            />
            <div className="presupuesto-form__item-row">
              <input
                type="text"
                value={item.cantidad.toString()}
                placeholder="Cantidad"
                onChange={(event) => onUpdateManoObra(item.id, 'cantidad', event.target.value)}
                onFocus={onFocus}
              />
              <input
                type="text"
                value={item.precioUnitario.toString()}
                placeholder="Precio unitario"
                onChange={(event) => onUpdateManoObra(item.id, 'precioUnitario', event.target.value)}
                onFocus={onFocus}
              />
            </div>
            <div className="presupuesto-form__item-foot">
              <span>Subtotal: {parseDecimal(item.cantidad) * parseDecimal(item.precioUnitario)}</span>
              <button type="button" className="button button--danger" onClick={() => onRemoveManoObra(item.id)}>
                Eliminar
              </button>
            </div>
          </div>
        ))
      )}
    </section>
  )
}
