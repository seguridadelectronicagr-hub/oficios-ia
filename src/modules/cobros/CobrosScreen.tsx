import { useMemo, useState } from 'react'
import type { Cliente } from '../clientes/types'
import { loadClientes } from '../clientes/storage'
import type { Presupuesto } from '../presupuestos/types'
import { loadPresupuestos } from '../presupuestos/storage'
import type { Trabajo } from '../trabajos/types'
import { loadTrabajos } from '../trabajos/storage'
import { getISODate } from '../../services/storage'
import type { Cobro, CobrosOpenParams, MedioPago } from './types'
import { MEDIOS_PAGO } from './types'
import { loadCobros, createCobro, updateCobro, deleteCobro } from './storage'
import './styles.css'

interface FormValues {
  clienteId: string
  clienteNombre: string
  fecha: string
  importe: string
  medioPago: MedioPago
  presupuestoId: string
  presupuestoNumero: string
  trabajoId: string
  trabajoTitulo: string
  observaciones: string
}

function emptyForm(): FormValues {
  return {
    clienteId: '',
    clienteNombre: '',
    fecha: getISODate().slice(0, 10),
    importe: '',
    medioPago: 'efectivo',
    presupuestoId: '',
    presupuestoNumero: '',
    trabajoId: '',
    trabajoTitulo: '',
    observaciones: '',
  }
}

function parseImporte(value: string): number {
  return Number(value.replace(',', '.'))
}

function formatMoney(n: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(n)
}

function initForm(openParams: CobrosOpenParams | undefined, allCobros: Cobro[]): FormValues {
  if (!openParams) return emptyForm()

  let importeInicial = ''
  if (openParams.importeSugerido !== undefined) {
    const totalCobrado = allCobros
      .filter((c) => c.presupuestoId === openParams.presupuestoId)
      .reduce((sum, c) => sum + c.importe, 0)
    const saldo = Math.max(0, openParams.importeSugerido - totalCobrado)
    if (saldo > 0) importeInicial = saldo.toString()
  }

  return {
    ...emptyForm(),
    clienteId: openParams.clienteId,
    clienteNombre: openParams.clienteNombre,
    presupuestoId: openParams.presupuestoId ?? '',
    presupuestoNumero: openParams.presupuestoNumero ? String(openParams.presupuestoNumero) : '',
    trabajoId: openParams.trabajoId ?? '',
    trabajoTitulo: openParams.trabajoTitulo ?? '',
    importe: importeInicial,
  }
}

interface Props {
  onBack: () => void
  openParams?: CobrosOpenParams
}

