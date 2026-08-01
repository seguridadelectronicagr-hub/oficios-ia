import { useMemo, useState } from 'react'
import type { Cliente } from '../clientes/types'
import type {
  ManoObraItem,
  PresupuestoFormValues,
  PresupuestoMaterial,
} from './types'
import { parseDecimal } from './utils'
import { getPresupuestoTotals } from './calculations'
import { PresupuestoFormCliente } from './PresupuestoFormCliente'
import { PresupuestoFormGeneral } from './PresupuestoFormGeneral'
import { PresupuestoFormObservaciones } from './PresupuestoFormObservaciones'
import { PresupuestoFormMateriales } from './PresupuestoFormMateriales'
import { PresupuestoFormManoObra } from './PresupuestoFormManoObra'
import { PresupuestoFormResumen } from './PresupuestoFormResumen'

interface PresupuestoFormProps {
  clientes: Cliente[]
  initialValues: PresupuestoFormValues
  onSave: (values: PresupuestoFormValues) => void
  onCancel: () => void
}

function emptyMaterial(): PresupuestoMaterial {
  return {
    id: `material-${Date.now()}`,
    descripcion: '',
    cantidad: 1,
    unidad: '',
    costoUnitario: 0,
    precioUnitario: 0,
  }
}

function emptyManoObra(): ManoObraItem {
  return {
    id: `mano-${Date.now()}`,
    descripcion: '',
    cantidad: 1,
    precioUnitario: 0,
  }
}

export function PresupuestoForm({
  clientes,
  initialValues,
  onSave,
  onCancel,
}: PresupuestoFormProps) {
  const [values, setValues] = useState(initialValues)
  const [showConfirm, setShowConfirm] = useState(false)
  const [focused, setFocused] = useState(false)

  const totals = useMemo(() => {
    return getPresupuestoTotals(
      values.materiales,
      values.manoObra,
      values.descuentoPorcentaje,
      values.descuentoImporte,
    )
  }, [values])

  function updateField<Key extends keyof PresupuestoFormValues>(field: Key, value: PresupuestoFormValues[Key]) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function updateMaterial(id: string, field: keyof PresupuestoMaterial, value: string) {
    setValues((current) => ({
      ...current,
      materiales: current.materiales.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: field === 'descripcion' || field === 'unidad'
                ? value
                : parseDecimal(value),
            }
          : item,
      ),
    }))
  }

  function updateManoObra(id: string, field: keyof ManoObraItem, value: string) {
    setValues((current) => ({
      ...current,
      manoObra: current.manoObra.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: field === 'descripcion'
                ? value
                : parseDecimal(value),
            }
          : item,
      ),
    }))
  }

  function addMaterial() {
    setValues((current) => ({
      ...current,
      materiales: [...current.materiales, emptyMaterial()],
    }))
  }

  function addManoObra() {
    setValues((current) => ({
      ...current,
      manoObra: [...current.manoObra, emptyManoObra()],
    }))
  }

  function removeMaterial(id: string) {
    setValues((current) => ({
      ...current,
      materiales: current.materiales.filter((item) => item.id !== id),
    }))
  }

  function removeManoObra(id: string) {
    setValues((current) => ({
      ...current,
      manoObra: current.manoObra.filter((item) => item.id !== id),
    }))
  }

  function handleSave() {
    if (!values.clienteId || !values.titulo.trim() || !values.fechaValidez.trim()) {
      setShowConfirm(true)
      return
    }

    onSave(values)
  }

  function handleBack() {
    if (focused) {
      const confirmed = window.confirm('Hay cambios que no se guardaron. ¿Quieres continuar?')
      if (!confirmed) {
        return
      }
    }

    onCancel()
  }

  return (
    <form className="presupuesto-form" onSubmit={(event) => event.preventDefault()}>
      <div className="presupuesto-form__header">
        <button type="button" className="button button--link" onClick={handleBack}>
          ← Volver
        </button>
        <div>
          <p className="presupuesto-form__eyebrow">Presupuesto</p>
          <h2>{values.titulo || 'Nuevo presupuesto'}</h2>
        </div>
      </div>

      <section className="presupuesto-form__section">
        <PresupuestoFormCliente
          clientes={clientes}
          clienteId={values.clienteId}
          onClienteChange={(clienteId) => {
            const cliente = clientes.find((item) => item.id === clienteId)
            updateField('clienteId', clienteId)
            updateField('clienteNombre', cliente?.nombre ?? '')
          }}
          onFocus={() => setFocused(true)}
        />

        <PresupuestoFormGeneral
          titulo={values.titulo}
          direccion={values.direccion}
          fechaCreacion={values.fechaCreacion}
          fechaValidez={values.fechaValidez}
          estado={values.estado}
          onFieldChange={(field, value) => updateField(field, value)}
          onFocus={() => setFocused(true)}
        />

        <PresupuestoFormObservaciones
          observaciones={values.observaciones}
          observacionesCliente={values.observacionesCliente}
          onFieldChange={(field, value) => updateField(field, value)}
          onFocus={() => setFocused(true)}
        />
      </section>

      <PresupuestoFormMateriales
        materiales={values.materiales}
        onAddMaterial={addMaterial}
        onUpdateMaterial={updateMaterial}
        onRemoveMaterial={removeMaterial}
        onFocus={() => setFocused(true)}
      />

      <PresupuestoFormManoObra
        manoObra={values.manoObra}
        onAddManoObra={addManoObra}
        onUpdateManoObra={updateManoObra}
        onRemoveManoObra={removeManoObra}
        onFocus={() => setFocused(true)}
      />

      <PresupuestoFormResumen
        totals={totals}
        descuentoPorcentaje={values.descuentoPorcentaje}
        descuentoImporte={values.descuentoImporte}
        onFieldChange={(field, value) => updateField(field, value)}
      />

      <div className="presupuesto-form__actions">
        <button type="button" className="button button--secondary" onClick={onCancel}>
          Cancelar
        </button>
        <button type="button" className="button button--primary" onClick={handleSave}>
          Guardar presupuesto
        </button>
      </div>

      {showConfirm ? (
        <div className="presupuesto-form__alert">
          <p>Faltan campos obligatorios: cliente, título y fecha de validez.</p>
        </div>
      ) : null}
    </form>
  )
}

