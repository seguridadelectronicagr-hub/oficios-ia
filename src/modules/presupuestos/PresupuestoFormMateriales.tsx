import { useState } from 'react'
import { parseDecimal } from './utils'
import type { PresupuestoMaterial } from './types'
import { MaterialCatalogModal } from '../materiales/MaterialCatalogModal'
import type { MaterialCatalogItem } from '../materiales/types'

interface PresupuestoFormMaterialesProps {
  materiales: PresupuestoMaterial[]
  onOpenCatalog: () => void
  onAddManualMaterial: (material: Omit<PresupuestoMaterial, 'id'>) => void
  onUpdateMaterial: (id: string, field: keyof PresupuestoMaterial, value: string) => void
  onRemoveMaterial: (id: string) => void
  onFocus: () => void
  onSelectCatalogItem: (material: MaterialCatalogItem, cantidad: number) => void
}

export function PresupuestoFormMateriales({
  materiales,
  onOpenCatalog,
  onAddManualMaterial,
  onUpdateMaterial,
  onRemoveMaterial,
  onFocus,
  onSelectCatalogItem,
}: PresupuestoFormMaterialesProps) {
  const [showCatalog, setShowCatalog] = useState(false)
  const [catalogMode, setCatalogMode] = useState<'search' | 'manual'>('search')

  function handleSelectCatalogItem(material: MaterialCatalogItem, cantidad: number) {
    onSelectCatalogItem(material, cantidad)
    setShowCatalog(false)
  }

  function handleManualAdd() {
    setCatalogMode('manual')
    setShowCatalog(true)
    onOpenCatalog()
  }

  return (
    <details className="presupuesto-form__section" open>
      <summary className="presupuesto-form__section-header">
        <div>
          <h3>Materiales</h3>
          <p className="presupuesto-form__subtitle">Seleccioná materiales del catálogo o agrega uno nuevo.</p>
        </div>
        <div className="presupuesto-form__actions-group">
          <button type="button" className="button button--primary" onClick={() => {
            setShowCatalog(true)
            onOpenCatalog()
          }}>
            Agregar material
          </button>
          <button type="button" className="button button--secondary" onClick={handleManualAdd}>
            Agregar manual
          </button>
        </div>
      </summary>

      {materiales.length === 0 ? (
        <p className="empty-state">Agrega materiales para calcular costos y ventas.</p>
      ) : (
        materiales.map((item) => (
          <div key={item.id} className="presupuesto-form__item">
            <label>
              Descripción
              <input
                type="text"
                value={item.descripcion}
                onChange={(event) => onUpdateMaterial(item.id, 'descripcion', event.target.value)}
                onFocus={onFocus}
              />
            </label>
            <div className="presupuesto-form__item-row">
              <label>
                Cantidad
                <input
                  type="text"
                  value={item.cantidad.toString()}
                  onChange={(event) => onUpdateMaterial(item.id, 'cantidad', event.target.value)}
                  onFocus={onFocus}
                />
              </label>
              <label>
                Unidad
                <input
                  type="text"
                  value={item.unidad}
                  onChange={(event) => onUpdateMaterial(item.id, 'unidad', event.target.value)}
                  onFocus={onFocus}
                />
              </label>
            </div>
            <div className="presupuesto-form__item-row">
              <label>
                Costo unitario
                <input
                  type="text"
                  value={item.costoUnitario.toString()}
                  onChange={(event) => onUpdateMaterial(item.id, 'costoUnitario', event.target.value)}
                  onFocus={onFocus}
                />
              </label>
              <label>
                Precio unitario
                <input
                  type="text"
                  value={item.precioUnitario.toString()}
                  onChange={(event) => onUpdateMaterial(item.id, 'precioUnitario', event.target.value)}
                  onFocus={onFocus}
                />
              </label>
            </div>
            <div className="presupuesto-form__item-foot">
              <span>Costo: {parseDecimal(item.cantidad) * parseDecimal(item.costoUnitario)}</span>
              <span>Venta: {parseDecimal(item.cantidad) * parseDecimal(item.precioUnitario)}</span>
              <button type="button" className="button button--link" onClick={() => onRemoveMaterial(item.id)}>
                Eliminar
              </button>
            </div>
          </div>
        ))
      )}

      <MaterialCatalogModal
        open={showCatalog}
        initialMode={catalogMode}
        onClose={() => setShowCatalog(false)}
        onSelect={handleSelectCatalogItem}
        onManualAdd={(material) => {
          onAddManualMaterial(material)
        }}
      />
    </details>
  )
}
