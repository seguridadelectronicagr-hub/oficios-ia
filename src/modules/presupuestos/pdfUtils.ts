import type { Presupuesto } from './types'

export function normalizePhone(phone: string): string | null {
  const cleaned = String(phone).trim().replace(/[^0-9+]/g, '')
  if (!cleaned) {
    return null
  }

  if (cleaned.startsWith('+')) {
    return cleaned.slice(1)
  }

  if (cleaned.startsWith('00')) {
    return cleaned.slice(2)
  }

  const digits = cleaned.replace(/^0+/, '')
  if (digits.length === 8 || (digits.length === 9 && digits.startsWith('9'))) {
    return `598${digits}`
  }

  if (digits.length === 9 && digits.startsWith('09')) {
    return `598${digits.slice(1)}`
  }

  if (digits.startsWith('598') && digits.length >= 11) {
    return digits
  }

  return digits
}

export function formatWhatsAppMessage(presupuesto: Presupuesto) {
  const title = presupuesto.titulo || 'tu presupuesto'
  return `Hola ${presupuesto.clienteNombre}, te envío el presupuesto N.º ${presupuesto.numero} por ${title}. Quedo a las órdenes por cualquier consulta.`
}

export function sanitizeFileName(value: string) {
  return value
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}
