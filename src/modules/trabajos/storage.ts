import storageManager from '../../services/storageManager'
import { getISODate } from '../../services/storage'
import type { Trabajo } from './types'

function randomId() {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `trabajo-${Date.now()}`
}

function loadAll(): Trabajo[] {
  return storageManager.readKey<Trabajo[]>(storageManager.STORAGE_KEYS.TRABAJOS) ?? []
}

function saveAll(items: Trabajo[]) {
  storageManager.writeKey(storageManager.STORAGE_KEYS.TRABAJOS, items)
}

export function loadTrabajos(): Trabajo[] {
  return loadAll().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function createTrabajo(data: Omit<Trabajo, 'id' | 'createdAt' | 'updatedAt'>): Trabajo {
  const item: Trabajo = {
    ...data,
    id: randomId(),
    createdAt: getISODate(),
    updatedAt: getISODate(),
  }
  saveAll([item, ...loadAll()])
  return item
}

export function updateTrabajo(id: string, data: Partial<Omit<Trabajo, 'id' | 'createdAt'>>): Trabajo | null {
  const all = loadAll()
  const index = all.findIndex((t) => t.id === id)
  if (index === -1) return null
  const updated: Trabajo = { ...all[index], ...data, updatedAt: getISODate() }
  all[index] = updated
  saveAll(all)
  return updated
}

export function deleteTrabajo(id: string): boolean {
  const all = loadAll()
  const filtered = all.filter((t) => t.id !== id)
  if (filtered.length === all.length) return false
  saveAll(filtered)
  return true
}
