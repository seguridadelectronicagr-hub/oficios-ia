import storageManager from '../../services/storageManager'
import { getISODate } from '../../services/storage'
import type { EconomiaCategoria, EconomiaMovimiento, EconomiaMovimientoTipo } from './types'

const STORAGE_KEY_MOVIMIENTOS = storageManager.STORAGE_KEYS.ECONOMIA_MOVIMIENTOS
const STORAGE_KEY_CATEGORIAS = storageManager.STORAGE_KEYS.ECONOMIA_CATEGORIAS

function randomId() {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `economia-${Date.now()}`
}

function loadStorage<T>(key: string): T[] {
  return storageManager.readKey<T[]>(key) ?? []
}

function saveStorage<T>(key: string, items: T[]) {
  try {
    storageManager.writeKey(key, items)
    return items
  } catch (error) {
    console.error('Error saving economía', error)
    throw new Error('No se pudo guardar el registro de economía', { cause: error })
  }
}

export function loadMovimientos(): EconomiaMovimiento[] {
  return loadStorage<EconomiaMovimiento>(STORAGE_KEY_MOVIMIENTOS)
}

export function loadCategorias(): EconomiaCategoria[] {
  return loadStorage<EconomiaCategoria>(STORAGE_KEY_CATEGORIAS)
}

export function ensureCategorias(): EconomiaCategoria[] {
  const categorias = loadCategorias()
  if (categorias.length > 0) {
    return categorias
  }
  const defaults = getDefaultCategorias()
  saveCategorias(defaults)
  return defaults
}

export function saveCategorias(categorias: EconomiaCategoria[]) {
  return saveStorage<EconomiaCategoria>(STORAGE_KEY_CATEGORIAS, categorias)
}

export function saveMovimientos(movimientos: EconomiaMovimiento[]) {
  return saveStorage<EconomiaMovimiento>(STORAGE_KEY_MOVIMIENTOS, movimientos)
}

export function getDefaultCategorias(): EconomiaCategoria[] {
  const now = getISODate()
  const defaults: Array<{ nombre: string; tipo: EconomiaMovimientoTipo }> = [
    { nombre: 'Supermercado', tipo: 'gasto' },
    { nombre: 'Combustible', tipo: 'gasto' },
    { nombre: 'Farmacia', tipo: 'gasto' },
    { nombre: 'Hogar', tipo: 'gasto' },
    { nombre: 'Educación', tipo: 'gasto' },
    { nombre: 'Servicios', tipo: 'gasto' },
    { nombre: 'Transporte', tipo: 'gasto' },
    { nombre: 'Salidas', tipo: 'gasto' },
    { nombre: 'Ropa', tipo: 'gasto' },
    { nombre: 'Otros', tipo: 'gasto' },
    { nombre: 'Cobro de trabajo', tipo: 'ingreso' },
    { nombre: 'Retiro del negocio', tipo: 'retiro-negocio' },
    { nombre: 'Sueldo', tipo: 'ingreso' },
    { nombre: 'Alquiler', tipo: 'ingreso' },
    { nombre: 'Venta', tipo: 'ingreso' },
    { nombre: 'Otros', tipo: 'ingreso' },
  ]

  return defaults.map((item) => ({
    id: randomId(),
    nombre: item.nombre,
    tipo: item.tipo,
    createdAt: now,
    updatedAt: now,
  }))
}

export function createCategoria(nombre: string, tipo: EconomiaMovimientoTipo): EconomiaCategoria {
  const item: EconomiaCategoria = {
    id: randomId(),
    nombre,
    tipo,
    createdAt: getISODate(),
    updatedAt: getISODate(),
  }
  const categorias = [item, ...loadCategorias()]
  saveCategorias(categorias)
  return item
}

export function updateCategoria(id: string, nombre: string) {
  const categorias = loadCategorias()
  const index = categorias.findIndex((item) => item.id === id)
  if (index === -1) return null
  const updated: EconomiaCategoria = {
    ...categorias[index],
    nombre,
    updatedAt: getISODate(),
  }
  categorias[index] = updated
  saveCategorias(categorias)
  return updated
}

export function loadMovimiento(id: string) {
  return loadMovimientos().find((item) => item.id === id) ?? null
}

export function createMovimiento(data: Omit<EconomiaMovimiento, 'id' | 'createdAt' | 'updatedAt'>) {
  const item: EconomiaMovimiento = {
    ...data,
    id: randomId(),
    createdAt: getISODate(),
    updatedAt: getISODate(),
  }
  saveMovimientos([item, ...loadMovimientos()])
  return item
}

export function updateMovimiento(id: string, data: Partial<Omit<EconomiaMovimiento, 'id' | 'createdAt' | 'updatedAt'>>) {
  const movimientos = loadMovimientos()
  const index = movimientos.findIndex((item) => item.id === id)
  if (index === -1) return null
  const updated: EconomiaMovimiento = {
    ...movimientos[index],
    ...data,
    updatedAt: getISODate(),
  }
  movimientos[index] = updated
  saveMovimientos(movimientos)
  return updated
}

export function deleteMovimiento(id: string) {
  const movimientos = loadMovimientos()
  const filtered = movimientos.filter((item) => item.id !== id)
  if (filtered.length === movimientos.length) return false
  saveMovimientos(filtered)
  return true
}
