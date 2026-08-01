import storageManager from '../../services/storageManager'
import { getISODate } from '../../services/storage'
import type { MaterialCatalogItem, MaterialCatalogFormValues } from './types'

const STORAGE_KEY = storageManager.STORAGE_KEYS.MATERIALES

function randomId() {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `material-${Date.now()}`
}

function loadStorage(): MaterialCatalogItem[] {
  return storageManager.readKey<MaterialCatalogItem[]>(STORAGE_KEY) ?? []
}

function saveStorage(items: MaterialCatalogItem[]) {
  try {
    storageManager.writeKey(STORAGE_KEY, items)
    return items
  } catch (error) {
    console.error('Error saving materiales', error)
    throw new Error('No se pudo guardar el material', { cause: error })
  }
}

export function loadMateriales(): MaterialCatalogItem[] {
  return loadStorage()
}

export function findMateriales(search: string): MaterialCatalogItem[] {
  const term = search.trim().toLowerCase()
  if (!term) return loadStorage()

  return loadStorage().filter((item) => {
    return (
      item.nombre.toLowerCase().includes(term) ||
      item.unidad.toLowerCase().includes(term) ||
      (item.categoria ?? '').toLowerCase().includes(term) ||
      (item.notas ?? '').toLowerCase().includes(term)
    )
  })
}

export function touchMaterialUso(id: string): MaterialCatalogItem | null {
  const items = loadStorage()
  const index = items.findIndex((item) => item.id === id)
  if (index === -1) return null

  const updated: MaterialCatalogItem = {
    ...items[index],
    usoRecienteAt: getISODate(),
    updatedAt: getISODate(),
  }

  items[index] = updated
  saveStorage(items)
  return updated
}

export function toggleMaterialFavorite(id: string): MaterialCatalogItem | null {
  const items = loadStorage()
  const index = items.findIndex((item) => item.id === id)
  if (index === -1) return null

  const updated: MaterialCatalogItem = {
    ...items[index],
    favorito: !items[index].favorito,
    updatedAt: getISODate(),
  }

  items[index] = updated
  saveStorage(items)
  return updated
}

export function createMaterial(data: MaterialCatalogFormValues): MaterialCatalogItem {
  const item: MaterialCatalogItem = {
    ...data,
    id: randomId(),
    favorito: false,
    createdAt: getISODate(),
    updatedAt: getISODate(),
  }

  const items = [item, ...loadStorage()]
  saveStorage(items)
  return item
}

export function updateMaterial(id: string, data: Partial<MaterialCatalogFormValues>): MaterialCatalogItem | null {
  const items = loadStorage()
  const index = items.findIndex((item) => item.id === id)
  if (index === -1) return null

  const updated: MaterialCatalogItem = {
    ...items[index],
    ...data,
    updatedAt: getISODate(),
  }

  items[index] = updated
  saveStorage(items)
  return updated
}

export function deleteMaterial(id: string) {
  const items = loadStorage()
  const filtered = items.filter((item) => item.id !== id)
  if (filtered.length === items.length) return false

  saveStorage(filtered)
  return true
}
