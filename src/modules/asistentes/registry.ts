import type { OficioTemplate } from './types'

// Mapa central de todos los oficios registrados
const _oficios = new Map<string, OficioTemplate>()

export function registrarOficio(oficio: OficioTemplate): void {
  _oficios.set(oficio.id, oficio)
}

export function getOficio(id: string): OficioTemplate | undefined {
  return _oficios.get(id)
}

export function getOficios(): OficioTemplate[] {
  return Array.from(_oficios.values())
}

export function hasOficio(id: string): boolean {
  return _oficios.has(id)
}
