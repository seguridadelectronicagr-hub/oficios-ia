import type { Cliente } from './types'
import { getISODate } from '../../services/storage'

const STORAGE_KEY = 'oficios-ia:clientes'

function randomId() {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `cliente-${Date.now()}`
}

export function loadClientes(): Cliente[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    return []
  }

  try {
    const items = JSON.parse(raw) as Cliente[]
    return Array.isArray(items) ? items : []
  } catch {
    console.error('Error parsing clientes storage')
    return []
  }
}

function saveClientes(clientes: Cliente[]): Cliente[] {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clientes))
    return clientes
  } catch (error) {
    console.error('Error saving clientes storage', error)
    throw new Error('No se pudo guardar el cliente', { cause: error })
  }
}

export function createCliente(data: Omit<Cliente, 'id' | 'createdAt' | 'updatedAt'>): Cliente {
  const cliente: Cliente = {
    ...data,
    id: randomId(),
    createdAt: getISODate(),
    updatedAt: getISODate(),
  }

  const clientes = [cliente, ...loadClientes()]
  saveClientes(clientes)
  return cliente
}

export function updateCliente(id: string, data: Partial<Omit<Cliente, 'id' | 'createdAt' | 'updatedAt'>>): Cliente | null {
  const clientes = loadClientes()
  const index = clientes.findIndex((item) => item.id === id)
  if (index === -1) {
    return null
  }

  const updatedCliente: Cliente = {
    ...clientes[index],
    ...data,
    updatedAt: getISODate(),
  }

  clientes[index] = updatedCliente
  saveClientes(clientes)
  return updatedCliente
}

export function deleteCliente(id: string): boolean {
  const clientes = loadClientes()
  const filtered = clientes.filter((item) => item.id !== id)
  if (filtered.length === clientes.length) {
    return false
  }

  saveClientes(filtered)
  return true
}

export function findClientes(search: string): Cliente[] {
  const term = search.trim().toLowerCase()
  if (!term) {
    return loadClientes()
  }

  return loadClientes().filter((cliente) => {
    return (
      cliente.nombre.toLowerCase().includes(term) ||
      (cliente.telefono ?? '').toLowerCase().includes(term) ||
      (cliente.documento ?? '').toLowerCase().includes(term)
    )
  })
}
