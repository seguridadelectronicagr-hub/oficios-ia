import { useMemo, useState } from 'react'
import type { Cliente } from '../clientes/types'
import { loadClientes } from '../clientes/storage'
import type { Presupuesto } from '../presupuestos/types'
import { loadPresupuestos } from '../presupuestos/storage'
import { getPresupuestoTotals } from '../presupuestos/calculations'
import type { Trabajo, TrabajoEstado, TrabajoPrioridad } from './types'
import { TRABAJO_ESTADOS, TRABAJO_PRIORIDADES } from './types'
import { loadTrabajos, createTrabajo, updateTrabajo, deleteTrabajo } from './storage'
import './styles.css'

import type { CobrosOpenParams } from '../cobros/types'

type ScreenMode = 'list' | 'form' | 'details'

interface FormValues {
  clienteId: string
  clienteNombre: string
  presupuestoId: string
  presupuestoNumero: string
  titulo: string
  descripcion: string
  direccion: string
  fechaPrevista: string
  estado: TrabajoEstado
  prioridad: TrabajoPrioridad
  notas: string
}

function emptyForm(): FormValues {
  return {
    clienteId: '',
    clienteNombre: '',
    presupuestoId: '',
    presupuestoNumero: '',
    titulo: '',
    descripcion: '',
    direccion: '',
    fechaPrevista: '',
    estado: 'pendiente',
    prioridad: 'media',
    notas: '',
  }
}

function formatMoney(n: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(n)
}

