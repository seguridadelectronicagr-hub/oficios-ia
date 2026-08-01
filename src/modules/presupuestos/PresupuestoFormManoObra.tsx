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
    <details className="presupuesto-form__section" open>
      <summary className="presupuesto-form__section-header">
        <h3>Mano de obra</h3>
        <button type="button" className="button button--primary" onClick={onAddManoObra}>
          Agregar concepto
        </button>
      </summary>

      {manoObra.length === 0 ? (
        <p className="empty-state">Agrega conceptos de mano de obra para completar el presupuesto.</p>
      ) : (
        manoObra.map((item) => (
          <div key={item.id} className="presupuesto-form__item">
            <label>
              Descripción
              <input
                type="text"
                value={item.descripcion}
                onChange={(event) => onUpdateManoObra(item.id, 'descripcion', event.target.value)}
                onFocus={onFocus}
              />
            </label>
            <div className="presupuesto-form__item-row">
              <label>
                Cantidad
                <input
                  type="text"
                  value={item.cantidad.toString()}
                  onChange={(event) => onUpdateManoObra(item.id, 'cantidad', event.target.value)}
                  onFocus={onFocus}
                />
              </label>
              <label>
                Precio unitario
                <input
                  type="text"
                  value={item.precioUnitario.toString()}
                  onChange={(event) => onUpdateManoObra(item.id, 'precioUnitario', event.target.value)}
                  onFocus={onFocus}
                />
              </label>
            </div>
            <div className="presupuesto-form__item-foot">
              <span>Subtotal: {parseDecimal(item.cantidad) * parseDecimal(item.precioUnitario)}</span>
              <button type="button" className="button button--link" onClick={() => onRemoveManoObra(item.id)}>
                Eliminar
              </button>
            </div>
          </div>
        ))
      )}
    </details>
  )
}
