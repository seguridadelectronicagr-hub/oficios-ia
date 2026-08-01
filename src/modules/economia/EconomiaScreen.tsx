import { useMemo, useState } from 'react'
import { getISODate } from '../../services/storage'
import {
  loadCategorias,
  loadMovimientos,
  ensureCategorias,
  createMovimiento,
  deleteMovimiento,
  updateMovimiento,
} from './storage'
import type { EconomiaMovimiento, EconomiaFormValues, EconomiaCategoria, EconomiaMovimientoTipo } from './types'
import './styles.css'

const defaultForm: EconomiaFormValues = {
  tipo: 'gasto',
  importe: '',
  categoriaId: '',
  descripcion: '',
  fecha: getISODate().slice(0, 10),
  medioPago: '',
  notas: '',
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(value)
}

function groupByCategoria(movimientos: EconomiaMovimiento[], categorias: EconomiaCategoria[]) {
  return categorias.reduce((acc, categoria) => {
    const total = movimientos
      .filter((mov) => mov.categoriaId === categoria.id && mov.tipo === 'gasto')
      .reduce((sum, item) => sum + item.importe, 0)
    if (total > 0) {
      acc.push({ categoria: categoria.nombre, total })
    }
    return acc
  }, [] as Array<{ categoria: string; total: number }>)
}

function getTotals(movimientos: EconomiaMovimiento[]) {
  const ingresos = movimientos.filter((mov) => mov.tipo === 'ingreso').reduce((sum, item) => sum + item.importe, 0)
  const retiros = movimientos.filter((mov) => mov.tipo === 'retiro-negocio').reduce((sum, item) => sum + item.importe, 0)
  const gastos = movimientos.filter((mov) => mov.tipo === 'gasto').reduce((sum, item) => sum + item.importe, 0)
  const saldo = ingresos + retiros - gastos
  return { ingresos, retiros, gastos, saldo, cantidad: movimientos.length }
}

