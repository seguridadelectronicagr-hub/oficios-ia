import { SectionCard } from '../../components/ui/SectionCard'

export default function MasScreen({
  onBack,
  onOpenMateriales,
  onOpenEconomia,
  onOpenConfig,
  onOpenCobros,
}: {
  onBack: () => void
  onOpenMateriales: () => void
  onOpenEconomia: () => void
  onOpenConfig: () => void
  onOpenCobros: () => void
}) {
  return (
    <main className="mas-screen">
      <button type="button" className="button button--link" onClick={onBack}>
        ← Volver
      </button>
      <header className="mas-screen__header">
        <p className="mas-screen__eyebrow">Más</p>
        <h1 className="mas-screen__title">Atajos adicionales</h1>
      </header>
      <section className="mas-screen__grid">
        <SectionCard
          title="Cobros"
          description="Registrá y controlá los cobros de tus trabajos y presupuestos."
          icon="💰"
          actionLabel="Ver cobros"
          onAction={onOpenCobros}
        />
        <SectionCard
          title="Materiales"
          description="Administrá el catálogo de materiales para tus presupuestos."
          icon="🧱"
          actionLabel="Ir a materiales"
          onAction={onOpenMateriales}
        />
        <SectionCard
          title="Mi economía"
          description="Registra ingresos y gastos personales en un solo lugar."
          icon="💼"
          actionLabel="Ir a mi economía"
          onAction={onOpenEconomia}
        />
        <SectionCard
          title="Ajustes"
          description="Exportá e importá respaldos o revisá información de la app."
          icon="⚙️"
          actionLabel="Ir a ajustes"
          onAction={onOpenConfig}
        />
      </section>
    </main>
  )
}
