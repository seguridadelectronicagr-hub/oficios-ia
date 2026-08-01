import { SectionCard } from '../../components/ui/SectionCard'
import type { NavItem } from '../../types'

const navItems: Array<{ key: NavItem; label: string }> = [
  { key: 'inicio', label: 'Inicio' },
  { key: 'clientes', label: 'Clientes' },
  { key: 'presupuestos', label: 'Presupuestos' },
  { key: 'trabajos', label: 'Trabajos' },
  { key: 'cobros', label: 'Cobros' },
  { key: 'configuracion', label: 'Ajustes' },
]

export default function HomeScreen({
  onOpenClientes,
  onOpenPresupuestos,
}: {
  onOpenClientes: () => void
  onOpenPresupuestos: () => void
}) {
  return (
    <main className="home-screen">
      <header className="home-screen__header">
        <p className="home-screen__eyebrow">Oficios IA</p>
        <h1 className="home-screen__title">Gestión offline para oficios</h1>
        <p className="home-screen__subtitle">
          Controla clientes, presupuestos y trabajos desde tu celular sin conexión.
        </p>
      </header>

      <section className="home-screen__grid">
        <SectionCard
          title="Clientes"
          description="Registra y revisa datos de tus clientes en cualquier momento."
          icon="👤"
          actionLabel="Ver clientes"
          onAction={onOpenClientes}
        />
        <SectionCard
          title="Presupuestos"
          description="Crea presupuestos con materiales, mano de obra y márgenes claros."
          icon="🧾"
          actionLabel="Ver presupuestos"
          onAction={onOpenPresupuestos}
        />
        <SectionCard
          title="Trabajos"
          description="Sigue el estado de tus trabajos y mantén notas rápidas."
          icon="🔧"
          actionLabel="Próximamente"
          onAction={() => undefined}
        />
        <SectionCard
          title="Cobros"
          description="Registra pagos y planifica cobros sin depender de internet."
          icon="💰"
          actionLabel="Próximamente"
          onAction={() => undefined}
        />
      </section>

      <nav className="home-screen__nav" aria-label="Navegación principal">
        {navItems.slice(0, 5).map((item) => (
          <button
            key={item.key}
            type="button"
            className="home-screen__nav-item"
            onClick={
              item.key === 'clientes'
                ? onOpenClientes
                : item.key === 'presupuestos'
                ? onOpenPresupuestos
                : undefined
            }
          >
            {item.label}
          </button>
        ))}
      </nav>
    </main>
  )
}