export default function EconomiaScreen({ onBack }: { onBack: () => void }) {
  const [movimientos, setMovimientos] = useState<EconomiaMovimiento[]>(() => loadMovimientos())
  const [categorias, setCategorias] = useState<EconomiaCategoria[]>(() => ensureCategorias())
  const [form, setForm] = useState<EconomiaFormValues>(defaultForm)
  const [search, setSearch] = useState('')
  const [tipoFilter, setTipoFilter] = useState<'todos' | EconomiaMovimientoTipo>('todos')
  const [categoriaFilter, setCategoriaFilter] = useState('todos')
  const [selectedMonth, setSelectedMonth] = useState(getISODate().slice(0, 7))
  const [editing, setEditing] = useState<EconomiaMovimiento | null>(null)

  const visibleMovimientos = useMemo(() => {
    return movimientos
      .filter((mov) => mov.fecha.startsWith(selectedMonth))
      .filter((mov) => (tipoFilter === 'todos' ? true : mov.tipo === tipoFilter))
      .filter((mov) => (categoriaFilter === 'todos' ? true : mov.categoriaId === categoriaFilter))
      .filter((mov) => (mov.descripcion ?? '').toLowerCase().includes(search.trim().toLowerCase()))
      .sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0))
  }, [movimientos, tipoFilter, categoriaFilter, search, selectedMonth])

  const totals = useMemo(() => getTotals(visibleMovimientos), [visibleMovimientos])
  const gastosPorCategoria = useMemo(() => groupByCategoria(visibleMovimientos, categorias), [visibleMovimientos, categorias])

  function refresh() {
    setMovimientos(loadMovimientos())
    setCategorias(loadCategorias())
  }

  function applyFormValues(values: Partial<EconomiaFormValues>) {
    setForm((current) => ({ ...current, ...values }))
  }

  const [importeError, setImporteError] = useState<string | null>(null)

  function handleSave() {
    const categoria = categorias.find((item) => item.id === form.categoriaId)
    if (!categoria) {
      return
    }
    const importe = Number(form.importe.replace(',', '.'))
    if (Number.isNaN(importe) || importe <= 0) {
      setImporteError('Ingresá un importe mayor que cero.')
      return
    }
    setImporteError(null)
    const payload = {
      tipo: form.tipo,
      importe,
      categoriaId: categoria.id,
      categoriaNombre: categoria.nombre,
      descripcion: form.descripcion,
      medioPago: form.medioPago,
      notas: form.notas,
      fecha: form.fecha,
    }

    if (editing) {
      updateMovimiento(editing.id, payload)
      setEditing(null)
    } else {
      createMovimiento(payload)
    }
    setForm(defaultForm)
    refresh()
  }

  function handleEdit(movimiento: EconomiaMovimiento) {
    setEditing(movimiento)
    setForm({
      tipo: movimiento.tipo,
      importe: movimiento.importe.toString(),
      categoriaId: movimiento.categoriaId,
      descripcion: movimiento.descripcion ?? '',
      fecha: movimiento.fecha,
      medioPago: movimiento.medioPago ?? '',
      notas: movimiento.notas ?? '',
    })
  }

  function handleDelete(id: string) {
    if (!window.confirm('¿Eliminar este movimiento?')) return
    deleteMovimiento(id)
    refresh()
  }

  function handleCancel() {
    setEditing(null)
    setForm(defaultForm)
    setImporteError(null)
  }

  return (
    <main className="economia-screen">
      <header className="economia-screen__header">
        <button type="button" className="button button--link" onClick={onBack}>
          ← Volver
        </button>
        <div>
          <p className="economia-screen__eyebrow">Mi economía</p>
          <h1 className="economia-screen__title">Movimientos personales</h1>
          <p className="economia-screen__subtitle">Registra ingresos, gastos y retiros del negocio.</p>
        </div>
      </header>

      <section className="economia-screen__summary">
        <div className="economia-summary-card economia-summary-card--positive">
          <span>Ingresos</span>
          <strong>{formatCurrency(totals.ingresos)}</strong>
        </div>
        <div className="economia-summary-card economia-summary-card--neutral">
          <span>Retiros</span>
          <strong>{formatCurrency(totals.retiros)}</strong>
        </div>
        <div className="economia-summary-card economia-summary-card--negative">
          <span>Gastos</span>
          <strong>{formatCurrency(totals.gastos)}</strong>
        </div>
        <div className="economia-summary-card economia-summary-card--balance">
          <span>Saldo</span>
          <strong>{formatCurrency(totals.saldo)}</strong>
          <small>{totals.cantidad} movimientos</small>
        </div>
      </section>

      <section className="economia-screen__quick-actions">
        <button type="button" className="button button--primary" onClick={() => applyFormValues({ tipo: 'gasto', importe: '', categoriaId: categorias.find((item) => item.tipo === 'gasto')?.id ?? '', descripcion: '', fecha: getISODate().slice(0, 10), medioPago: '', notas: '' })}>
          Registrar gasto
        </button>
        <button type="button" className="button button--secondary" onClick={() => applyFormValues({ tipo: 'ingreso', importe: '', categoriaId: categorias.find((item) => item.tipo === 'ingreso')?.id ?? '', descripcion: '', fecha: getISODate().slice(0, 10), medioPago: '', notas: '' })}>
          Registrar ingreso
        </button>
      </section>

      <section className="economia-screen__form-panel">
        <div className="economia-form-header">
          <h2>{editing ? 'Editar movimiento' : 'Nuevo movimiento'}</h2>
          <p>Un registro rápido con fecha de hoy por defecto.</p>
        </div>
        <div className="economia-form-grid">
          <label>
            Tipo
            <select value={form.tipo} onChange={(event) => applyFormValues({ tipo: event.target.value as EconomiaMovimientoTipo })}>
              <option value="gasto">Gasto</option>
              <option value="ingreso">Ingreso</option>
              <option value="retiro-negocio">Retiro del negocio</option>
            </select>
          </label>
          <label>
            Importe
            <input type="number" value={form.importe} onChange={(event) => { applyFormValues({ importe: event.target.value }); setImporteError(null) }} placeholder="0.00" />
            {importeError ? <p className="form-error">{importeError}</p> : null}
          </label>
          <label>
            Categoría
            <select value={form.categoriaId} onChange={(event) => applyFormValues({ categoriaId: event.target.value })}>
              <option value="">Seleccionar categoría</option>
              {categorias
                .filter((item) => item.tipo === form.tipo)
                .map((item) => (
                  <option key={item.id} value={item.id}>{item.nombre}</option>
                ))}
            </select>
          </label>
          <label>
            Fecha
            <input type="date" value={form.fecha} onChange={(event) => applyFormValues({ fecha: event.target.value })} />
          </label>
          <label>
            Descripción
            <input type="text" value={form.descripcion} onChange={(event) => applyFormValues({ descripcion: event.target.value })} placeholder="Descripción opcional" />
          </label>
          <label>
            Medio de pago
            <input type="text" value={form.medioPago} onChange={(event) => applyFormValues({ medioPago: event.target.value })} placeholder="Efectivo, tarjeta, etc." />
          </label>
          <label className="economia-form-full">
            Notas
            <textarea value={form.notas} onChange={(event) => applyFormValues({ notas: event.target.value })} placeholder="Notas opcionales" />
          </label>
        </div>
        <div className="economia-form-actions">
          <button type="button" className="button button--primary" onClick={handleSave}>{editing ? 'Guardar cambios' : 'Guardar'}</button>
          <button type="button" className="button button--secondary" onClick={handleCancel}>Cancelar</button>
        </div>
      </section>

      <section className="economia-screen__filters">
        <input type="month" value={selectedMonth} onChange={(event) => setSelectedMonth(event.target.value)} />
        <select value={tipoFilter} onChange={(event) => setTipoFilter(event.target.value as 'todos' | EconomiaMovimientoTipo)}>
          <option value="todos">Todos</option>
          <option value="ingreso">Ingresos</option>
          <option value="gasto">Gastos</option>
          <option value="retiro-negocio">Retiros</option>
        </select>
        <select value={categoriaFilter} onChange={(event) => setCategoriaFilter(event.target.value)}>
          <option value="todos">Todas las categorías</option>
          {categorias.map((item) => (
            <option key={item.id} value={item.id}>{item.nombre}</option>
          ))}
        </select>
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por descripción" />
      </section>

      <section className="economia-screen__history">
        <header className="economia-history__header">
          <h2>Historial</h2>
          <p>{visibleMovimientos.length} movimientos en {selectedMonth}</p>
        </header>
        {visibleMovimientos.length === 0 ? (
          <div className="empty-state">
            <p>No hay movimientos para este mes.</p>
          </div>
        ) : (
          <div className="economia-list">
            {visibleMovimientos.map((mov) => (
              <article key={mov.id} className={`economia-item economia-item--${mov.tipo}`}>
                <div>
                  <p className="economia-item__title">{mov.categoriaNombre}</p>
                  <p className="economia-item__details">{mov.fecha} · {mov.descripcion || 'Sin descripción'}</p>
                </div>
                <div className="economia-item__meta">
                  <strong>{formatCurrency(mov.importe)}</strong>
                  <p>{mov.medioPago || 'Sin medio'}</p>
                  <div className="economia-item__actions">
                    <button type="button" className="button button--link" onClick={() => handleEdit(mov)}>Editar</button>
                    <button type="button" className="button button--link" onClick={() => handleDelete(mov.id)}>Eliminar</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="economia-screen__category-summary">
        <h2>Gastos por categoría</h2>
        {gastosPorCategoria.length === 0 ? (
          <p>No hay gastos registrados para esta selección.</p>
        ) : (
          <div className="economia-category-list">
            {gastosPorCategoria.map((item) => (
              <div key={item.categoria} className="economia-category-item">
                <span>{item.categoria}</span>
                <strong>{formatCurrency(item.total)}</strong>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
