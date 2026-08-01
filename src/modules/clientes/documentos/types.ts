export type DocumentoCategoria =
  | 'dar-ute'
  | 'contrato'
  | 'presupuesto-firmado'
  | 'factura'
  | 'garantia'
  | 'manual'
  | 'foto'
  | 'otro'

export const CATEGORIAS_DOCUMENTO: Record<DocumentoCategoria, string> = {
  'dar-ute': 'DAR UTE',
  'contrato': 'Contrato',
  'presupuesto-firmado': 'Presupuesto firmado',
  'factura': 'Factura',
  'garantia': 'Garantía',
  'manual': 'Manual',
  'foto': 'Foto',
  'otro': 'Otro',
}

/** Metadatos almacenados en localStorage. El blob vive en IndexedDB. */
export interface ClienteDocumento {
  id: string
  clienteId: string
  nombre: string
  categoria: DocumentoCategoria
  fecha: string
  observaciones?: string
  mimeType: string
  /** tamaño original en bytes — solo para mostrar, el blob real está en IndexedDB */
  size: number
  createdAt: string
}

/** Forma extendida usada únicamente en backup/restore y migración */
export interface ClienteDocumentoConBlob extends ClienteDocumento {
  dataUrl: string
}
