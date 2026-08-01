const DB_NAME = 'oficios-ia-blobs'
const STORE_NAME = 'documentos'
const DB_VERSION = 1

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE_NAME)
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export async function saveBlob(id: string, blob: Blob): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).put(blob, id)
    tx.oncomplete = () => { db.close(); resolve() }
    tx.onerror = () => { db.close(); reject(tx.error) }
  })
}

export async function loadBlob(id: string): Promise<Blob | null> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const req = tx.objectStore(STORE_NAME).get(id)
    tx.oncomplete = () => { db.close(); resolve((req.result as Blob) ?? null) }
    tx.onerror = () => { db.close(); reject(tx.error) }
  })
}

export async function deleteBlob(id: string): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).delete(id)
    tx.oncomplete = () => { db.close(); resolve() }
    tx.onerror = () => { db.close(); reject(tx.error) }
  })
}

/** Devuelve todos los blobs como base64 data URL para incluir en backup */
export async function getAllBlobsAsBase64(): Promise<Array<{ id: string; dataUrl: string }>> {
  const db = await openDB()
  const entries = await new Promise<Array<{ id: string; blob: Blob }>>((resolve, reject) => {
    const results: Array<{ id: string; blob: Blob }> = []
    const tx = db.transaction(STORE_NAME, 'readonly')
    const req = tx.objectStore(STORE_NAME).openCursor()
    req.onsuccess = () => {
      const cursor = req.result
      if (!cursor) { db.close(); resolve(results); return }
      results.push({ id: String(cursor.key), blob: cursor.value as Blob })
      cursor.continue()
    }
    req.onerror = () => { db.close(); reject(req.error) }
  })

  return Promise.all(
    entries.map(({ id, blob }) =>
      new Promise<{ id: string; dataUrl: string }>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve({ id, dataUrl: reader.result as string })
        reader.onerror = () => reject(reader.error)
        reader.readAsDataURL(blob)
      }),
    ),
  )
}

export function dataUrlToBlob(dataUrl: string, mimeType: string): Blob {
  const parts = dataUrl.split(',')
  const byteString = atob(parts[1])
  const ab = new ArrayBuffer(byteString.length)
  const ia = new Uint8Array(ab)
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i)
  }
  return new Blob([ab], { type: mimeType })
}
