import type { ManoObraItem, PresupuestoMaterial } from './types'

function parseAmount(value: number): number {
  return Number.isFinite(value) ? value : 0
}

export function getMaterialCosto(material: PresupuestoMaterial) {
  return parseAmount(material.cantidad) * parseAmount(material.costoUnitario)
}

export function getMaterialVenta(material: PresupuestoMaterial) {
  return parseAmount(material.cantidad) * parseAmount(material.precioUnitario)
}

export function getMaterialesCostoTotal(materiales: PresupuestoMaterial[]) {
  return materiales.reduce((sum, item) => sum + getMaterialCosto(item), 0)
}

export function getMaterialesVentaTotal(materiales: PresupuestoMaterial[]) {
  return materiales.reduce((sum, item) => sum + getMaterialVenta(item), 0)
}

export function getManoObraSubtotal(items: ManoObraItem[]) {
  return items.reduce((sum, item) => sum + parseAmount(item.cantidad) * parseAmount(item.precioUnitario), 0)
}

export function getSubtotal(materiales: PresupuestoMaterial[], manoObra: ManoObraItem[]) {
  return getMaterialesVentaTotal(materiales) + getManoObraSubtotal(manoObra)
}

export function getDescuentoTotal(subtotal: number, porcentaje: number, importe: number) {
  const safePercent = Math.max(0, Math.min(porcentaje, 100))
  const discountFromPercent = subtotal * safePercent / 100
  return Math.max(0, discountFromPercent + Math.max(0, importe))
}

export function getTotalFinal(subtotal: number, descuento: number) {
  return Math.max(0, subtotal - descuento)
}

export function getGananciaEstimada(costoTotal: number, totalFinal: number) {
  const ganancia = Math.max(0, totalFinal - costoTotal)
  const margen = totalFinal > 0 ? (ganancia / totalFinal) * 100 : 0
  return { ganancia, margen }
}

export function getPresupuestoTotals(
  materiales: PresupuestoMaterial[],
  manoObra: ManoObraItem[],
  descuentoPorcentaje: number,
  descuentoImporte: number,
) {
  const costoMateriales = getMaterialesCostoTotal(materiales)
  const ventaMateriales = getMaterialesVentaTotal(materiales)
  const manoObraTotal = getManoObraSubtotal(manoObra)
  const subtotal = ventaMateriales + manoObraTotal
  const descuento = getDescuentoTotal(subtotal, descuentoPorcentaje, descuentoImporte)
  const total = getTotalFinal(subtotal, descuento)
  const { ganancia, margen } = getGananciaEstimada(costoMateriales, total)

  return {
    costoMateriales,
    ventaMateriales,
    manoObraTotal,
    subtotal,
    descuento,
    total,
    ganancia,
    margen,
  }
}

export type PresupuestoTotals = ReturnType<typeof getPresupuestoTotals>
