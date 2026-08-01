export type NavItem =
  | 'inicio'
  | 'clientes'
  | 'presupuestos'
  | 'trabajos'
  | 'cobros'
  | 'configuracion'

export interface BudgetMaterial {
  id: string
  description: string
  quantity: number
  cost: number
  price: number
}

export interface StorageRecord<T> {
  id: string
  updatedAt: string
  data: T
}
