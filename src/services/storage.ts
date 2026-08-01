import type { StorageRecord } from '../types'

const STORAGE_PREFIX = 'oficios-ia'

function buildStorageKey(entity: string) {
  return `${STORAGE_PREFIX}:${entity}`
}

function randomId() {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `local-${Date.now()}`
}

export function getISODate() {
  return new Date().toISOString()
}

export function saveRecord<T>(entity: string, data: T): StorageRecord<T> {
  const record: StorageRecord<T> = {
    id: randomId(),
    updatedAt: getISODate(),
    data,
  }

  localStorage.setItem(buildStorageKey(entity), JSON.stringify(record))
  return record
}

export function loadRecord<T>(entity: string): StorageRecord<T> | null {
  const raw = localStorage.getItem(buildStorageKey(entity))
  if (!raw) {
    return null
  }

  try {
    return JSON.parse(raw) as StorageRecord<T>
  } catch {
    return null
  }
}

export function removeRecord(entity: string) {
  localStorage.removeItem(buildStorageKey(entity))
}
