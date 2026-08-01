import type { PresupuestoTotals } from './calculations'

interface PresupuestoFormResumenProps {
  totals: PresupuestoTotals
  descuentoPorcentaje: number
  descuentoImporte: number
  onFieldChange: (field: 'descuentoPorcentaje' | 'descuentoImporte', value: number) => void
}

export function PresupuestoFormResumen({
  totals,
  descuentoPorcentaje,
  descuentoImporte,
  onFieldChange,
}: PresupuestoFormResumenProps) {
  return (
    <section className="presupuesto-form__summary">
      <div>
        <p>Materiales costo</p>
        <strong>{totals.costoMateriales.toFixed(2)}</strong>
      </div>
      <div>
        <p>Subtotal</p>
        <strong>{totals.subtotal.toFixed(2)}</strong>
      </div>
      <div className="presupuesto-form__discount-row">
        <label>
          Descuento %
          <input
            type="number"
            min="0"
            max="100"
            value={descuentoPorcentaje}
            onChange={(event) => onFieldChange('descuentoPorcentaje', Number(event.target.value))}
          />
        </label>
        <label>
          Descuento importe
          <input
            type="number"
            min="0"
            value={descuentoImporte}
            onChange={(event) => onFieldChange('descuentoImporte', Number(event.target.value))}
          />
        </label>
      </div>
      <div>
        <p>Total</p>
        <strong>{totals.total.toFixed(2)}</strong>
      </div>
      <div>
        <p>Ganancia estimada</p>
        <strong>{totals.ganancia.toFixed(2)}</strong>
      </div>
      <div>
        <p>Margen estimado</p>
        <strong>{totals.margen.toFixed(2)}%</strong>
      </div>
    </section>
  )
}
