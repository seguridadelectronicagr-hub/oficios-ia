import { useState } from 'react'
import type { PresupuestoPdfConfig } from './types'

interface PresupuestoPdfConfigModalProps {
  config: PresupuestoPdfConfig
  onSave: (config: PresupuestoPdfConfig, remember: boolean) => void
  onCancel: () => void
}

export function PresupuestoPdfConfigModal({ config, onSave, onCancel }: PresupuestoPdfConfigModalProps) {
  const [localConfig, setLocalConfig] = useState(config)
  const [remember, setRemember] = useState(false)

  return (
    <div className="pdf-config-modal">
      <div className="pdf-config-modal__content">
        <div className="pdf-config-modal__header">
          <h2>Configuración PDF</h2>
          <button type="button" className="button button--link" onClick={onCancel}>
            ✕
          </button>
        </div>

        <label>
          Modalidad
          <select
            value={localConfig.modalidad}
            onChange={(event) => setLocalConfig((current) => ({ ...current, modalidad: event.target.value as PresupuestoPdfConfig['modalidad'] }))}
          >
            <option value="solo-total">Solo total</option>
            <option value="materiales-sin-precios">Materiales sin precios</option>
            <option value="detalle-completo">Detalle completo</option>
          </select>
        </label>

        <label className="pdf-config-modal__checkbox">
          <input
            type="checkbox"
            checked={localConfig.showMaterialesSubtotal}
            onChange={(event) => setLocalConfig((current) => ({ ...current, showMaterialesSubtotal: event.target.checked }))}
            disabled={localConfig.modalidad !== 'materiales-sin-precios'}
          />
          Mostrar subtotal global de materiales
        </label>

        <label className="pdf-config-modal__checkbox">
          <input
            type="checkbox"
            checked={localConfig.showManoObraSubtotal}
            onChange={(event) => setLocalConfig((current) => ({ ...current, showManoObraSubtotal: event.target.checked }))}
            disabled={localConfig.modalidad !== 'materiales-sin-precios'}
          />
          Mostrar subtotal global de mano de obra
        </label>

        <label className="pdf-config-modal__checkbox">
          <input
            type="checkbox"
            checked={localConfig.showManoObraDetalle}
            onChange={(event) => setLocalConfig((current) => ({ ...current, showManoObraDetalle: event.target.checked }))}
            disabled={localConfig.modalidad !== 'materiales-sin-precios'}
          />
          Mostrar mano de obra detallada
        </label>

        <label className="pdf-config-modal__checkbox">
          <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
          Recordar esta configuración para futuros presupuestos
        </label>

        <div className="pdf-config-modal__actions">
          <button type="button" className="button button--secondary" onClick={onCancel}>
            Cancelar
          </button>
          <button type="button" className="button button--primary" onClick={() => onSave(localConfig, remember)}>
            Generar PDF
          </button>
        </div>
      </div>
    </div>
  )
}
