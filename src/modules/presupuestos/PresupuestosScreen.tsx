import { useMemo, useState } from 'react'
import type { Cliente } from '../clientes/types'
import { loadClientes } from '../clientes/storage'
import type { Presupuesto, PresupuestoFormValues } from './types'
import {
  deletePresupuesto,
  duplicatePresupuesto,
  getNextNumero,
  loadPresupuestos,
  savePresupuesto,
  updatePresupuesto,
  findPresupuestos,
} from './storage'
import { PresupuestoCard } from './PresupuestoCard'
import { PresupuestoDetails } from './PresupuestoDetails'
import { PresupuestoForm } from './PresupuestoForm'
import { getPresupuestoTotals } from './calculations'
import { getISODate } from '../../services/storage'
import type { CobrosOpenParams } from '../cobros/types'
import './styles.css'

const emptyFormValues: PresupuestoFormValues = {
  clienteId: '',
  clienteNombre: '',
  titulo: '',
  direccion: '',
  fechaCreacion: getISODate().slice(0, 10),
  fechaValidez: getISODate().slice(0, 10),
  estado: 'borrador',
  observaciones: '',
  observacionesCliente: '',
  materiales: [],
  manoObra: [],
  descuentoPorcentaje: 0,
  descuentoImporte: 0,
}

type ScreenMode = 'list' | 'create' | 'edit' | 'details'

