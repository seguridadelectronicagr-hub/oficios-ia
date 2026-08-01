import type { PresupuestoPdfConfig } from './types'

const STORAGE_KEY = 'oficios-ia:presupuestos:pdf-config-defaults'

const DEFAULT_PDF_CONFIG: PresupuestoPdfConfig = {
  modalidad: 'solo-total',
  showMaterialesSubtotal: false,
  showManoObraSubtotal: false,
  showManoObraDetalle: true,
}

export function loadPdfConfigDefaults(): PresupuestoPdfConfig {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    return DEFAULT_PDF_CONFIG
  }

  try {
    const parsed = JSON.parse(raw) as PresupuestoPdfConfig
    return {
      ...DEFAULT_PDF_CONFIG,
      ...parsed,
    }
  } catch {
    return DEFAULT_PDF_CONFIG
  }
}

export function savePdfConfigDefaults(config: PresupuestoPdfConfig) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
}
