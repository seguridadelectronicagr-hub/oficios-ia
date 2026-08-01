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
    <>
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
    </>
  )
}
