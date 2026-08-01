import { useMemo, useState } from 'react'
import type { Cliente } from '../clientes/types'
import type { MaterialCatalogItem } from '../materiales/types'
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

type DuplicateResolution = 'sum' | 'new' | 'cancel'

function pickDuplicateResolution(description: string): DuplicateResolution {
  const answer = window.prompt(
    `El material "${description}" ya está en el presupuesto.\n` +
    `Ingresa 1 para sumar la cantidad existente, 2 para crear una línea nueva, 3 para cancelar.`,
    '1',
  )

  if (answer === '1') return 'sum'
  if (answer === '2') return 'new'
  return 'cancel'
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
  const [isDirty, setIsDirty] = useState(false)

  const totals = useMemo(() => {
    return getPresupuestoTotals(
      values.materiales,
      values.manoObra,
      values.descuentoPorcentaje,
      values.descuentoImporte,
    )
  }, [values])

  function markDirty() {
    setIsDirty(true)
  }

  function updateField<Key extends keyof PresupuestoFormValues>(field: Key, value: PresupuestoFormValues[Key]) {
    setValues((current) => ({ ...current, [field]: value }))
    markDirty()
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
    markDirty()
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
    markDirty()
  }

  function addManualMaterial(material: Omit<PresupuestoMaterial, 'id'>) {
    setValues((current) => {
      const existingIndex = current.materiales.findIndex(
        (item) => item.descripcion.trim().toLowerCase() === material.descripcion.trim().toLowerCase()
      )
      if (existingIndex === -1) {
        return {
          ...current,
          materiales: [
            ...current.materiales,
            {
              id: `material-${Date.now()}`,
              ...material,
            },
          ],
        }
      }

      const existing = current.materiales[existingIndex]
      const resolution = pickDuplicateResolution(existing.descripcion)
      if (resolution === 'cancel') {
        return current
      }
      if (resolution === 'sum') {
        return {
          ...current,
          materiales: current.materiales.map((item, index) =>
            index === existingIndex
              ? { ...item, cantidad: item.cantidad + material.cantidad }
              : item,
          ),
        }
      }

      return {
        ...current,
        materiales: [
          ...current.materiales,
          {
            id: `material-${Date.now()}`,
            ...material,
          },
        ],
      }
    })
    markDirty()
  }

  function addMaterialFromCatalog(material: MaterialCatalogItem, cantidad: number) {
    setValues((current) => {
      const existingIndex = current.materiales.findIndex((item) => item.catalogId === material.id)
      if (existingIndex === -1) {
        return {
          ...current,
          materiales: [
            ...current.materiales,
            {
              id: `material-${Date.now()}`,
              descripcion: material.nombre,
              cantidad,
              unidad: material.unidad,
              costoUnitario: material.costoUnitario,
              precioUnitario: material.precioUnitario,
              catalogId: material.id,
            },
          ],
        }
      }

      const existing = current.materiales[existingIndex]
      const resolution = pickDuplicateResolution(existing.descripcion)
      if (resolution === 'cancel') {
        return current
      }
      if (resolution === 'sum') {
        return {
          ...current,
          materiales: current.materiales.map((item, index) =>
            index === existingIndex
              ? { ...item, cantidad: item.cantidad + cantidad }
              : item,
          ),
        }
      }

      return {
        ...current,
        materiales: [
          ...current.materiales,
          {
            id: `material-${Date.now()}`,
            descripcion: material.nombre,
            cantidad,
            unidad: material.unidad,
            costoUnitario: material.costoUnitario,
            precioUnitario: material.precioUnitario,
            catalogId: material.id,
          },
        ],
      }
    })
    markDirty()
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
    setIsDirty(false)
  }

  function handleBack() {
    if (isDirty) {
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
          onFocus={markDirty}
        />

        <PresupuestoFormGeneral
          titulo={values.titulo}
          direccion={values.direccion}
          fechaCreacion={values.fechaCreacion}
          fechaValidez={values.fechaValidez}
          estado={values.estado}
          onFieldChange={(field, value) => updateField(field, value)}
          onFocus={markDirty}
        />

        <PresupuestoFormObservaciones
          observaciones={values.observaciones}
          observacionesCliente={values.observacionesCliente}
          onFieldChange={(field, value) => updateField(field, value)}
          onFocus={markDirty}
        />
      </section>

      <PresupuestoFormMateriales
        materiales={values.materiales}
        onOpenCatalog={markDirty}
        onAddManualMaterial={addManualMaterial}
        onSelectCatalogItem={addMaterialFromCatalog}
        onUpdateMaterial={updateMaterial}
        onRemoveMaterial={removeMaterial}
        onFocus={markDirty}
      />

      <PresupuestoFormManoObra
        manoObra={values.manoObra}
        onAddManoObra={addManoObra}
        onUpdateManoObra={updateManoObra}
        onRemoveManoObra={removeManoObra}
        onFocus={markDirty}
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