export default function PresupuestosScreen({
  onBack,
  onRegistrarCobro,
}: {
  onBack: () => void
  onRegistrarCobro?: (params: CobrosOpenParams) => void
}) {
  const [presupuestos, setPresupuestos] = useState<Presupuesto[]>(() => loadPresupuestos())
  const [clientes] = useState<Cliente[]>(() => loadClientes())
  const [search, setSearch] = useState('')
  const [estadoFilter, setEstadoFilter] = useState<'todos' | Presupuesto['estado']>('todos')
  const [mode, setMode] = useState<ScreenMode>('list')
  const [selected, setSelected] = useState<Presupuesto | null>(null)
  const [formValues, setFormValues] = useState(emptyFormValues)

  const visiblePresupuestos = useMemo(() => {
    let items = search.trim() ? findPresupuestos(search) : presupuestos
    if (estadoFilter !== 'todos') {
      items = items.filter((item) => item.estado === estadoFilter)
    }
    return items
  }, [presupuestos, search, estadoFilter])

  function refreshPresupuestos() {
    setPresupuestos(loadPresupuestos())
  }

  function handleSave(values: PresupuestoFormValues) {
    if (mode === 'edit' && selected) {
      updatePresupuesto(selected.id, {
        ...values,
      })
    } else {
      savePresupuesto({
        ...values,
        numero: getNextNumero(),
      })
    }
    refreshPresupuestos()
    setMode('list')
    setSelected(null)
  }

  function handleSelect(presupuesto: Presupuesto) {
    setSelected(presupuesto)
    setMode('details')
  }

  function handleUpdatePresupuesto(id: string, updates: Partial<Omit<Presupuesto, 'id' | 'createdAt' | 'updatedAt'>>) {
    const updated = updatePresupuesto(id, updates)
    if (updated) {
      refreshPresupuestos()
      if (selected?.id === id) {
        setSelected(updated)
      }
    }
  }

  function handleMarkPresupuestoAsEnviado(id: string) {
    updatePresupuesto(id, { estado: 'enviado', enviadoAt: getISODate() })
    refreshPresupuestos()
    if (selected?.id === id) {
      setSelected((current) => (current ? { ...current, estado: 'enviado', enviadoAt: getISODate() } : current))
    }
  }

  function handleEdit() {
    if (!selected) return
    setFormValues({
      clienteId: selected.clienteId,
      clienteNombre: selected.clienteNombre,
      titulo: selected.titulo,
      direccion: selected.direccion,
      fechaCreacion: selected.fechaCreacion,
      fechaValidez: selected.fechaValidez,
      estado: selected.estado,
      observaciones: selected.observaciones,
      observacionesCliente: selected.observacionesCliente,
      materiales: selected.materiales,
      manoObra: selected.manoObra,
      descuentoPorcentaje: selected.descuentoPorcentaje,
      descuentoImporte: selected.descuentoImporte,
    })
    setMode('edit')
  }

  function handleDelete() {
    if (!selected) return
    const confirmed = window.confirm('¿Eliminar este presupuesto?')
    if (!confirmed) return
    deletePresupuesto(selected.id)
    refreshPresupuestos()
    setMode('list')
    setSelected(null)
  }

  function handleDuplicate() {
    if (!selected) return
    duplicatePresupuesto(selected.id)
    refreshPresupuestos()
  }

  function handleRegistrarCobro() {
    if (!selected || !onRegistrarCobro) return
    const totals = getPresupuestoTotals(
      selected.materiales, selected.manoObra,
      selected.descuentoPorcentaje, selected.descuentoImporte,
    )
    onRegistrarCobro({ clienteId: selected.clienteId, clienteNombre: selected.clienteNombre, presupuestoId: selected.id, presupuestoNumero: selected.numero, importeSugerido: totals.total })
  }

  function handleChangeState(estado: Presupuesto['estado']) {
    if (!selected) return
    if (mode === 'details') {
      updatePresupuesto(selected.id, { estado })
      refreshPresupuestos()
      setSelected((current) => (current ? { ...current, estado } : current))
    }
  }

  return (
    <div className="presupuestos-screen">
      <header className="presupuestos-screen__header">
        <button type="button" className="button button--link" onClick={onBack}>
          ← Inicio
        </button>
        <div>
          <p className="presupuestos-screen__eyebrow">Presupuestos</p>
          <h1 className="presupuestos-screen__title">Gestión de presupuestos</h1>
        </div>
      </header>

      {mode === 'list' ? (
        <section className="presupuestos-screen__panel">
          <div className="presupuestos-screen__toolbar">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por cliente o número"
            />
            <select
              value={estadoFilter}
              onChange={(event) =>
                setEstadoFilter(event.target.value as 'todos' | Presupuesto['estado'])
              }
            >
              <option value="todos">Todos los estados</option>
              <option value="borrador">Borrador</option>
              <option value="enviado">Enviado</option>
              <option value="aceptado">Aceptado</option>
              <option value="rechazado">Rechazado</option>
              <option value="vencido">Vencido</option>
            </select>
            <button type="button" className="button button--primary button--large" onClick={() => {
              setFormValues(emptyFormValues)
              setMode('create')
            }}>
              Nuevo presupuesto
            </button>
          </div>

          {visiblePresupuestos.length === 0 ? (
            <div className="empty-state">
              <p>No hay presupuestos con esos criterios.</p>
            </div>
          ) : (
            <div className="presupuesto-list">
              {visiblePresupuestos.map((item) => (
                <PresupuestoCard key={item.id} presupuesto={item} onSelect={handleSelect} />
              ))}
            </div>
          )}
        </section>
      ) : null}

      {(mode === 'create' || mode === 'edit') && (
        <PresupuestoForm
          clientes={clientes}
          initialValues={formValues}
          onSave={handleSave}
          onCancel={() => setMode('list')}
        />
      )}

      {mode === 'details' && selected ? (
        <PresupuestoDetails
          presupuesto={selected}
          cliente={clientes.find((item) => item.id === selected.clienteId)}
          onBack={() => setMode('list')}
          onEdit={handleEdit}
          onDuplicate={handleDuplicate}
          onDelete={handleDelete}
          onChangeState={handleChangeState}
          onUpdatePresupuesto={handleUpdatePresupuesto}
          onMarkAsSent={handleMarkPresupuestoAsEnviado}
          onRegistrarCobro={onRegistrarCobro ? handleRegistrarCobro : undefined}
        />
      ) : null}
    </div>
  )
}
