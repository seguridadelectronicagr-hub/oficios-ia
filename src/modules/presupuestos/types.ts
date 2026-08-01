import type { Cliente } from '../clientes/types'

export type PresupuestoEstado = 'borrador' | 'enviado' | 'aceptado' | 'rechazado' | 'vencido'

export interface PresupuestoMaterial {
  id: string
  descripcion: string
  cantidad: number
  unidad: string
  costoUnitario: number
  precioUnitario: number
  catalogId?: string
}

export interface ManoObraItem {
  id: string
  descripcion: string
  cantidad: number
  precioUnitario: number
}

export type PresupuestoPdfModalidad = 'solo-total' | 'materiales-sin-precios' | 'detalle-completo'

export interface PresupuestoPdfConfig {
  modalidad: PresupuestoPdfModalidad
  showMaterialesSubtotal: boolean
  showManoObraSubtotal: boolean
  showManoObraDetalle: boolean
}

export interface PresupuestoFormValues {
  clienteId: string
  clienteNombre: string
  titulo: string
  direccion: string
  fechaCreacion: string
  fechaValidez: string
  estado: PresupuestoEstado
  observaciones: string
  observacionesCliente: string
  materiales: PresupuestoMaterial[]
  manoObra: ManoObraItem[]
  descuentoPorcentaje: number
  descuentoImporte: number
}

export interface Presupuesto extends PresupuestoFormValues {
  id: string
  numero: number
  createdAt: string
  updatedAt: string
  pdfConfig?: PresupuestoPdfConfig
  pdfGeneratedAt?: string
  enviadoAt?: string
}

export type PresupuestoWithCliente = Presupuesto & { cliente?: Cliente }
