import storageManager from '../../services/storageManager'
import { getISODate } from '../../services/storage'
import type { Cobro } from './types'

function randomId() {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `cobro-${Date.now()}`
}

function loadAll(): Cobro[] {
  return storageManager.readKey<Cobro[]>(storageManager.STORAGE_KEYS.COBROS) ?? []
}

function saveAll(items: Cobro[]) {
  storageManager.writeKey(storageManager.STORAGE_KEYS.COBROS, items)
}

export function loadCobros(): Cobro[] {
  return loadAll().sort((a, b) => b.fecha.localeCompare(a.fecha) || b.createdAt.localeCompare(a.createdAt))
}

export function createCobro(data: Omit<Cobro, 'id' | 'createdAt' | 'updatedAt'>): Cobro {
  const item: Cobro = { ...data, id: randomId(), createdAt: getISODate(), updatedAt: getISODate() }
  saveAll([item, ...loadAll()])
  return item
}

export function updateCobro(id: string, data: Partial<Omit<Cobro, 'id' | 'createdAt'>>): Cobro | null {
  const all = loadAll()
  const index = all.findIndex((c) => c.id === id)
  if (index === -1) return null
  const updated: Cobro = { ...all[index], ...data, updatedAt: getISODate() }
  all[index] = updated
  saveAll(all)
  return updated
}

export function deleteCobro(id: string): boolean {
  const all = loadAll()
  const filtered = all.filter((c) => c.id !== id)
  if (filtered.length === all.length) return false
  saveAll(filtered)
  return true
}
