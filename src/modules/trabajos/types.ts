export type TrabajoEstado = 'pendiente' | 'en-proceso' | 'finalizado'
export type TrabajoPrioridad = 'baja' | 'media' | 'alta'

export const TRABAJO_ESTADOS: Record<TrabajoEstado, string> = {
  'pendiente': 'Pendiente',
  'en-proceso': 'En proceso',
  'finalizado': 'Finalizado',
}

export const TRABAJO_PRIORIDADES: Record<TrabajoPrioridad, string> = {
  'baja': 'Baja',
  'media': 'Media',
  'alta': 'Alta',
}

export interface Trabajo {
  id: string
  clienteId: string
  clienteNombre: string
  presupuestoId?: string
  presupuestoNumero?: number
  titulo: string
  descripcion?: string
  direccion?: string
  fechaPrevista?: string
  estado: TrabajoEstado
  prioridad: TrabajoPrioridad
  notas?: string
  createdAt: string
  updatedAt: string
}
