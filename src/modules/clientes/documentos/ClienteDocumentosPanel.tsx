import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import type { DocumentoCategoria } from './types'
import { CATEGORIAS_DOCUMENTO } from './types'
import {
  createDocumento,
  deleteDocumento,
  loadDocumentosByCliente,
  MAX_FILE_SIZE_BYTES,
  migrateDocumentosToIndexedDB,
} from './storage'
import { loadBlob } from './blobStorage'
import type { ClienteDocumento } from './types'
import './styles.css'

interface Props {
  clienteId: string
}

interface FormValues {
  nombre: string
  categoria: DocumentoCategoria
  fecha: string
  observaciones: string
}

function emptyForm(): FormValues {
  return {
    nombre: '',
    categoria: 'otro',
    fecha: new Date().toISOString().slice(0, 10),
    observaciones: '',
  }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function ClienteDocumentosPanel({ clienteId }: Props) {
  const [documentos, setDocumentos] = useState<ClienteDocumento[]>([])
  const [showForm, setShowForm] = useState(false)
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [formValues, setFormValues] = useState<FormValues>(emptyForm())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [usedBytes, setUsedBytes] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    migrateDocumentosToIndexedDB().then(() => {
      refresh()
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clienteId])

  function refresh() {
    const docs = loadDocumentosByCliente(clienteId)
    setDocumentos(docs)
    setUsedBytes(docs.reduce((sum, d) => sum + d.size, 0))
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    if (!file) return

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError(`El archivo supera el límite de ${formatBytes(MAX_FILE_SIZE_BYTES)} (${formatBytes(file.size)}).`)
      event.target.value = ''
      return
    }

    setError(null)
    setPendingFile(file)
    setFormValues((c) => ({ ...c, nombre: file.name.replace(/\.[^.]+$/, '') }))
    setShowForm(true)
  }

  function handleAddClick() {
    if (fileInputRef.current) fileInputRef.current.value = ''
    fileInputRef.current?.click()
  }

  function handleCancel() {
    setShowForm(false)
    setPendingFile(null)
    setFormValues(emptyForm())
    setError(null)
  }

  async function handleSave() {
    if (!pendingFile) return
    if (!formValues.nombre.trim()) { setError('El nombre es obligatorio.'); return }

    setSaving(true)
    try {
      await createDocumento(
        clienteId,
        {
          nombre: formValues.nombre.trim(),
          categoria: formValues.categoria,
          fecha: formValues.fecha,
          observaciones: formValues.observaciones.trim() || undefined,
          mimeType: pendingFile.type || 'application/octet-stream',
          size: pendingFile.size,
        },
        pendingFile,
      )
      refresh()
      setShowForm(false)
      setPendingFile(null)
      setFormValues(emptyForm())
      setError(null)
    } catch {
      setError('No se pudo guardar el documento.')
    } finally {
      setSaving(false)
    }
  }

  async function handleOpen(doc: ClienteDocumento) {
    const blob = await loadBlob(doc.id)
    if (!blob) { setError(`No se encontró el archivo "${doc.nombre}".`); return }
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
    // revocar después de que el navegador lo abra
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }

  async function handleDownload(doc: ClienteDocumento) {
    const blob = await loadBlob(doc.id)
    if (!blob) { setError(`No se encontró el archivo "${doc.nombre}".`); return }
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = doc.nombre
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  async function handleDelete(id: string, nombre: string) {
    const confirmed = window.confirm(`¿Eliminar el documento "${nombre}"?`)
    if (!confirmed) return
    await deleteDocumento(id)
    refresh()
  }

  return (
    <div className="documentos-panel">
      <div className="documentos-panel__header">
        <div>
          <h3>📂 Documentos</h3>
          {usedBytes > 0 ? (
            <p className="documentos-panel__used">Espacio usado: {formatBytes(usedBytes)}</p>
          ) : null}
        </div>
        <button type="button" className="button button--primary" onClick={handleAddClick}>
          Agregar documento
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        className="documentos-panel__file-input"
        onChange={handleFileChange}
      />

      {showForm && pendingFile ? (
        <div className="documentos-panel__form">
          <p className="documentos-panel__file-info">
            Archivo: <strong>{pendingFile.name}</strong> ({formatBytes(pendingFile.size)})
          </p>

          <label>
            Nombre
            <input
              type="text"
              value={formValues.nombre}
              onChange={(e) => setFormValues((c) => ({ ...c, nombre: e.target.value }))}
            />
          </label>

          <label>
            Categoría
            <select
              value={formValues.categoria}
              onChange={(e) => setFormValues((c) => ({ ...c, categoria: e.target.value as DocumentoCategoria }))}
            >
              {(Object.keys(CATEGORIAS_DOCUMENTO) as DocumentoCategoria[]).map((cat) => (
                <option key={cat} value={cat}>{CATEGORIAS_DOCUMENTO[cat]}</option>
              ))}
            </select>
          </label>

          <label>
            Fecha
            <input
              type="date"
              value={formValues.fecha}
              onChange={(e) => setFormValues((c) => ({ ...c, fecha: e.target.value }))}
            />
          </label>

          <label>
            Observaciones
            <textarea
              value={formValues.observaciones}
              onChange={(e) => setFormValues((c) => ({ ...c, observaciones: e.target.value }))}
              rows={2}
            />
          </label>

          {error ? <p className="form-error">{error}</p> : null}

          <div className="documentos-panel__form-actions">
            <button type="button" className="button button--secondary" onClick={handleCancel}>
              Cancelar
            </button>
            <button type="button" className="button button--primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </div>
      ) : null}

      {!showForm && error ? <p className="form-error">{error}</p> : null}

      {documentos.length === 0 ? (
        <p className="empty-state">No hay documentos cargados para este cliente.</p>
      ) : (
        <ul className="documentos-panel__list">
          {documentos.map((doc) => (
            <li key={doc.id} className="documentos-panel__item">
              <div className="documentos-panel__item-info">
                <strong>{doc.nombre}</strong>
                <span className="documentos-panel__badge">{CATEGORIAS_DOCUMENTO[doc.categoria]}</span>
                <span className="documentos-panel__meta">
                  {new Date(doc.fecha).toLocaleDateString()} · {formatBytes(doc.size)}
                </span>
                {doc.observaciones ? (
                  <p className="documentos-panel__obs">{doc.observaciones}</p>
                ) : null}
              </div>
              <div className="documentos-panel__item-actions">
                <button type="button" className="button button--secondary" onClick={() => handleOpen(doc)}>
                  Abrir
                </button>
                <button type="button" className="button button--secondary" onClick={() => handleDownload(doc)}>
                  Descargar
                </button>
                <button type="button" className="button button--link" onClick={() => handleDelete(doc.id, doc.nombre)}>
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
