import { beforeEach, describe, expect, it } from 'vitest'
import storageManager from './storageManager'

beforeEach(() => {
  localStorage.clear()
})

describe('storageManager', () => {
  it('writes and reads keys from localStorage', () => {
    storageManager.writeKey('test-key', { value: 123 })
    const result = storageManager.readKey<{ value: number }>('test-key')
    expect(result).toEqual({ value: 123 })
  })

  it('exports a valid backup JSON with data and metadata', () => {
    storageManager.writeKey(storageManager.STORAGE_KEYS.CLIENTES, [{ id: 'c1', nombre: 'Test' }])
    storageManager.writeKey(storageManager.STORAGE_KEYS.PRESUPUESTOS, [{ id: 'p1', clienteId: 'c1' }])
    const backup = storageManager.exportBackup()
    const parsed = JSON.parse(backup)

    expect(parsed).toHaveProperty('exportedAt')
    expect(parsed).toHaveProperty('appVersion')
    expect(parsed).toHaveProperty('schemaVersion')
    expect(parsed.data.clientes).toEqual([{ id: 'c1', nombre: 'Test' }])
    expect(parsed.data.presupuestos).toEqual([{ id: 'p1', clienteId: 'c1' }])
  })

  it('imports a valid backup and preserves existing data', () => {
    storageManager.writeKey(storageManager.STORAGE_KEYS.CLIENTES, [{ id: 'c1', nombre: 'Existing' }])
    storageManager.writeKey(storageManager.STORAGE_KEYS.PRESUPUESTOS, [{ id: 'p1', clienteId: 'c1' }])

    const backup = JSON.stringify({
      exportedAt: new Date().toISOString(),
      appVersion: '0.1.0',
      schemaVersion: 1,
      data: {
        clientes: [{ id: 'c1', nombre: 'Existing' }, { id: 'c2', nombre: 'New' }],
        presupuestos: [{ id: 'p1', clienteId: 'c1' }, { id: 'p2', clienteId: 'c2' }],
      },
    })

    storageManager.importBackup(backup)

    const clientes = storageManager.readKey<Array<Record<string, unknown>>>(storageManager.STORAGE_KEYS.CLIENTES)
    const presupuestos = storageManager.readKey<Array<Record<string, unknown>>>(storageManager.STORAGE_KEYS.PRESUPUESTOS)

    expect(clientes).toContainEqual({ id: 'c1', nombre: 'Existing' })
    expect(clientes).toContainEqual({ id: 'c2', nombre: 'New' })
    expect(presupuestos).toContainEqual({ id: 'p1', clienteId: 'c1' })
    expect(presupuestos).toContainEqual({ id: 'p2', clienteId: 'c2' })
  })

  it('rejects invalid JSON backup and preserves current data', () => {
    storageManager.writeKey(storageManager.STORAGE_KEYS.CLIENTES, [{ id: 'c1', nombre: 'Existing' }])
    storageManager.writeKey(storageManager.STORAGE_KEYS.PRESUPUESTOS, [{ id: 'p1', clienteId: 'c1' }])

    const backup = '{ invalid json '
    expect(() => storageManager.importBackup(backup)).toThrow()

    expect(storageManager.readKey<Array<Record<string, unknown>>>(storageManager.STORAGE_KEYS.CLIENTES)).toEqual([{ id: 'c1', nombre: 'Existing' }])
    expect(storageManager.readKey<Array<Record<string, unknown>>>(storageManager.STORAGE_KEYS.PRESUPUESTOS)).toEqual([{ id: 'p1', clienteId: 'c1' }])
  })

  it('rejects invalid backup structure and preserves current data', () => {
    storageManager.writeKey(storageManager.STORAGE_KEYS.CLIENTES, [{ id: 'c1', nombre: 'Existing' }])
    storageManager.writeKey(storageManager.STORAGE_KEYS.PRESUPUESTOS, [{ id: 'p1', clienteId: 'c1' }])

    const backup = JSON.stringify({ invalid: true })
    expect(() => storageManager.importBackup(backup)).toThrow()

    expect(storageManager.readKey<Array<Record<string, unknown>>>(storageManager.STORAGE_KEYS.CLIENTES)).toEqual([{ id: 'c1', nombre: 'Existing' }])
    expect(storageManager.readKey<Array<Record<string, unknown>>>(storageManager.STORAGE_KEYS.PRESUPUESTOS)).toEqual([{ id: 'p1', clienteId: 'c1' }])
  })

  it('runs migration from an earlier schema version', () => {
    storageManager.saveMeta({ schemaVersion: 0, appVersion: '0.0.0' })
    storageManager.registerMigration(0, 1, (meta) => {
      storageManager.writeKey(storageManager.STORAGE_KEYS.CLIENTES, [{ id: 'c1', nombre: 'Migrated' }])
      meta.schemaVersion = 1
    })

    storageManager.runMigrations()

    const meta = storageManager.loadMeta()
    expect(meta.schemaVersion).toBe(1)
    expect(storageManager.readKey<Array<Record<string, unknown>>>(storageManager.STORAGE_KEYS.CLIENTES)).toEqual([{ id: 'c1', nombre: 'Migrated' }])
  })
})
