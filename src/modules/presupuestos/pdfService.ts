import { PDFDocument, rgb, StandardFonts, PDFFont, PDFPage } from 'pdf-lib'
import { getPresupuestoTotals } from './calculations'
import type { PresupuestoPdfConfig, PresupuestoWithCliente } from './types'
import { formatMoney } from './utils'
import { sanitizeFileName } from './pdfUtils'

const PAGE_WIDTH = 595.28
const PAGE_HEIGHT = 841.89
const MARGIN = 40
const LINE_HEIGHT = 16
const HEADER_SIZE = 18
const SUBHEADER_SIZE = 12
const TEXT_SIZE = 11
const SMALL_SIZE = 9

interface PdfResult {
  blob: Blob
  fileName: string
}

function addPage(doc: PDFDocument) {
  const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT])
  return page
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let currentLine = ''

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      currentLine = candidate
    } else {
      if (currentLine) {
        lines.push(currentLine)
      }
      currentLine = word
    }
  }

  if (currentLine) {
    lines.push(currentLine)
  }

  return lines
}

function drawText(page: PDFPage, text: string, x: number, y: number, font: PDFFont, size: number, color = rgb(0.11, 0.09, 0.15)) {
  page.drawText(text, {
    x,
    y,
    size,
    font,
    color,
  })
}

function drawWrappedText(page: PDFPage, text: string, x: number, y: number, font: PDFFont, size: number, maxWidth: number) {
  const lines = wrapText(text, font, size, maxWidth)
  let currentY = y
  for (const line of lines) {
    drawText(page, line, x, currentY, font, size)
    currentY -= LINE_HEIGHT
  }
  return lines.length * LINE_HEIGHT
}

