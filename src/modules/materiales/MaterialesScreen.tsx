import { useMemo, useState } from 'react'
import type { MaterialCatalogItem, MaterialCatalogFormValues } from './types'
import {
  createMaterial,
  deleteMaterial,
  findMateriales,
  loadMateriales,
  toggleMaterialFavorite,
  updateMaterial,
} from './storage'
import './styles.css'

const emptyForm: MaterialCatalogFormValues = {
  nombre: '',
  unidad: '',
  costoUnitario: 0,
  precioUnitario: 0,
  categoria: '',
  notas: '',
}

type Mode = 'list' | 'create' | 'edit'

export default function MaterialesScreen({ onBack }: { onBack: () => void }) {
  const [items, setItems] = useState<MaterialCatalogItem[]>(() => loadMateriales())
  const [search, setSearch] = useState('')
  const [mode, setMode] = useState<Mode>('list')
  const [selected, setSelected] = useState<MaterialCatalogItem | null>(null)
  const [formValues, setFormValues] = useState<MaterialCatalogFormValues>(emptyForm)
  const [error, setError] = useState<string | null>(null)

  const visibleItems = useMemo(() => {
    if (!search.trim()) {
      return items
    }
    return findMateriales(search)
  }, [items, search])

  function refreshMaterials() {
    setItems(loadMateriales())
  }

  function handleStartCreate() {
    setMode('create')
    setSelected(null)
    setFormValues(emptyForm)
    setError(null)
  }

  function handleStartEdit(item: MaterialCatalogItem) {
    setMode('edit')
    setSelected(item)
    setFormValues({
      nombre: item.nombre,
      unidad: item.unidad,
      costoUnitario: item.costoUnitario,
      precioUnitario: item.precioUnitario,
      categoria: item.categoria ?? '',
      notas: item.notas ?? '',
    })
    setError(null)
  }

  function handleToggleFavorite(item: MaterialCatalogItem) {
    toggleMaterialFavorite(item.id)
    refreshMaterials()
  }

  function handleSave() {
    if (!formValues.nombre.trim() || !formValues.unidad.trim()) {
      setError('El nombre y la unidad son obligatorios.')
      return
    }

    try {
      if (mode === 'edit' && selected) {
        updateMaterial(selected.id, formValues)
      } else {
        createMaterial(formValues)
      }
      refreshMaterials()
      setMode('list')
      setSelected(null)
      setFormValues(emptyForm)
      setError(null)
    } catch {
      setError('No se pudo guardar el material. Intenta de nuevo.')
    }
  }

  function handleDelete(item: MaterialCatalogItem) {
    const confirmed = window.confirm('¿Eliminar este material del catálogo?')
    if (!confirmed) return
    deleteMaterial(item.id)
    refreshMaterials()
  }

  return (
    <div className="materiales-screen">
      <header className="materiales-screen__header">
        <button type="button" className="button button--link" onClick={onBack}>
          ← Volver
        </button>
        <div>
          <p className="materiales-screen__eyebrow">Catálogo</p>
          <h1 className="materiales-screen__title">Materiales</h1>
        </div>
      </header>

      {mode === 'list' ? (
        <section className="materiales-screen__panel">
          <div className="materiales-screen__toolbar">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por nombre, unidad o categoría"
            />
            <button type="button" className="button button--primary button--large" onClick={handleStartCreate}>
              Nuevo material
            </button>
          </div>

          {visibleItems.length === 0 ? (
            <div className="empty-state">
              <p>No hay materiales en el catálogo.</p>
            </div>
          ) : (
            <div className="material-catalog-list">
              {visibleItems.map((item) => (
                <article key={item.id} className="material-catalog-item-card">
                  <div className="material-catalog-item-card__header">
                    <div>
                      <strong>{item.nombre}</strong>
                      <p>{item.categoria ?? item.unidad}</p>
                    </div>
                    <button
                      type="button"
                      className="button button--link material-catalog-item-card__favorite"
                      onClick={() => handleToggleFavorite(item)}
                    >
                      {item.favorito ? '★' : '☆'}
                    </button>
                  </div>
                  <div className="material-catalog-item-card__meta">
                    <span>Costo {item.costoUnitario.toFixed(2)}</span>
                    <span>Venta {item.precioUnitario.toFixed(2)}</span>
                  </div>
                  <div className="material-catalog-item-card__actions">
                    <button type="button" className="button button--secondary" onClick={() => handleStartEdit(item)}>
                      Editar
                    </button>
                    <button type="button" className="button button--danger" onClick={() => handleDelete(item)}>
                      Eliminar
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="materiales-screen__panel">
          <div className="materiales-screen__panel-header">
            <h2>{mode === 'edit' ? 'Editar material' : 'Nuevo material'}</h2>
            <p>Guarda materiales frecuentes para usarlos rápidamente en presupuestos.</p>
          </div>

          <div className="material-form">
            <label>
              Nombre del material
              <input
                type="text"
                value={formValues.nombre}
                onChange={(event) => setFormValues((current) => ({ ...current, nombre: event.target.value }))}
              />
            </label>
            <label>
              Unidad
              <input
                type="text"
                value={formValues.unidad}
                onChange={(event) => setFormValues((current) => ({ ...current, unidad: event.target.value }))}
              />
            </label>
            <label>
              Categoría
              <input
                type="text"
                value={formValues.categoria}
                onChange={(event) => setFormValues((current) => ({ ...current, categoria: event.target.value }))}
              />
            </label>
            <label>
              Costo unitario
              <input
                type="number"
                value={formValues.costoUnitario}
                onChange={(event) => setFormValues((current) => ({ ...current, costoUnitario: Number(event.target.value) }))}
              />
            </label>
            <label>
              Precio unitario
              <input
                type="number"
                value={formValues.precioUnitario}
                onChange={(event) => setFormValues((current) => ({ ...current, precioUnitario: Number(event.target.value) }))}
              />
            </label>
            <label>
              Notas
              <textarea
                value={formValues.notas}
                onChange={(event) => setFormValues((current) => ({ ...current, notas: event.target.value }))}
              />
            </label>

            {error ? <p className="form-error">{error}</p> : null}

            <div className="material-form__actions">
              <button type="button" className="button button--secondary" onClick={() => setMode('list')}>
                Cancelar
              </button>
              <button type="button" className="button button--primary" onClick={handleSave}>
                Guardar material
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