export default function CobrosScreen({ onBack, openParams }: Props) {
  const [cobros, setCobros] = useState(() => loadCobros())
  const [clientes] = useState<Cliente[]>(() => loadClientes())
  const [presupuestos] = useState<Presupuesto[]>(() => loadPresupuestos())
  const [trabajos] = useState<Trabajo[]>(() => loadTrabajos())
  const [mode, setMode] = useState<'list' | 'form'>(openParams ? 'form' : 'list')
  const [editing, setEditing] = useState<Cobro | null>(null)
  const [form, setForm] = useState<FormValues>(() => initForm(openParams, loadCobros()))
  const [search, setSearch] = useState('')
  const [selectedMonth, setSelectedMonth] = useState(getISODate().slice(0, 7))
  const [importeError, setImporteError] = useState<string | null>(null)

  function refresh() {
    setCobros(loadCobros())
  }

  function apply(values: Partial<FormValues>) {
    setForm((c) => ({ ...c, ...values }))
  }

  function openCreate() {
    setEditing(null)
    setForm(emptyForm())
    setImporteError(null)
    setMode('form')
  }

  function openEdit(cobro: Cobro) {
    setEditing(cobro)
    setForm({
      clienteId: cobro.clienteId,
      clienteNombre: cobro.clienteNombre,
      fecha: cobro.fecha,
      importe: cobro.importe.toString(),
      medioPago: cobro.medioPago,
      presupuestoId: cobro.presupuestoId ?? '',
      presupuestoNumero: cobro.presupuestoNumero ? String(cobro.presupuestoNumero) : '',
      trabajoId: cobro.trabajoId ?? '',
      trabajoTitulo: cobro.trabajoTitulo ?? '',
      observaciones: cobro.observaciones ?? '',
    })
    setImporteError(null)
    setMode('form')
  }

  function handleCancel() {
    setEditing(null)
    setForm(emptyForm())
    setImporteError(null)
    if (openParams) {
      onBack()
    } else {
      setMode('list')
    }
  }

  function handleSave() {
    if (!form.clienteId) {
      return
    }
    const importe = parseImporte(form.importe)
    if (Number.isNaN(importe) || importe <= 0) {
      setImporteError('Ingresá un importe mayor que cero.')
      return
    }
    setImporteError(null)

    const payload = {
      clienteId: form.clienteId,
      clienteNombre: form.clienteNombre,
      fecha: form.fecha,
      importe,
      medioPago: form.medioPago,
      presupuestoId: form.presupuestoId || undefined,
      presupuestoNumero: form.presupuestoNumero ? Number(form.presupuestoNumero) : undefined,
      trabajoId: form.trabajoId || undefined,
      trabajoTitulo: form.trabajoTitulo || undefined,
      observaciones: form.observaciones.trim() || undefined,
    }

    if (editing) {
      updateCobro(editing.id, payload)
    } else {
      createCobro(payload)
    }
    refresh()
    setEditing(null)
    setForm(emptyForm())

    if (openParams) {
      onBack()
    } else {
      setMode('list')
    }
  }

  function handleDelete(id: string) {
    const confirmed = window.confirm('¿Eliminar este cobro?')
    if (!confirmed) return
    deleteCobro(id)
    refresh()
  }

  const visibleCobros = useMemo(() => {
    let items = cobros
    if (search.trim()) {
      const term = search.trim().toLowerCase()
      items = items.filter((c) => c.clienteNombre.toLowerCase().includes(term))
    }
    if (selectedMonth) {
      items = items.filter((c) => c.fecha.startsWith(selectedMonth))
    }
    return items
  }, [cobros, search, selectedMonth])

  const summary = useMemo(() => {
    const total = visibleCobros.reduce((sum, c) => sum + c.importe, 0)
    const byMedio: Partial<Record<MedioPago, number>> = {}
    for (const c of visibleCobros) {
      byMedio[c.medioPago] = (byMedio[c.medioPago] ?? 0) + c.importe
    }
    return { total, count: visibleCobros.length, byMedio }
  }, [visibleCobros])

  // ── FORM MODE ────────────────────────────────────────────────────────
  if (mode === 'form') {
    const clientePresupuestos = presupuestos.filter((p) => p.clienteId === form.clienteId)
    const clienteTrabajos = trabajos.filter((t) => t.clienteId === form.clienteId)

    return (
      <div className="cobros-screen">
        <header className="cobros-screen__header">
          <button type="button" className="button button--link" onClick={handleCancel}>
            ← Volver
          </button>
          <div>
            <p className="cobros-screen__eyebrow">Cobros</p>
            <h1 className="cobros-screen__title">{editing ? 'Editar cobro' : 'Registrar cobro'}</h1>
          </div>
        </header>

        <div className="cobros-screen__panel">
          <div className="cobros-form">
            <label>
              Cliente *
              <select
                value={form.clienteId}
                onChange={(e) => {
                  const c = clientes.find((cl) => cl.id === e.target.value)
                  apply({ clienteId: e.target.value, clienteNombre: c?.nombre ?? '', presupuestoId: '', presupuestoNumero: '', trabajoId: '', trabajoTitulo: '' })
                }}
              >
                <option value="">Seleccionar cliente</option>
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>{c.nombre}</option>
                ))}
              </select>
            </label>

            <label>
              Fecha *
              <input type="date" value={form.fecha} onChange={(e) => apply({ fecha: e.target.value })} />
            </label>

            <label>
              Importe *
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.importe}
                placeholder="0.00"
                onChange={(e) => { apply({ importe: e.target.value }); setImporteError(null) }}
              />
              {importeError ? <p className="form-error">{importeError}</p> : null}
            </label>

            <label>
              Medio de pago
              <select value={form.medioPago} onChange={(e) => apply({ medioPago: e.target.value as MedioPago })}>
                {(Object.keys(MEDIOS_PAGO) as MedioPago[]).map((m) => (
                  <option key={m} value={m}>{MEDIOS_PAGO[m]}</option>
                ))}
              </select>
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

            {form.clienteId && clienteTrabajos.length > 0 ? (
              <label>
                Trabajo vinculado
                <select
                  value={form.trabajoId}
                  onChange={(e) => {
                    const t = trabajos.find((tr) => tr.id === e.target.value)
                    apply({ trabajoId: e.target.value, trabajoTitulo: t?.titulo ?? '' })
                  }}
                >
                  <option value="">Sin vincular</option>
                  {clienteTrabajos.map((t) => (
                    <option key={t.id} value={t.id}>{t.titulo}</option>
                  ))}
                </select>
              </label>
            ) : null}

            <label>
              Observaciones
              <textarea
                value={form.observaciones}
                rows={2}
                onChange={(e) => apply({ observaciones: e.target.value })}
              />
            </label>

            <div className="cobros-form__actions">
              <button type="button" className="button button--secondary" onClick={handleCancel}>Cancelar</button>
              <button type="button" className="button button--primary" onClick={handleSave}>
                {editing ? 'Guardar cambios' : 'Registrar cobro'}
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── LIST MODE ─────────────────────────────────────────────────────────
  return (
    <div className="cobros-screen">
      <header className="cobros-screen__header">
        <button type="button" className="button button--link" onClick={onBack}>
          ← Volver
        </button>
        <div>
          <p className="cobros-screen__eyebrow">Cobros</p>
          <h1 className="cobros-screen__title">Gestión de cobros</h1>
        </div>
      </header>

      <section className="cobros-screen__panel">
        <div className="cobros-screen__toolbar">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por cliente"
          />
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          />
          <button type="button" className="button button--primary button--large" onClick={openCreate}>
            Registrar cobro
          </button>
        </div>

        {visibleCobros.length > 0 ? (
          <div className="cobros-summary">
            <div className="cobros-summary__total">
              <span>Total cobrado</span>
              <strong>{formatMoney(summary.total)}</strong>
            </div>
            <p className="cobros-summary__count">{summary.count} {summary.count === 1 ? 'cobro' : 'cobros'}</p>
            {(Object.keys(summary.byMedio) as MedioPago[]).map((medio) => (
              <div key={medio} className="cobros-summary__medio">
                <span>{MEDIOS_PAGO[medio]}</span>
                <span>{formatMoney(summary.byMedio[medio] ?? 0)}</span>
              </div>
            ))}
          </div>
        ) : null}

        {visibleCobros.length === 0 ? (
          <div className="empty-state">
            <p>No hay cobros para este período.</p>
          </div>
        ) : (
          <div className="cobro-list">
            {visibleCobros.map((cobro) => (
              <div key={cobro.id} className="cobro-card">
                <div className="cobro-card__top">
                  <p className="cobro-card__cliente">{cobro.clienteNombre}</p>
                  <span className="cobro-card__importe">{formatMoney(cobro.importe)}</span>
                </div>
                <p className="cobro-card__meta">
                  {new Date(cobro.fecha + 'T12:00:00').toLocaleDateString()} · {MEDIOS_PAGO[cobro.medioPago]}
                  {cobro.presupuestoNumero ? ` · Pres. #${cobro.presupuestoNumero}` : ''}
                  {cobro.trabajoTitulo ? ` · ${cobro.trabajoTitulo}` : ''}
                </p>
                {cobro.observaciones ? <p className="cobro-card__obs">{cobro.observaciones}</p> : null}
                <div className="cobro-card__actions">
                  <button type="button" className="button button--secondary" onClick={() => openEdit(cobro)}>
                    Editar
                  </button>
                  <button type="button" className="button button--link" onClick={() => handleDelete(cobro.id)}>
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
