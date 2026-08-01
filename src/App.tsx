import { useState } from 'react'
import './App.css'
import HomeScreen from './modules/home/HomeScreen'
import ClientesScreen from './modules/clientes/ClientesScreen'
import PresupuestosScreen from './modules/presupuestos/PresupuestosScreen'
import MaterialesScreen from './modules/materiales/MaterialesScreen'
import ConfigScreen from './modules/config/ConfigScreen'
import EconomiaScreen from './modules/economia/EconomiaScreen'
import MasScreen from './modules/mas/MasScreen'

function TrabajosScreen({ onBack }: { onBack: () => void }) {
  return (
    <main className="home-screen">
      <button type="button" className="button button--link" onClick={onBack}>
        ← Volver
      </button>
      <section className="home-screen__header">
        <p className="home-screen__eyebrow">Trabajos</p>
        <h1 className="home-screen__title">Trabajos — Próximamente</h1>
        <p className="home-screen__subtitle">
          Este módulo todavía no está disponible, pero ya puedes volver al inicio.
        </p>
      </section>
    </main>
  )
}

function App() {
  const [screen, setScreen] = useState<'home' | 'clientes' | 'presupuestos' | 'materiales' | 'configuracion' | 'economia' | 'mas' | 'trabajos'>('home')

  if (screen === 'clientes') {
    return <ClientesScreen onBack={() => setScreen('home')} />
  }

  if (screen === 'presupuestos') {
    return <PresupuestosScreen onBack={() => setScreen('home')} />
  }

  if (screen === 'materiales') {
    return <MaterialesScreen onBack={() => setScreen('mas')} />
  }

  if (screen === 'economia') {
    return <EconomiaScreen onBack={() => setScreen('home')} />
  }

  if (screen === 'configuracion') {
    return <ConfigScreen onBack={() => setScreen('mas')} />
  }

  if (screen === 'mas') {
    return (
      <MasScreen
        onBack={() => setScreen('home')}
        onOpenMateriales={() => setScreen('materiales')}
        onOpenEconomia={() => setScreen('economia')}
        onOpenConfig={() => setScreen('configuracion')}
      />
    )
  }

  if (screen === 'trabajos') {
    return <TrabajosScreen onBack={() => setScreen('home')} />
  }

  return (
    <HomeScreen
      onOpenClientes={() => setScreen('clientes')}
      onOpenPresupuestos={() => setScreen('presupuestos')}
      onOpenTrabajos={() => setScreen('trabajos')}
      onOpenMore={() => setScreen('mas')}
    />
  )
}

export default App
