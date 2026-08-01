export interface MaterialCatalogItem {
  id: string
  nombre: string
  unidad: string
  costoUnitario: number
  precioUnitario: number
  categoria?: string
  notas?: string
  favorito?: boolean
  usoRecienteAt?: string
  createdAt: string
  updatedAt: string
}

export type MaterialCatalogFormValues = Omit<MaterialCatalogItem, 'id' | 'createdAt' | 'updatedAt' | 'favorito' | 'usoRecienteAt'>
