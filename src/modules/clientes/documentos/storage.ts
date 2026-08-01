import storageManager from '../../../services/storageManager'
import { getISODate } from '../../../services/storage'
import type { ClienteDocumento } from './types'
import { saveBlob, deleteBlob, dataUrlToBlob } from './blobStorage'

/** Límite configurable por archivo (por defecto 10 MB) */
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024

function randomId() {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `doc-${Date.now()}`
}

function loadAllMeta(): ClienteDocumento[] {
  return storageManager.readKey<ClienteDocumento[]>(storageManager.STORAGE_KEYS.DOCUMENTOS) ?? []
}

function saveAllMeta(items: ClienteDocumento[]) {
  storageManager.writeKey(storageManager.STORAGE_KEYS.DOCUMENTOS, items)
}

export function loadDocumentosByCliente(clienteId: string): ClienteDocumento[] {
  return loadAllMeta().filter((d) => d.clienteId === clienteId)
}

export async function createDocumento(
  clienteId: string,
  meta: Omit<ClienteDocumento, 'id' | 'clienteId' | 'createdAt'>,
  blob: Blob,
): Promise<ClienteDocumento> {
  const doc: ClienteDocumento = {
    ...meta,
    id: randomId(),
    clienteId,
    createdAt: getISODate(),
  }
  await saveBlob(doc.id, blob)
  saveAllMeta([doc, ...loadAllMeta()])
  return doc
}

export async function deleteDocumento(id: string): Promise<boolean> {
  const all = loadAllMeta()
  const filtered = all.filter((d) => d.id !== id)
  if (filtered.length === all.length) return false
  await deleteBlob(id)
  saveAllMeta(filtered)
  return true
}

export function loadAllDocumentosMeta(): ClienteDocumento[] {
  return loadAllMeta()
}

/** Migra documentos que aún tienen dataUrl en localStorage hacia IndexedDB */
export async function migrateDocumentosToIndexedDB(): Promise<void> {
  const raw = storageManager.readKey<Array<ClienteDocumento & { dataUrl?: string }>>(
    storageManager.STORAGE_KEYS.DOCUMENTOS,
  ) ?? []

  const needsMigration = raw.filter((d) => typeof d.dataUrl === 'string' && d.dataUrl.length > 0)
  if (needsMigration.length === 0) return

  for (const doc of needsMigration) {
    if (!doc.dataUrl) continue
    try {
      const blob = dataUrlToBlob(doc.dataUrl, doc.mimeType || 'application/octet-stream')
      await saveBlob(doc.id, blob)
    } catch {
      // si falla la migración del blob, el documento queda sin archivo
    }
  }

  // limpiar dataUrl de los metadatos guardados
  const cleaned = raw.map((doc) => {
    const docAny = doc as unknown as Record<string, unknown>
    const { dataUrl: _unused, ...rest } = docAny
    void _unused
    return rest as unknown as ClienteDocumento
  })
  saveAllMeta(cleaned)
}
