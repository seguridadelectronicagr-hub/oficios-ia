export type EconomiaMovimientoTipo = 'ingreso' | 'gasto' | 'retiro-negocio'

export interface EconomiaCategoria {
  id: string
  nombre: string
  tipo: EconomiaMovimientoTipo
  createdAt: string
  updatedAt: string
}

export interface EconomiaMovimiento {
  id: string
  tipo: EconomiaMovimientoTipo
  importe: number
  categoriaId: string
  categoriaNombre: string
  descripcion?: string
  medioPago?: string
  notas?: string
  fecha: string
  createdAt: string
  updatedAt: string
}

export interface EconomiaFormValues {
  tipo: EconomiaMovimientoTipo
  importe: string
  categoriaId: string
  descripcion: string
  fecha: string
  medioPago: string
  notas: string
}
