interface PresupuestoFormObservacionesProps {
  observaciones: string
  observacionesCliente: string
  onFieldChange: (field: 'observaciones' | 'observacionesCliente', value: string) => void
  onFocus: () => void
}

export function PresupuestoFormObservaciones({
  observaciones,
  observacionesCliente,
  onFieldChange,
  onFocus,
}: PresupuestoFormObservacionesProps) {
  return (
    <details className="presupuesto-form__section" open>
      <summary className="presupuesto-form__section-header">
        <h3>Observaciones</h3>
      </summary>
      <label>
        Observaciones internas
        <textarea
          value={observaciones}
          onChange={(event) => onFieldChange('observaciones', event.target.value)}
          onFocus={onFocus}
          rows={3}
        />
      </label>

      <label>
        Observaciones para el cliente
        <textarea
          value={observacionesCliente}
          onChange={(event) => onFieldChange('observacionesCliente', event.target.value)}
          onFocus={onFocus}
          rows={3}
        />
      </label>
    </details>
  )
}
