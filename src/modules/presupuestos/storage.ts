import type { Presupuesto } from './types'
import { getISODate } from '../../services/storage'

const STORAGE_KEY = 'oficios-ia:presupuestos'

function randomId() {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `presupuesto-${Date.now()}`
}

function loadStorage(): Presupuesto[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    return []
  }

  try {
    const items = JSON.parse(raw) as Presupuesto[]
    return Array.isArray(items) ? items : []
  } catch {
    console.error('Error parsing presupuestos storage')
    return []
  }
}

function saveStorage(items: Presupuesto[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    return items
  } catch (error) {
    console.error('Error saving presupuestos', error)
    throw new Error('No se pudo guardar el presupuesto', { cause: error })
  }
}

export function loadPresupuestos(): Presupuesto[] {
  return loadStorage()
}

export function getNextNumero() {
  const items = loadStorage()
  return items.length === 0 ? 1 : Math.max(...items.map((item) => item.numero)) + 1
}

export function createPresupuesto(data: Omit<Presupuesto, 'id' | 'createdAt' | 'updatedAt'>): Presupuesto {
  const item: Presupuesto = {
    ...data,
    id: randomId(),
    createdAt: getISODate(),
    updatedAt: getISODate(),
  }

  const items = [item, ...loadStorage()]
  saveStorage(items)
  return item
}

export function savePresupuesto(data: Omit<Presupuesto, 'id' | 'createdAt' | 'updatedAt'>) {
  return createPresupuesto(data)
}

export function updatePresupuesto(id: string, data: Partial<Omit<Presupuesto, 'id' | 'createdAt' | 'updatedAt'>>): Presupuesto | null {
  const items = loadStorage()
  const index = items.findIndex((item) => item.id === id)
  if (index === -1) {
    return null
  }

  const updated: Presupuesto = {
    ...items[index],
    ...data,
    updatedAt: getISODate(),
  }

  items[index] = updated
  saveStorage(items)
  return updated
}

export function deletePresupuesto(id: string) {
  const items = loadStorage()
  const filtered = items.filter((item) => item.id !== id)
  if (filtered.length === items.length) {
    return false
  }

  saveStorage(filtered)
  return true
}

export function duplicatePresupuesto(id: string) {
  const items = loadStorage()
  const original = items.find((item) => item.id === id)
  if (!original) {
    return null
  }

  const copy = {
    ...original,
    id: randomId(),
    numero: getNextNumero(),
    createdAt: getISODate(),
    updatedAt: getISODate(),
    estado: 'borrador' as const,
  }

  const nuevos = [copy, ...items]
  saveStorage(nuevos)
  return copy
}

export function findPresupuestos(term: string) {
  const normalized = term.trim().toLowerCase()
  if (!normalized) {
    return loadStorage()
  }

  return loadStorage().filter((item) => {
    return (
      item.numero.toString().includes(normalized) ||
      item.clienteNombre.toLowerCase().includes(normalized)
    )
  })
}
