import { parseDecimal } from './utils'
import type { PresupuestoMaterial } from './types'

interface PresupuestoFormMaterialesProps {
  materiales: PresupuestoMaterial[]
  onAddMaterial: () => void
  onUpdateMaterial: (id: string, field: keyof PresupuestoMaterial, value: string) => void
  onRemoveMaterial: (id: string) => void
  onFocus: () => void
}

export function PresupuestoFormMateriales({
  materiales,
  onAddMaterial,
  onUpdateMaterial,
  onRemoveMaterial,
  onFocus,
}: PresupuestoFormMaterialesProps) {
  return (
    <section className="presupuesto-form__section">
      <div className="presupuesto-form__section-header">
        <h3>Materiales</h3>
        <button type="button" className="button button--secondary" onClick={onAddMaterial}>
          Agregar material
        </button>
      </div>

      {materiales.length === 0 ? (
        <p className="empty-state">Agrega materiales para calcular costos y ventas.</p>
      ) : (
        materiales.map((item) => (
          <div key={item.id} className="presupuesto-form__item">
            <input
              type="text"
              value={item.descripcion}
              placeholder="Descripción"
              onChange={(event) => onUpdateMaterial(item.id, 'descripcion', event.target.value)}
              onFocus={onFocus}
            />
            <div className="presupuesto-form__item-row">
              <input
                type="text"
                value={item.cantidad.toString()}
                placeholder="Cantidad"
                onChange={(event) => onUpdateMaterial(item.id, 'cantidad', event.target.value)}
                onFocus={onFocus}
              />
              <input
                type="text"
                value={item.unidad}
                placeholder="Unidad"
                onChange={(event) => onUpdateMaterial(item.id, 'unidad', event.target.value)}
                onFocus={onFocus}
              />
            </div>
            <div className="presupuesto-form__item-row">
              <input
                type="text"
                value={item.costoUnitario.toString()}
                placeholder="Costo unitario"
                onChange={(event) => onUpdateMaterial(item.id, 'costoUnitario', event.target.value)}
                onFocus={onFocus}
              />
              <input
                type="text"
                value={item.precioUnitario.toString()}
                placeholder="Precio unitario"
                onChange={(event) => onUpdateMaterial(item.id, 'precioUnitario', event.target.value)}
                onFocus={onFocus}
              />
            </div>
            <div className="presupuesto-form__item-foot">
              <span>Costo: {parseDecimal(item.cantidad) * parseDecimal(item.costoUnitario)}</span>
              <span>Venta: {parseDecimal(item.cantidad) * parseDecimal(item.precioUnitario)}</span>
              <button type="button" className="button button--danger" onClick={() => onRemoveMaterial(item.id)}>
                Eliminar
              </button>
            </div>
          </div>
        ))
      )}
    </section>
  )
}
