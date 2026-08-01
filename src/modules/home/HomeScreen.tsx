import { SectionCard } from '../../components/ui/SectionCard'

export default function HomeScreen({
  onOpenClientes,
  onOpenPresupuestos,
  onOpenTrabajos,
  onOpenMore,
}: {
  onOpenClientes: () => void
  onOpenPresupuestos: () => void
  onOpenTrabajos: () => void
  onOpenMore: () => void
}) {
  return (
    <main className="home-screen">
      <header className="home-screen__header">
        <p className="home-screen__eyebrow">Oficios IA</p>
        <h1 className="home-screen__title">Simplifica tu día a día</h1>
        <p className="home-screen__subtitle">
          Accede rápido a clientes, presupuestos y herramientas útiles sin distraerte.
        </p>
      </header>

      <section className="home-screen__grid">
        <SectionCard
          title="Clientes"
          description="Registra y revisa datos de tus clientes sin conexión."
          icon="👤"
          actionLabel="Ver clientes"
          onAction={onOpenClientes}
        />
        <SectionCard
          title="Presupuestos"
          description="Crea y revisa tus presupuestos con claridad."
          icon="🧾"
          actionLabel="Ver presupuestos"
          onAction={onOpenPresupuestos}
        />
        <SectionCard
          title="Trabajos"
          description="Mantén tus trabajos y notas rápidas en un lugar central."
          icon="🔧"
          actionLabel="Ver trabajos"
          onAction={onOpenTrabajos}
        />
        <SectionCard
          title="Más"
          description="Encuentra materiales, economía personal y ajustes." 
          icon="➕"
          actionLabel="Ver más"
          onAction={onOpenMore}
        />
      </section>

      <p style={{ fontSize: '0.78rem', color: '#9e97aa', textAlign: 'center' }}>Creado por GR</p>
    </main>
  )
}
