export type MedioPago = 'efectivo' | 'transferencia' | 'tarjeta' | 'cheque' | 'otro'

export const MEDIOS_PAGO: Record<MedioPago, string> = {
  efectivo: 'Efectivo',
  transferencia: 'Transferencia',
  tarjeta: 'Tarjeta',
  cheque: 'Cheque',
  otro: 'Otro',
}

export interface Cobro {
  id: string
  clienteId: string
  clienteNombre: string
  fecha: string
  importe: number
  medioPago: MedioPago
  presupuestoId?: string
  presupuestoNumero?: number
  trabajoId?: string
  trabajoTitulo?: string
  observaciones?: string
  createdAt: string
  updatedAt: string
}

/** Parámetros para abrir el formulario de cobro desde otro módulo */
export interface CobrosOpenParams {
  clienteId: string
  clienteNombre: string
  presupuestoId?: string
  presupuestoNumero?: number
  trabajoId?: string
  trabajoTitulo?: string
  /** Total del presupuesto para calcular saldo pendiente */
  importeSugerido?: number
}