export async function generatePresupuestoPdf(
  presupuesto: PresupuestoWithCliente,
  config: PresupuestoPdfConfig,
): Promise<PdfResult> {
  const doc = await PDFDocument.create()
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const boldFont = await doc.embedFont(StandardFonts.HelveticaBold)
  let page = addPage(doc)
  let y = PAGE_HEIGHT - MARGIN
  const usableWidth = PAGE_WIDTH - MARGIN * 2

  function ensureSpace(height: number) {
    if (y - height < MARGIN) {
      page = addPage(doc)
      y = PAGE_HEIGHT - MARGIN
    }
  }

  function sectionHeader(text: string) {
    ensureSpace(LINE_HEIGHT * 2)
    drawText(page, text, MARGIN, y, boldFont, SUBHEADER_SIZE)
    y -= LINE_HEIGHT * 1.5
  }

  function drawKeyValue(label: string, value: string) {
    const labelText = `${label}: `
    const labelWidth = font.widthOfTextAtSize(labelText, TEXT_SIZE)
    drawText(page, labelText, MARGIN, y, font, TEXT_SIZE)
    drawText(page, value, MARGIN + labelWidth, y, boldFont, TEXT_SIZE)
    y -= LINE_HEIGHT
  }

  drawText(page, 'Oficios IA', MARGIN, y, boldFont, HEADER_SIZE)
  y -= LINE_HEIGHT * 1.5
  drawText(page, 'Presupuesto profesional', MARGIN, y, font, TEXT_SIZE)
  y -= LINE_HEIGHT * 1.5

  sectionHeader('Datos del presupuesto')
  drawKeyValue('N.º presupuesto', String(presupuesto.numero))
  drawKeyValue('Fecha emisión', new Date(presupuesto.fechaCreacion).toLocaleDateString())
  drawKeyValue('Fecha validez', new Date(presupuesto.fechaValidez).toLocaleDateString())

  const clienteNombre = presupuesto.clienteNombre || 'Cliente'
  sectionHeader('Cliente')
  drawKeyValue('Nombre', clienteNombre)
  if (presupuesto.clienteId) {
    drawKeyValue('Teléfono', presupuesto.clienteId ? presupuesto.clienteId : 'No informado')
  }
  drawKeyValue('Dirección', presupuesto.direccion || 'No informada')

  sectionHeader('Trabajo')
  drawKeyValue('Título', presupuesto.titulo || 'Sin título')
  const descriptionHeight = drawWrappedText(page, presupuesto.direccion || '', MARGIN, y, font, TEXT_SIZE, usableWidth)
  if (presupuesto.direccion) {
    y -= descriptionHeight
  }
  y -= LINE_HEIGHT / 1.5

  const totals = getPresupuestoTotals(
    presupuesto.materiales,
    presupuesto.manoObra,
    presupuesto.descuentoPorcentaje,
    presupuesto.descuentoImporte,
  )

  if (config.modalidad === 'solo-total') {
    sectionHeader('Resumen')
    drawText(page, 'Esta modalidad muestra el total final sin el detalle de materiales.', MARGIN, y, font, SMALL_SIZE)
    y -= LINE_HEIGHT * 2
    drawKeyValue('Total final', formatMoney(totals.total))
  }

  if (config.modalidad === 'materiales-sin-precios') {
    sectionHeader('Materiales')
    if (presupuesto.materiales.length === 0) {
      drawText(page, 'No hay materiales registrados.', MARGIN, y, font, TEXT_SIZE)
      y -= LINE_HEIGHT
    } else {
      for (const item of presupuesto.materiales) {
        ensureSpace(LINE_HEIGHT * 3)
        drawText(page, item.descripcion || 'Material sin descripción', MARGIN, y, boldFont, TEXT_SIZE)
        y -= LINE_HEIGHT
        drawText(page, `Cantidad: ${item.cantidad}`, MARGIN, y, font, SMALL_SIZE)
        drawText(page, `Unidad: ${item.unidad || '-'}`, MARGIN + usableWidth / 2, y, font, SMALL_SIZE)
        y -= LINE_HEIGHT * 1.5
      }
    }

    if (config.showMaterialesSubtotal) {
      sectionHeader('Subtotal global de materiales')
      drawKeyValue('Subtotal materiales', formatMoney(totals.ventaMateriales))
    }

    if (config.showManoObraDetalle) {
      sectionHeader('Mano de obra')
      if (presupuesto.manoObra.length === 0) {
        drawText(page, 'No hay conceptos de mano de obra.', MARGIN, y, font, TEXT_SIZE)
        y -= LINE_HEIGHT
      } else {
        for (const item of presupuesto.manoObra) {
          ensureSpace(LINE_HEIGHT * 3)
          drawText(page, item.descripcion || 'Concepto sin descripción', MARGIN, y, boldFont, TEXT_SIZE)
          y -= LINE_HEIGHT
          drawText(page, `Cantidad: ${item.cantidad}`, MARGIN, y, font, SMALL_SIZE)
          drawText(page, `Precio unitario: ${formatMoney(item.precioUnitario)}`, MARGIN + usableWidth / 2, y, font, SMALL_SIZE)
          y -= LINE_HEIGHT * 1.5
        }
      }
    }

    if (config.showManoObraSubtotal) {
      sectionHeader('Subtotal global de mano de obra')
      drawKeyValue('Subtotal mano de obra', formatMoney(totals.manoObraTotal))
    }

    if (!config.showMaterialesSubtotal && !config.showManoObraSubtotal) {
      sectionHeader('Total')
      drawKeyValue('Total final', formatMoney(totals.total))
    }
  }

  if (config.modalidad === 'detalle-completo') {
    sectionHeader('Materiales')
    if (presupuesto.materiales.length === 0) {
      drawText(page, 'No hay materiales registrados.', MARGIN, y, font, TEXT_SIZE)
      y -= LINE_HEIGHT
    } else {
      for (const item of presupuesto.materiales) {
        ensureSpace(LINE_HEIGHT * 4)
        drawText(page, item.descripcion || 'Material sin descripción', MARGIN, y, boldFont, TEXT_SIZE)
        y -= LINE_HEIGHT
        drawText(page, `Cantidad: ${item.cantidad}`, MARGIN, y, font, SMALL_SIZE)
        drawText(page, `Unidad: ${item.unidad || '-'}`, MARGIN + usableWidth / 2, y, font, SMALL_SIZE)
        y -= LINE_HEIGHT
        drawText(page, `Precio unitario: ${formatMoney(item.precioUnitario)}`, MARGIN, y, font, SMALL_SIZE)
        drawText(page, `Subtotal: ${formatMoney(item.cantidad * item.precioUnitario)}`, MARGIN + usableWidth / 2, y, font, SMALL_SIZE)
        y -= LINE_HEIGHT * 1.5
      }
    }

    sectionHeader('Mano de obra')
    if (presupuesto.manoObra.length === 0) {
      drawText(page, 'No hay conceptos de mano de obra.', MARGIN, y, font, TEXT_SIZE)
      y -= LINE_HEIGHT
    } else {
      for (const item of presupuesto.manoObra) {
        ensureSpace(LINE_HEIGHT * 4)
        drawText(page, item.descripcion || 'Concepto sin descripción', MARGIN, y, boldFont, TEXT_SIZE)
        y -= LINE_HEIGHT
        drawText(page, `Cantidad: ${item.cantidad}`, MARGIN, y, font, SMALL_SIZE)
        drawText(page, `Precio unitario: ${formatMoney(item.precioUnitario)}`, MARGIN + usableWidth / 2, y, font, SMALL_SIZE)
        y -= LINE_HEIGHT
        drawText(page, `Subtotal: ${formatMoney(item.cantidad * item.precioUnitario)}`, MARGIN, y, font, SMALL_SIZE)
        y -= LINE_HEIGHT * 1.5
      }
    }

    sectionHeader('Totales')
    drawKeyValue('Subtotal', formatMoney(totals.subtotal))
    drawKeyValue('Descuento', formatMoney(totals.descuento))
    drawKeyValue('Total final', formatMoney(totals.total))
  }

  sectionHeader('Observaciones para el cliente')
  if (presupuesto.observacionesCliente.trim()) {
    y -= drawWrappedText(page, presupuesto.observacionesCliente, MARGIN, y, font, TEXT_SIZE, usableWidth)
  } else {
    drawText(page, 'No hay observaciones adicionales.', MARGIN, y, font, TEXT_SIZE)
    y -= LINE_HEIGHT
  }

  y -= LINE_HEIGHT
  drawText(page, `Validez del presupuesto hasta ${new Date(presupuesto.fechaValidez).toLocaleDateString()}.`, MARGIN, y, font, SMALL_SIZE)

  const pdfBytes = await doc.save()
  const blob = new Blob([pdfBytes as unknown as ArrayBuffer], { type: 'application/pdf' })
  const customerName = sanitizeFileName(clienteNameForFilename(presupuesto.clienteNombre))
  const fileName = `Presupuesto-${String(presupuesto.numero).padStart(5, '0')}-${customerName || 'cliente'}.pdf`
  return { blob, fileName }
}

function clienteNameForFilename(nombre: string) {
  return nombre.trim().replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-]/g, '')
}