export default function TrabajosScreen({
  onBack,
  onRegistrarCobro,
}: {
  onBack: () => void
  onRegistrarCobro?: (params: CobrosOpenParams) => void
}) {
  const [trabajos, setTrabajos] = useState(() => loadTrabajos())
  const [clientes] = useState<Cliente[]>(() => loadClientes())
  const [presupuestos] = useState<Presupuesto[]>(() => loadPresupuestos())
  const [mode, setMode] = useState<ScreenMode>('list')
  const [selected, setSelected] = useState<Trabajo | null>(null)
  const [editing, setEditing] = useState<Trabajo | null>(null)
  const [form, setForm] = useState<FormValues>(emptyForm())
  const [search, setSearch] = useState('')
  const [estadoFilter, setEstadoFilter] = useState<'todos' | TrabajoEstado>('todos')
  const [clienteError, setClienteError] = useState<string | null>(null)
  const [tituloError, setTituloError] = useState<string | null>(null)

  function refresh() {
    setTrabajos(loadTrabajos())
  }

  function apply(values: Partial<FormValues>) {
    setForm((c) => ({ ...c, ...values }))
  }

  function openCreate() {
    setEditing(null)
    setForm(emptyForm())
    setClienteError(null)
    setTituloError(null)
    setMode('form')
  }

  function openEdit(trabajo: Trabajo) {
    setEditing(trabajo)
    setForm({
      clienteId: trabajo.clienteId,
      clienteNombre: trabajo.clienteNombre,
      presupuestoId: trabajo.presupuestoId ?? '',
      presupuestoNumero: trabajo.presupuestoNumero ? String(trabajo.presupuestoNumero) : '',
      titulo: trabajo.titulo,
      descripcion: trabajo.descripcion ?? '',
      direccion: trabajo.direccion ?? '',
      fechaPrevista: trabajo.fechaPrevista ?? '',
      estado: trabajo.estado,
      prioridad: trabajo.prioridad,
      notas: trabajo.notas ?? '',
    })
    setClienteError(null)
    setTituloError(null)
    setMode('form')
  }

  function handleCancel() {
    setEditing(null)
    setForm(emptyForm())
    setClienteError(null)
    setTituloError(null)
    if (editing && selected) {
      setMode('details')
    } else {
      setMode('list')
    }
  }

  function handleSave() {
    let hasError = false
    if (!form.clienteId) {
      setClienteError('El cliente es obligatorio.')
      hasError = true
    }
    if (!form.titulo.trim()) {
      setTituloError('El título es obligatorio.')
      hasError = true
    }
    if (hasError) return

    const payload = {
      clienteId: form.clienteId,
      clienteNombre: form.clienteNombre,
      presupuestoId: form.presupuestoId || undefined,
      presupuestoNumero: form.presupuestoNumero ? Number(form.presupuestoNumero) : undefined,
      titulo: form.titulo.trim(),
      descripcion: form.descripcion.trim() || undefined,
      direccion: form.direccion.trim() || undefined,
      fechaPrevista: form.fechaPrevista || undefined,
      estado: form.estado,
      prioridad: form.prioridad,
      notas: form.notas.trim() || undefined,
    }

    if (editing) {
      const updated = updateTrabajo(editing.id, payload)
      refresh()
      if (updated) {
        setSelected(updated)
        setMode('details')
      } else {
        setMode('list')
      }
    } else {
      createTrabajo(payload)
      refresh()
      setMode('list')
    }
    setEditing(null)
    setForm(emptyForm())
  }

  function handleChangeEstado(id: string, estado: TrabajoEstado) {
    const updated = updateTrabajo(id, { estado })
    if (updated) {
      refresh()
      if (selected?.id === id) setSelected(updated)
    }
  }

  function handleFinalizar(id: string) {
    const confirmed = window.confirm('¿Marcar este trabajo como finalizado?')
    if (!confirmed) return
    handleChangeEstado(id, 'finalizado')
  }

  function handleDelete(id: string) {
    const confirmed = window.confirm('¿Eliminar este trabajo?')
    if (!confirmed) return
    deleteTrabajo(id)
    refresh()
    setSelected(null)
    setMode('list')
  }

  const visibleTrabajos = useMemo(() => {
    let items = trabajos
    if (search.trim()) {
      const term = search.trim().toLowerCase()
      items = items.filter(
        (t) => t.clienteNombre.toLowerCase().includes(term) || t.titulo.toLowerCase().includes(term),
      )
    }
    if (estadoFilter !== 'todos') {
      items = items.filter((t) => t.estado === estadoFilter)
    }
    return items
  }, [trabajos, search, estadoFilter])

  // ── FORM MODE ─────────────────────────────────────────────────────────
  if (mode === 'form') {
    const clientePresupuestos = presupuestos.filter((p) => p.clienteId === form.clienteId)

    return (
      <div className="trabajos-screen">
        <header className="trabajos-screen__header">
          <button type="button" className="button button--link" onClick={handleCancel}>
            ← Volver
          </button>
          <div>
            <p className="trabajos-screen__eyebrow">Trabajos</p>
            <h1 className="trabajos-screen__title">{editing ? 'Editar trabajo' : 'Nuevo trabajo'}</h1>
          </div>
        </header>

        <div className="trabajos-screen__panel">
          <div className="trabajos-form">
            <label>
              Cliente *
              <select
                value={form.clienteId}
                onChange={(e) => {
                  const c = clientes.find((cl) => cl.id === e.target.value)
                  apply({ clienteId: e.target.value, clienteNombre: c?.nombre ?? '', presupuestoId: '', presupuestoNumero: '' })
                  setClienteError(null)
                }}
              >
                <option value="">Seleccionar cliente</option>
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>{c.nombre}</option>
                ))}
              </select>
              {clienteError ? <p className="form-error">{clienteError}</p> : null}
            </label>

            <label>
              Título *
              <input
                type="text"
                value={form.titulo}
                placeholder="Ej: Instalación eléctrica cocina"
                onChange={(e) => { apply({ titulo: e.target.value }); setTituloError(null) }}
              />
              {tituloError ? <p className="form-error">{tituloError}</p> : null}
            </label>

            {form.clienteId && clientePresupuestos.length > 0 ? (
              <label>
                Presupuesto vinculado
                <select
                  value={form.presupuestoId}
                  onChange={(e) => {
                    const p = presupuestos.find((pr) => pr.id === e.target.value)
                    apply({ presupuestoId: e.target.value, presupuestoNumero: p ? String(p.numero) : '' })
                  }}
                >
                  <option value="">Sin vincular</option>
                  {clientePresupuestos.map((p) => (
                    <option key={p.id} value={p.id}>#{p.numero} — {p.titulo || 'Sin título'}</option>
                  ))}
                </select>
              </label>
            ) : null}

            <label>
              Descripción
              <textarea
                value={form.descripcion}
                rows={3}
                placeholder="Descripción del trabajo"
                onChange={(e) => apply({ descripcion: e.target.value })}
              />
            </label>

            <label>
              Dirección
              <input
                type="text"
                value={form.direccion}
                placeholder="Dirección del trabajo"
                onChange={(e) => apply({ direccion: e.target.value })}
              />
            </label>

            <label>
              Fecha prevista
              <input
                type="date"
                value={form.fechaPrevista}
                onChange={(e) => apply({ fechaPrevista: e.target.value })}
              />
            </label>

            <div className="trabajos-form__row">
              <label>
                Estado
                <select value={form.estado} onChange={(e) => apply({ estado: e.target.value as TrabajoEstado })}>
                  {(Object.keys(TRABAJO_ESTADOS) as TrabajoEstado[]).map((s) => (
                    <option key={s} value={s}>{TRABAJO_ESTADOS[s]}</option>
                  ))}
                </select>
              </label>

              <label>
                Prioridad
                <select value={form.prioridad} onChange={(e) => apply({ prioridad: e.target.value as TrabajoPrioridad })}>
                  {(Object.keys(TRABAJO_PRIORIDADES) as TrabajoPrioridad[]).map((p) => (
                    <option key={p} value={p}>{TRABAJO_PRIORIDADES[p]}</option>
                  ))}
                </select>
              </label>
            </div>

            <label>
              Notas
              <textarea
                value={form.notas}
                rows={2}
                placeholder="Notas internas"
                onChange={(e) => apply({ notas: e.target.value })}
              />
            </label>

            <div className="trabajos-form__actions">
              <button type="button" className="button button--secondary" onClick={handleCancel}>Cancelar</button>
              <button type="button" className="button button--primary" onClick={handleSave}>
                {editing ? 'Guardar cambios' : 'Crear trabajo'}
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── DETAILS MODE ───────────────────────────────────────────────────────
  if (mode === 'details' && selected) {
    const linkedPresupuesto = selected.presupuestoId
      ? presupuestos.find((p) => p.id === selected.presupuestoId)
      : undefined
    const linkedCliente = clientes.find((c) => c.id === selected.clienteId)
    const linkedTotals = linkedPresupuesto
      ? getPresupuestoTotals(
          linkedPresupuesto.materiales,
          linkedPresupuesto.manoObra,
          linkedPresupuesto.descuentoPorcentaje,
          linkedPresupuesto.descuentoImporte,
        )
      : undefined

    return (
      <div className="trabajos-screen">
        <header className="trabajos-screen__header">
          <button type="button" className="button button--link" onClick={() => setMode('list')}>
            ← Volver
          </button>
          <div>
            <p className="trabajos-screen__eyebrow">Trabajo</p>
            <h1 className="trabajos-screen__title">{selected.titulo}</h1>
          </div>
        </header>

        <div className="trabajos-screen__panel">
          <div className="trabajo-detail">
            <div className="trabajo-detail__badges">
              <span className={`trabajo-estado trabajo-estado--${selected.estado}`}>
                {TRABAJO_ESTADOS[selected.estado]}
              </span>
              <span className={`trabajo-prioridad trabajo-prioridad--${selected.prioridad}`}>
                Prioridad {TRABAJO_PRIORIDADES[selected.prioridad]}
              </span>
            </div>

            <section className="trabajo-detail__section">
              <h3>Cliente</h3>
              <p><strong>{selected.clienteNombre}</strong></p>
              {linkedCliente?.telefono ? <p>{linkedCliente.telefono}</p> : null}
              {linkedCliente?.direccion ? <p>{linkedCliente.direccion}</p> : null}
            </section>

            {selected.direccion ? (
              <section className="trabajo-detail__section">
                <h3>Dirección del trabajo</h3>
                <p>{selected.direccion}</p>
              </section>
            ) : null}

            {selected.fechaPrevista ? (
              <section className="trabajo-detail__section">
                <h3>Fecha prevista</h3>
                <p>{new Date(selected.fechaPrevista + 'T12:00:00').toLocaleDateString()}</p>
              </section>
            ) : null}

            {selected.descripcion ? (
              <section className="trabajo-detail__section">
                <h3>Descripción</h3>
                <p>{selected.descripcion}</p>
              </section>
            ) : null}

            {linkedPresupuesto ? (
              <section className="trabajo-detail__section">
                <h3>Presupuesto #{linkedPresupuesto.numero}</h3>
                {linkedPresupuesto.materiales.length > 0 ? (
                  <>
                    <p className="trabajo-detail__subsection-label">Materiales</p>
                    {linkedPresupuesto.materiales.map((m) => (
                      <div key={m.id} className="trabajo-detail__item">
                        <span>{m.descripcion}</span>
                        <span>{m.cantidad} {m.unidad}</span>
                      </div>
                    ))}
                  </>
                ) : null}
                {linkedPresupuesto.manoObra.length > 0 ? (
                  <>
                    <p className="trabajo-detail__subsection-label">Mano de obra</p>
                    {linkedPresupuesto.manoObra.map((m) => (
                      <div key={m.id} className="trabajo-detail__item">
                        <span>{m.descripcion}</span>
                        <span>{m.cantidad} u.</span>
                      </div>
                    ))}
                  </>
                ) : null}
                {linkedTotals ? (
                  <p className="trabajo-detail__total">Total: {formatMoney(linkedTotals.total)}</p>
                ) : null}
              </section>
            ) : null}

            {selected.notas ? (
              <section className="trabajo-detail__section">
                <h3>Notas</h3>
                <p>{selected.notas}</p>
              </section>
            ) : null}

            <div className="trabajo-detail__estado">
              <label>
                Cambiar estado
                <select
                  value={selected.estado}
                  onChange={(e) => handleChangeEstado(selected.id, e.target.value as TrabajoEstado)}
                >
                  {(Object.keys(TRABAJO_ESTADOS) as TrabajoEstado[]).map((s) => (
                    <option key={s} value={s}>{TRABAJO_ESTADOS[s]}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="trabajo-detail__actions">
              <button type="button" className="button button--secondary" onClick={() => openEdit(selected)}>
                Editar
              </button>
              {selected.estado !== 'finalizado' ? (
                <button type="button" className="button button--primary" onClick={() => handleFinalizar(selected.id)}>
                  Finalizar
                </button>
              ) : null}
              {onRegistrarCobro ? (
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={() => onRegistrarCobro({ clienteId: selected.clienteId, clienteNombre: selected.clienteNombre, trabajoId: selected.id, trabajoTitulo: selected.titulo })}
                >
                  Registrar cobro
                </button>
              ) : null}
              <button type="button" className="button button--link" onClick={() => handleDelete(selected.id)}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── LIST MODE ─────────────────────────────────────────────────────────
  return (
    <div className="trabajos-screen">
      <header className="trabajos-screen__header">
        <button type="button" className="button button--link" onClick={onBack}>
          ← Inicio
        </button>
        <div>
          <p className="trabajos-screen__eyebrow">Trabajos</p>
          <h1 className="trabajos-screen__title">Gestión de trabajos</h1>
        </div>
      </header>

      <section className="trabajos-screen__panel">
        <div className="trabajos-screen__toolbar">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por cliente o título"
          />
          <select
            value={estadoFilter}
            onChange={(e) => setEstadoFilter(e.target.value as 'todos' | TrabajoEstado)}
          >
            <option value="todos">Todos</option>
            {(Object.keys(TRABAJO_ESTADOS) as TrabajoEstado[]).map((s) => (
              <option key={s} value={s}>{TRABAJO_ESTADOS[s]}</option>
            ))}
          </select>
          <button type="button" className="button button--primary button--large" onClick={openCreate}>
            Nuevo trabajo
          </button>
        </div>

        {visibleTrabajos.length === 0 ? (
          <div className="empty-state">
            <p>No hay trabajos{estadoFilter !== 'todos' ? ` con estado "${TRABAJO_ESTADOS[estadoFilter]}"` : ''}.</p>
          </div>
        ) : (
          <div className="trabajo-list">
            {visibleTrabajos.map((trabajo) => (
              <button
                key={trabajo.id}
                type="button"
                className="trabajo-card"
                onClick={() => { setSelected(trabajo); setMode('details') }}
              >
                <div className="trabajo-card__main">
                  <p className="trabajo-card__titulo">{trabajo.titulo}</p>
                  <p className="trabajo-card__cliente">{trabajo.clienteNombre}</p>
                  {trabajo.fechaPrevista ? (
                    <p className="trabajo-card__fecha">
                      {new Date(trabajo.fechaPrevista + 'T12:00:00').toLocaleDateString()}
                    </p>
                  ) : null}
                </div>
                <div className="trabajo-card__badges">
                  <span className={`trabajo-estado trabajo-estado--${trabajo.estado}`}>
                    {TRABAJO_ESTADOS[trabajo.estado]}
                  </span>
                  <span className={`trabajo-prioridad trabajo-prioridad--${trabajo.prioridad}`}>
                    {TRABAJO_PRIORIDADES[trabajo.prioridad]}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
