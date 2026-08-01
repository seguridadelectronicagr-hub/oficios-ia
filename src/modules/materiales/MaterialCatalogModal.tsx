import { useEffect, useMemo, useState } from 'react'
import type { MaterialCatalogItem } from './types'
import {
  createMaterial,
  findMateriales,
  loadMateriales,
  toggleMaterialFavorite,
  touchMaterialUso,
} from './storage'
import './styles.css'

interface ManualBudgetMaterial {
  descripcion: string
  unidad: string
  cantidad: number
  costoUnitario: number
  precioUnitario: number
  catalogId?: string
}

interface MaterialCatalogModalProps {
  open: boolean
  initialMode?: 'search' | 'manual'
  onClose: () => void
  onSelect: (material: MaterialCatalogItem, cantidad: number) => void
  onManualAdd: (material: ManualBudgetMaterial) => void
}

const emptyManualValues = {
  descripcion: '',
  unidad: '',
  categoria: '',
  notas: '',
  costoUnitario: 0,
  precioUnitario: 0,
  cantidad: 1,
}

export function MaterialCatalogModal({ open, initialMode = 'search', onClose, onSelect, onManualAdd }: MaterialCatalogModalProps) {
  const [search, setSearch] = useState('')
  const [items, setItems] = useState<MaterialCatalogItem[]>(() => loadMateriales())
  const [mode, setMode] = useState<'search' | 'manual'>(initialMode)
  const [selectedItem, setSelectedItem] = useState<MaterialCatalogItem | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [manualValues, setManualValues] = useState({ ...emptyManualValues })
  const [saveToCatalog, setSaveToCatalog] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return

    const previousBodyOverflow = document.body.style.overflow
    const previousBodyOverflowX = document.body.style.overflowX
    const previousBodyPosition = document.body.style.position
    const previousBodyTop = document.body.style.top
    const previousBodyWidth = document.body.style.width
    const scrollY = window.scrollY

    document.body.style.position = 'fixed'
    document.body.style.top = `-${scrollY}px`
    document.body.style.width = '100%'
    document.body.style.overflow = 'hidden'
    document.body.style.overflowX = 'hidden'

    return () => {
      document.body.style.overflow = previousBodyOverflow
      document.body.style.overflowX = previousBodyOverflowX
      document.body.style.position = previousBodyPosition
      document.body.style.top = previousBodyTop
      document.body.style.width = previousBodyWidth
      window.scrollTo({ top: scrollY })
    }
  }, [open])

  const favoriteItems = useMemo(() => items.filter((item) => item.favorito), [items])

  const recentItems = useMemo(() => {
    return [...items]
      .filter((item) => item.usoRecienteAt)
      .sort((a, b) => (b.usoRecienteAt ?? '').localeCompare(a.usoRecienteAt ?? ''))
      .slice(0, 4)
  }, [items])

  const visibleItems = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) {
      return items
    }
    return findMateriales(search)
  }, [items, search])

  function refreshItems() {
    setItems(loadMateriales())
  }

  function handleSelect(item: MaterialCatalogItem) {
    setSelectedItem(item)
    setMode('search')
    setQuantity(1)
    setError(null)
  }

  function handleConfirmSelection() {
    if (!selectedItem) return
    if (quantity <= 0) {
      setError('Ingresá una cantidad mayor a cero.')
      return
    }
    touchMaterialUso(selectedItem.id)
    onSelect(selectedItem, quantity)
    onClose()
  }

  function handleToggleFavorite(item: MaterialCatalogItem) {
    toggleMaterialFavorite(item.id)
    refreshItems()
  }

  function handleManualSubmit() {
    if (!manualValues.descripcion.trim() || !manualValues.unidad.trim()) {
      setError('La descripción y la unidad son obligatorias.')
      return
    }
    if (manualValues.cantidad <= 0) {
      setError('Ingresá una cantidad mayor a cero.')
      return
    }

    if (saveToCatalog) {
      const created = createMaterial({
        nombre: manualValues.descripcion,
        unidad: manualValues.unidad,
        categoria: manualValues.categoria || undefined,
        notas: manualValues.notas || undefined,
        costoUnitario: manualValues.costoUnitario,
        precioUnitario: manualValues.precioUnitario,
      })

      onManualAdd({
        descripcion: created.nombre,
        unidad: created.unidad,
        cantidad: manualValues.cantidad,
        costoUnitario: created.costoUnitario,
        precioUnitario: created.precioUnitario,
        catalogId: created.id,
      })
      refreshItems()
      onClose()
      return
    }

    onManualAdd({
      descripcion: manualValues.descripcion,
      unidad: manualValues.unidad,
      cantidad: manualValues.cantidad,
      costoUnitario: manualValues.costoUnitario,
      precioUnitario: manualValues.precioUnitario,
    })
    onClose()
  }

  if (!open) {
    return null
  }

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-card">
        <header className="modal-card__header">
          <div>
            <p className="modal-card__eyebrow">Catálogo de materiales</p>
            <h2>{mode === 'manual' ? 'Agregar material manual' : 'Seleccioná un material'}</h2>
          </div>
          <button type="button" className="button button--link" onClick={onClose}>
            Cerrar
          </button>
        </header>

        <div className="modal-card__body">
          <div className="modal-card__search">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar material, unidad o categoría"
            />
          </div>

          <div className="modal-card__tabs">
            <button
              type="button"
              className={`button ${mode === 'search' ? 'button--primary' : 'button--secondary'}`}
              onClick={() => {
                setMode('search')
                setSelectedItem(null)
                setError(null)
              }}
            >
              Catálogo
            </button>
            <button
              type="button"
              className={`button ${mode === 'manual' ? 'button--primary' : 'button--secondary'}`}
              onClick={() => {
                setMode('manual')
                setError(null)
              }}
            >
              Material manual
            </button>
          </div>

          {mode === 'search' ? (
            <>
              {items.length === 0 ? (
                <div className="empty-state">
                  <p>No hay materiales en el catálogo aún.</p>
                  <p>Podés agregar un material manualmente y guardarlo en el catálogo.</p>
                </div>
              ) : null}

              {favoriteItems.length > 0 ? (
                <section className="catalog-section">
                  <h3>Favoritos</h3>
                  <div className="material-catalog-list">
                    {favoriteItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className="material-catalog-item"
                        onClick={() => handleSelect(item)}
                      >
                        <div>
                          <strong>{item.nombre}</strong>
                          <p>{item.categoria ?? item.unidad}</p>
                        </div>
                        <div className="material-catalog-item__meta">
                          <small>Costo {item.costoUnitario.toFixed(2)}</small>
                          <small>Venta {item.precioUnitario.toFixed(2)}</small>
                        </div>
                        <span
                          className="material-catalog-item__favorite"
                          onClick={(event) => {
                            event.stopPropagation()
                            handleToggleFavorite(item)
                          }}
                        >
                          ★
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              ) : null}

              {recentItems.length > 0 ? (
                <section className="catalog-section">
                  <h3>Usados recientemente</h3>
                  <div className="material-catalog-list">
                    {recentItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className="material-catalog-item"
                        onClick={() => handleSelect(item)}
                      >
                        <div>
                          <strong>{item.nombre}</strong>
                          <p>{item.categoria ?? item.unidad}</p>
                        </div>
                        <div className="material-catalog-item__meta">
                          <small>Costo {item.costoUnitario.toFixed(2)}</small>
                          <small>Venta {item.precioUnitario.toFixed(2)}</small>
                        </div>
                        <span
                          className="material-catalog-item__favorite"
                          onClick={(event) => {
                            event.stopPropagation()
                            handleToggleFavorite(item)
                          }}
                        >
                          {item.favorito ? '★' : '☆'}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              ) : null}

              <section className="catalog-section">
                <h3>Catálogo</h3>
                <div className="material-catalog-list">
                  {visibleItems.length === 0 ? (
                    <div className="empty-state">
                      <p>No hay materiales para ese término.</p>
                    </div>
                  ) : (
                    visibleItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className={`material-catalog-item ${selectedItem?.id === item.id ? 'material-catalog-item--selected' : ''}`}
                        onClick={() => handleSelect(item)}
                      >
                        <div>
                          <strong>{item.nombre}</strong>
                          <p>{item.categoria ?? item.unidad}</p>
                        </div>
                        <div className="material-catalog-item__meta">
                          <small>Costo {item.costoUnitario.toFixed(2)}</small>
                          <small>Venta {item.precioUnitario.toFixed(2)}</small>
                        </div>
                        <span
                          className="material-catalog-item__favorite"
                          onClick={(event) => {
                            event.stopPropagation()
                            handleToggleFavorite(item)
                          }}
                        >
                          {item.favorito ? '★' : '☆'}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </section>

              {selectedItem ? (
                <section className="catalog-selection-panel">
                  <h3>Agregar "{selectedItem.nombre}"</h3>
                  <div className="catalog-selection-row">
                    <label>
                      Unidad
                      <input type="text" value={selectedItem.unidad} disabled />
                    </label>
                    <label>
                      Costo unitario
                      <input type="text" value={selectedItem.costoUnitario.toFixed(2)} disabled />
                    </label>
                    <label>
                      Precio unitario
                      <input type="text" value={selectedItem.precioUnitario.toFixed(2)} disabled />
                    </label>
                    <label>
                      Cantidad
                      <input
                        type="number"
                        min="1"
                        value={quantity}
                        onChange={(event) => setQuantity(Number(event.target.value))}
                      />
                    </label>
                  </div>
                  <div className="catalog-selection-summary">
                    Subtotal: {Number(selectedItem.costoUnitario * quantity).toFixed(2)} costo · {Number(selectedItem.precioUnitario * quantity).toFixed(2)} venta
                  </div>
                  <div className="catalog-selection-actions">
                    <button type="button" className="button button--secondary" onClick={() => setSelectedItem(null)}>
                      Cancelar selección
                    </button>
                    <button type="button" className="button button--primary" onClick={handleConfirmSelection}>
                      Agregar al presupuesto
                    </button>
                  </div>
                </section>
              ) : null}
            </>
          ) : (
            <section className="manual-add-panel">
              <div className="manual-form-scroll">
                <div className="material-form">
                  <label>
                    Descripción
                    <input
                      type="text"
                      value={manualValues.descripcion}
                      onChange={(event) => setManualValues((current) => ({ ...current, descripcion: event.target.value }))}
                    />
                  </label>
                  <label>
                    Unidad
                    <input
                      type="text"
                      value={manualValues.unidad}
                      onChange={(event) => setManualValues((current) => ({ ...current, unidad: event.target.value }))}
                    />
                  </label>
                  <label>
                    Categoría
                    <input
                      type="text"
                      value={manualValues.categoria}
                      onChange={(event) => setManualValues((current) => ({ ...current, categoria: event.target.value }))}
                    />
                  </label>
                  <label>
                    Costo unitario
                    <input
                      type="number"
                      value={manualValues.costoUnitario}
                      onChange={(event) => setManualValues((current) => ({ ...current, costoUnitario: Number(event.target.value) }))}
                    />
                  </label>
                  <label>
                    Precio unitario
                    <input
                      type="number"
                      value={manualValues.precioUnitario}
                      onChange={(event) => setManualValues((current) => ({ ...current, precioUnitario: Number(event.target.value) }))}
                    />
                  </label>
                  <label>
                    Cantidad
                    <input
                      type="number"
                      min="1"
                      value={manualValues.cantidad}
                      onChange={(event) => setManualValues((current) => ({ ...current, cantidad: Number(event.target.value) }))}
                    />
                  </label>
                  <label className="material-form__checkbox">
                    <input
                      type="checkbox"
                      checked={saveToCatalog}
                      onChange={(event) => setSaveToCatalog(event.target.checked)}
                    />
                    Guardar también en catálogo
                  </label>
                  {error ? <p className="form-error">{error}</p> : null}
                </div>
              </div>
              <div className="manual-form__footer">
                <button type="button" className="button button--secondary" onClick={() => setMode('search')}>
                  Volver al catálogo
                </button>
                <button type="button" className="button button--primary" onClick={handleManualSubmit}>
                  Agregar material
                </button>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
