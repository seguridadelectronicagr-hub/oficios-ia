import type { Cliente } from '../clientes/types'
import type { Presupuesto } from './types'
import { getPresupuestoTotals } from './calculations'
import { formatMoney } from './utils'
import { useEffect, useState } from 'react'
import { PresupuestoPdfActions } from './PresupuestoPdfActions'
import { PresupuestoPdfConfigModal } from './PresupuestoPdfConfigModal'
import { formatWhatsAppMessage, normalizePhone } from './pdfUtils'
import { loadPdfConfigDefaults, savePdfConfigDefaults } from './pdfConfigStorage'

interface PresupuestoDetailsProps {
  presupuesto: Presupuesto
  cliente?: Cliente
  onBack: () => void
  onEdit: () => void
  onDuplicate: () => void
  onDelete: () => void
  onChangeState: (estado: Presupuesto['estado']) => void
  onUpdatePresupuesto: (id: string, updates: Partial<Omit<Presupuesto, 'id' | 'createdAt' | 'updatedAt'>>) => void
  onMarkAsSent: (id: string) => void
  onRegistrarCobro?: () => void
}

export function PresupuestoDetails({
  presupuesto,
  cliente,
  onBack,
  onEdit,
  onDuplicate,
  onDelete,
  onChangeState,
  onUpdatePresupuesto,
  onMarkAsSent,
  onRegistrarCobro,
}: PresupuestoDetailsProps) {
  const totals = getPresupuestoTotals(
    presupuesto.materiales,
    presupuesto.manoObra,
    presupuesto.descuentoPorcentaje,
    presupuesto.descuentoImporte,
  )

  const [showPdfModal, setShowPdfModal] = useState(false)
  const [pdfConfig, setPdfConfig] = useState(
    presupuesto.pdfConfig ?? loadPdfConfigDefaults(),
  )
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [pdfFileName, setPdfFileName] = useState('')
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl)
      }
    }
  }, [pdfUrl])

  async function handleGeneratePdf(config: typeof pdfConfig, remember: boolean) {
    const { generatePresupuestoPdf } = await import('./pdfService')
    const result = await generatePresupuestoPdf({ ...presupuesto, cliente }, config)
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl)
    }
    const url = URL.createObjectURL(result.blob)
    setPdfBlob(result.blob)
    setPdfFileName(result.fileName)
    setPdfUrl(url)
    setPdfConfig(config)
    setShowPdfModal(false)
    setNotice('PDF generado correctamente.')
    onUpdatePresupuesto(presupuesto.id, {
      pdfConfig: config,
      pdfGeneratedAt: new Date().toISOString(),
    })
    if (remember) {
      savePdfConfigDefaults(config)
    }
  }

  function handleViewPdf() {
    if (!pdfUrl) {
      setNotice('Generá el PDF primero.')
      return
    }
    window.open(pdfUrl, '_blank')
  }

  function handleSavePdf() {
    if (!pdfBlob) {
      setNotice('Generá el PDF primero.')
      return
    }
    const link = document.createElement('a')
    link.href = pdfUrl ?? URL.createObjectURL(pdfBlob)
    link.download = pdfFileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    setNotice('PDF descargado. Revisa tu carpeta de descargas.')
  }

  async function askMarkAsSent() {
    const confirmed = window.confirm('¿Querés marcar este presupuesto como enviado?')
    if (confirmed) {
      onMarkAsSent(presupuesto.id)
    }
  }

  async function handleSharePdf() {
    if (!pdfBlob) {
      setNotice('Generá el PDF primero.')
      return
    }
    const file = new File([pdfBlob], pdfFileName, { type: 'application/pdf' })
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          title: `Presupuesto ${presupuesto.numero}`,
          text: `Presupuesto N.º ${presupuesto.numero}`,
          files: [file],
        })
        setNotice('Compartido correctamente.')
        await askMarkAsSent()
        return
      } catch {
        setNotice('No se pudo completar el compartir.')
      }
    }
    setNotice('Este navegador no permite compartir archivos. Usa Guardar PDF y luego comparte manualmente.')
  }

  async function handleWhatsApp() {
    if (!cliente?.telefono) {
      window.alert('El cliente no tiene teléfono registrado. Por favor edítalo primero.')
      return
    }

    const normalized = normalizePhone(cliente.telefono)
    if (!normalized) {
      window.alert('El teléfono del cliente no es válido para WhatsApp.')
      return
    }

    const message = formatWhatsAppMessage(presupuesto)
    const whatsappUrl = `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`
    if (pdfBlob) {
      const file = new File([pdfBlob], pdfFileName, { type: 'application/pdf' })
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({
            title: `Presupuesto ${presupuesto.numero}`,
            text: message,
            files: [file],
          })
          setNotice('WhatsApp abierto con el presupuesto adjunto.')
          await askMarkAsSent()
          return
        } catch {
          setNotice('No se pudo compartir por WhatsApp automáticamente.')
        }
      }
    }
    if (!pdfBlob) {
      setNotice('Generá el PDF primero y luego comparte por WhatsApp.')
    } else {
      handleSavePdf()
      setNotice('Abriendo WhatsApp. Adjunta el PDF manualmente si es necesario.')
    }
    window.open(whatsappUrl, '_blank')
  }

  return (
    <section className="presupuesto-details">
      <button type="button" className="button button--link" onClick={onBack}>
        ← Volver
      </button>
      <div className="presupuesto-details__card">
        <div className="presupuesto-details__header">
          <p className="presupuesto-details__eyebrow">Presupuesto #{presupuesto.numero}</p>
          <h2>{presupuesto.titulo || 'Presupuesto sin título'}</h2>
          <span className={`estado estado--${presupuesto.estado}`}>{presupuesto.estado}</span>
        </div>

        <div className="presupuesto-details__info-grid">
          <div>
            <p>Cliente</p>
            <strong>{presupuesto.clienteNombre}</strong>
          </div>
          <div>
            <p>Fecha creación</p>
            <strong>{new Date(presupuesto.fechaCreacion).toLocaleDateString()}</strong>
          </div>
          <div>
            <p>Validez hasta</p>
            <strong>{new Date(presupuesto.fechaValidez).toLocaleDateString()}</strong>
          </div>
          <div>
            <p>Dirección</p>
            <strong>{presupuesto.direccion || 'No informada'}</strong>
          </div>
        </div>

        <div className="presupuesto-details__section">
          <h3>Materiales</h3>
          {presupuesto.materiales.length === 0 ? (
            <p className="empty-state">No hay materiales registrados.</p>
          ) : (
            presupuesto.materiales.map((item) => (
              <div key={item.id} className="presupuesto-details__item">
                <div>
                  <strong>{item.descripcion}</strong>
                  <p>{item.cantidad} {item.unidad}</p>
                </div>
                <span>{formatMoney(item.cantidad * item.precioUnitario)}</span>
              </div>
            ))
          )}
        </div>

        <div className="presupuesto-details__section">
          <h3>Mano de obra</h3>
          {presupuesto.manoObra.length === 0 ? (
            <p className="empty-state">No hay conceptos de mano de obra.</p>
          ) : (
            presupuesto.manoObra.map((item) => (
              <div key={item.id} className="presupuesto-details__item">
                <div>
                  <strong>{item.descripcion}</strong>
                  <p>{item.cantidad} unidades</p>
                </div>
                <span>{formatMoney(item.cantidad * item.precioUnitario)}</span>
              </div>
            ))
          )}
        </div>

        <div className="presupuesto-details__summary">
          <div>
            <span>Subtotal</span>
            <strong>{formatMoney(totals.subtotal)}</strong>
          </div>
          <div>
            <span>Descuento</span>
            <strong>{formatMoney(totals.descuento)}</strong>
          </div>
          <div>
            <span>Total final</span>
            <strong>{formatMoney(totals.total)}</strong>
          </div>
          <div>
            <span>Ganancia estimada</span>
            <strong>{formatMoney(totals.ganancia)}</strong>
          </div>
          <div>
            <span>Margen estimado</span>
            <strong>{totals.margen.toFixed(1)}%</strong>
          </div>
        </div>

        <div className="presupuesto-details__state">
          <label>
            Cambiar estado
            <select
              value={presupuesto.estado}
              onChange={(event) => onChangeState(event.target.value as Presupuesto['estado'])}
            >
              <option value="borrador">Borrador</option>
              <option value="enviado">Enviado</option>
              <option value="aceptado">Aceptado</option>
              <option value="rechazado">Rechazado</option>
              <option value="vencido">Vencido</option>
            </select>
          </label>
        </div>

        <div className="presupuesto-details__actions">
          <button type="button" className="button button--secondary" onClick={onEdit}>
            Editar
          </button>
          <button type="button" className="button button--secondary" onClick={onDuplicate}>
            Duplicar
          </button>
          <button type="button" className="button button--danger" onClick={onDelete}>
            Eliminar
          </button>
          <button type="button" className="button button--primary" onClick={() => setShowPdfModal(true)}>
            Generar PDF
          </button>
          {onRegistrarCobro ? (
            <button type="button" className="button button--secondary" onClick={onRegistrarCobro}>
              Registrar cobro
            </button>
          ) : null}
        </div>

        {pdfBlob ? (
          <PresupuestoPdfActions
            onView={handleViewPdf}
            onSave={handleSavePdf}
            onShare={handleSharePdf}
            onWhatsApp={handleWhatsApp}
            total={totals.total}
          />
        ) : null}

        {notice ? <p className="pdf-notice">{notice}</p> : null}
      </div>

      {showPdfModal ? (
        <PresupuestoPdfConfigModal
          config={pdfConfig}
          onCancel={() => setShowPdfModal(false)}
          onSave={handleGeneratePdf}
        />
      ) : null}
    </section>
  )
}
