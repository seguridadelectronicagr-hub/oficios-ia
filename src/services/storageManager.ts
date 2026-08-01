import { APP_VERSION, SCHEMA_VERSION } from '../version'
import { getAllBlobsAsBase64, dataUrlToBlob, saveBlob } from '../modules/clientes/documentos/blobStorage'

const META_KEY = 'oficios-ia:meta'

export const STORAGE_KEYS = {
  CLIENTES: 'oficios-ia:clientes',
  PRESUPUESTOS: 'oficios-ia:presupuestos',
  MATERIALES: 'oficios-ia:materiales',
  ECONOMIA_MOVIMIENTOS: 'oficios-ia:economia:movimientos',
  ECONOMIA_CATEGORIAS: 'oficios-ia:economia:categorias',
  DOCUMENTOS: 'oficios-ia:documentos',
  TRABAJOS: 'oficios-ia:trabajos',
  COBROS: 'oficios-ia:cobros',
  META: META_KEY,
}

function safeParse(raw: string | null): unknown {
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function readKey<T = unknown>(key: string): T | null {
  const raw = localStorage.getItem(key)
  return (safeParse(raw) as T) ?? null
}

export function writeKey<T = unknown>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function loadMeta() {
  const meta = readKey<{ schemaVersion: number; appVersion: string }>(META_KEY)
  if (!meta) {
    const initial = { schemaVersion: SCHEMA_VERSION, appVersion: APP_VERSION }
    writeKey(META_KEY, initial)
    return initial
  }
  return meta
}

function ensureCollectionArray(key: string): Array<Record<string, unknown>> {
  const existing = readKey<Array<Record<string, unknown>>>(key)
  if (Array.isArray(existing)) {
    return existing
  }
  if (localStorage.getItem(key) === null) {
    const initialized: Array<Record<string, unknown>> = []
    writeKey(key, initialized)
    return initialized
  }
  return []
}

export function saveMeta(meta: { schemaVersion: number; appVersion: string }) {
  writeKey(META_KEY, meta)
}

export function exportBackup(): string {
  const payload = {
    exportedAt: new Date().toISOString(),
    appVersion: APP_VERSION,
    schemaVersion: SCHEMA_VERSION,
    data: {
      clientes: readKey(STORAGE_KEYS.CLIENTES) ?? [],
      presupuestos: readKey(STORAGE_KEYS.PRESUPUESTOS) ?? [],
      materiales: readKey(STORAGE_KEYS.MATERIALES) ?? [],
      economiaMovimientos: readKey(STORAGE_KEYS.ECONOMIA_MOVIMIENTOS) ?? [],
      economiaCategorias: readKey(STORAGE_KEYS.ECONOMIA_CATEGORIAS) ?? [],
      documentos: readKey(STORAGE_KEYS.DOCUMENTOS) ?? [],
      trabajos: readKey(STORAGE_KEYS.TRABAJOS) ?? [],
      cobros: readKey(STORAGE_KEYS.COBROS) ?? [],
    },
  }
  return JSON.stringify(payload, null, 2)
}

/** Backup con blobs de documentos incluidos (async) */
export async function exportBackupAsync(): Promise<string> {
  const docsMeta = readKey<Array<Record<string, unknown>>>(STORAGE_KEYS.DOCUMENTOS) ?? []
  const blobs = await getAllBlobsAsBase64()
  const blobMap = new Map(blobs.map((b) => [b.id, b.dataUrl]))
  const docsWithBlobs = docsMeta.map((d) => ({
    ...d,
    dataUrl: blobMap.get(String(d['id'])) ?? '',
  }))

  const payload = {
    exportedAt: new Date().toISOString(),
    appVersion: APP_VERSION,
    schemaVersion: SCHEMA_VERSION,
    data: {
      clientes: readKey(STORAGE_KEYS.CLIENTES) ?? [],
      presupuestos: readKey(STORAGE_KEYS.PRESUPUESTOS) ?? [],
      materiales: readKey(STORAGE_KEYS.MATERIALES) ?? [],
      economiaMovimientos: readKey(STORAGE_KEYS.ECONOMIA_MOVIMIENTOS) ?? [],
      economiaCategorias: readKey(STORAGE_KEYS.ECONOMIA_CATEGORIAS) ?? [],
      documentos: docsWithBlobs,
      trabajos: readKey(STORAGE_KEYS.TRABAJOS) ?? [],
      cobros: readKey(STORAGE_KEYS.COBROS) ?? [],
    },
  }
  return JSON.stringify(payload, null, 2)
}

export function importBackup(json: string) {
  const parsed = safeParse(json)
  if (!parsed) throw new Error('Invalid JSON')
  if (typeof parsed !== 'object' || parsed === null) throw new Error('Invalid backup structure')
  const asObj = parsed as Record<string, unknown>
  const data = asObj.data as Record<string, unknown> | undefined
  if (!data) throw new Error('Backup missing data key')
  // Validate arrays
  if (
    !Array.isArray(data.clientes) ||
    !Array.isArray(data.presupuestos) ||
    !Array.isArray(data.materiales) ||
    !Array.isArray(data.economiaMovimientos) ||
    !Array.isArray(data.economiaCategorias)
  ) {
    throw new Error('Backup data missing expected collections')
  }

  // Merge without overwriting existing items (do not delete existing)
  const existingClientes = readKey<Array<Record<string, unknown>>>(STORAGE_KEYS.CLIENTES) ?? []
  const existingPresupuestos = readKey<Array<Record<string, unknown>>>(STORAGE_KEYS.PRESUPUESTOS) ?? []
  const existingMateriales = readKey<Array<Record<string, unknown>>>(STORAGE_KEYS.MATERIALES) ?? []

  const clientesById = new Map(existingClientes.map((c) => [String((c as Record<string, unknown>)['id']), c]))
  for (const c of data.clientes as Array<unknown>) {
    const id = (c as Record<string, unknown>)['id']
    if (typeof id === 'undefined') continue
    if (!clientesById.has(String(id))) {
      existingClientes.push(c as Record<string, unknown>)
    }
  }

  const presupById = new Map(existingPresupuestos.map((p) => [String((p as Record<string, unknown>)['id']), p]))
  for (const p of data.presupuestos as Array<unknown>) {
    const id = (p as Record<string, unknown>)['id']
    if (typeof id === 'undefined') continue
    if (!presupById.has(String(id))) {
      existingPresupuestos.push(p as Record<string, unknown>)
    }
  }

  const materialesById = new Map(existingMateriales.map((m) => [String((m as Record<string, unknown>)['id']), m]))
  for (const m of data.materiales as Array<unknown>) {
    const id = (m as Record<string, unknown>)['id']
    if (typeof id === 'undefined') continue
    if (!materialesById.has(String(id))) {
      existingMateriales.push(m as Record<string, unknown>)
    }
  }

  const economiaMovimientos = readKey<Array<Record<string, unknown>>>(STORAGE_KEYS.ECONOMIA_MOVIMIENTOS) ?? []
  const economiaCategorias = readKey<Array<Record<string, unknown>>>(STORAGE_KEYS.ECONOMIA_CATEGORIAS) ?? []

  const movimientosById = new Map(economiaMovimientos.map((m) => [String((m as Record<string, unknown>)['id']), m]))
  for (const m of data.economiaMovimientos as Array<unknown>) {
    const id = (m as Record<string, unknown>)['id']
    if (typeof id === 'undefined') continue
    if (!movimientosById.has(String(id))) {
      economiaMovimientos.push(m as Record<string, unknown>)
    }
  }

  const categoriasById = new Map(economiaCategorias.map((c) => [String((c as Record<string, unknown>)['id']), c]))
  for (const c of data.economiaCategorias as Array<unknown>) {
    const id = (c as Record<string, unknown>)['id']
    if (typeof id === 'undefined') continue
    if (!categoriasById.has(String(id))) {
      economiaCategorias.push(c as Record<string, unknown>)
    }
  }

  writeKey(STORAGE_KEYS.CLIENTES, existingClientes)
  writeKey(STORAGE_KEYS.PRESUPUESTOS, existingPresupuestos)
  writeKey(STORAGE_KEYS.MATERIALES, existingMateriales)
  writeKey(STORAGE_KEYS.ECONOMIA_MOVIMIENTOS, economiaMovimientos)
  writeKey(STORAGE_KEYS.ECONOMIA_CATEGORIAS, economiaCategorias)

  // trabajos es opcional — puede no existir en backups anteriores
  if (Array.isArray(data.trabajos)) {
    const existingTrabajos = readKey<Array<Record<string, unknown>>>(STORAGE_KEYS.TRABAJOS) ?? []
    const trabajosById = new Map(existingTrabajos.map((t) => [String((t as Record<string, unknown>)['id']), t]))
    for (const t of data.trabajos as Array<unknown>) {
      const id = (t as Record<string, unknown>)['id']
      if (typeof id === 'undefined') continue
      if (!trabajosById.has(String(id))) {
        existingTrabajos.push(t as Record<string, unknown>)
      }
    }
    writeKey(STORAGE_KEYS.TRABAJOS, existingTrabajos)
  }

  // cobros es opcional — puede no existir en backups anteriores
  if (Array.isArray(data.cobros)) {
    const existingCobros = readKey<Array<Record<string, unknown>>>(STORAGE_KEYS.COBROS) ?? []
    const cobrosById = new Map(existingCobros.map((c) => [String((c as Record<string, unknown>)['id']), c]))
    for (const c of data.cobros as Array<unknown>) {
      const id = (c as Record<string, unknown>)['id']
      if (typeof id === 'undefined') continue
      if (!cobrosById.has(String(id))) {
        existingCobros.push(c as Record<string, unknown>)
      }
    }
    writeKey(STORAGE_KEYS.COBROS, existingCobros)
  }

  // documentos es opcional — puede no existir en backups anteriores
  if (Array.isArray(data.documentos)) {
    const existingDocumentos = readKey<Array<Record<string, unknown>>>(STORAGE_KEYS.DOCUMENTOS) ?? []
    const documentosById = new Map(existingDocumentos.map((d) => [String((d as Record<string, unknown>)['id']), d]))
    const pendingBlobs: Array<{ id: string; dataUrl: string; mimeType: string }> = []
    for (const d of data.documentos as Array<unknown>) {
      const doc = d as Record<string, unknown>
      const id = doc['id']
      if (typeof id === 'undefined') continue
      if (!documentosById.has(String(id))) {
        // extraer dataUrl antes de guardar en metadatos
        const { dataUrl, ...meta } = doc as Record<string, unknown> & { dataUrl?: string }
        existingDocumentos.push(meta as Record<string, unknown>)
        if (typeof dataUrl === 'string' && dataUrl.length > 0) {
          pendingBlobs.push({ id: String(id), dataUrl, mimeType: String(doc['mimeType'] ?? 'application/octet-stream') })
        }
      }
    }
    writeKey(STORAGE_KEYS.DOCUMENTOS, existingDocumentos)
    // restaurar blobs en IndexedDB (fire-and-forget; no bloquea el restore)
    for (const { id, dataUrl, mimeType } of pendingBlobs) {
      const blob = dataUrlToBlob(dataUrl, mimeType)
      saveBlob(id, blob).catch(() => { /* fallo silencioso, metadato queda sin blob */ })
    }
  }

  // Update meta
  saveMeta({ schemaVersion: SCHEMA_VERSION, appVersion: APP_VERSION })

  return { added: { clientes: existingClientes.length, presupuestos: existingPresupuestos.length } }
}

// Simple migration framework placeholder
type Migration = (meta: { schemaVersion: number }) => void
const migrations: Array<{ from: number; to: number; migrate: Migration }> = []

export function registerMigration(from: number, to: number, migrate: Migration) {
  migrations.push({ from, to, migrate })
}

export function runMigrations() {
  const meta = loadMeta()
  let current = meta.schemaVersion
  if (current >= SCHEMA_VERSION) return

  const pending = migrations
    .filter((m) => m.from >= current && m.to <= SCHEMA_VERSION)
    .sort((a, b) => a.from - b.from)

  for (const migration of pending) {
    try {
      migration.migrate(meta)
      current = migration.to
    } catch (error) {
      console.error('Migration failed, preserving existing storage', error)
      saveMeta({ schemaVersion: current, appVersion: APP_VERSION })
      return
    }
  }

  saveMeta({ schemaVersion: SCHEMA_VERSION, appVersion: APP_VERSION })
}

registerMigration(1, 2, (meta) => {
  // Schema v2 introduces the materiales catalog and migration metadata.
  meta.schemaVersion = 2
})

registerMigration(2, 3, (meta) => {
  // Schema v3 introduces the economía personal module.
  ensureCollectionArray(STORAGE_KEYS.ECONOMIA_MOVIMIENTOS)
  ensureCollectionArray(STORAGE_KEYS.ECONOMIA_CATEGORIAS)
  meta.schemaVersion = 3
})

registerMigration(3, 4, (meta) => {
  // Schema v4 introduces el modulo de trabajos.
  ensureCollectionArray(STORAGE_KEYS.TRABAJOS)
  meta.schemaVersion = 4
})

registerMigration(4, 5, (meta) => {
  // Schema v5 introduces el modulo de cobros.
  ensureCollectionArray(STORAGE_KEYS.COBROS)
  meta.schemaVersion = 5
})

export default {
  STORAGE_KEYS,
  readKey,
  writeKey,
  loadMeta,
  saveMeta,
  exportBackup,
  exportBackupAsync,
  importBackup,
  registerMigration,
  runMigrations,
}
