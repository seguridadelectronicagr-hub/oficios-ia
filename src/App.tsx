import { useState } from 'react'
import './App.css'
import HomeScreen from './modules/home/HomeScreen'
import ClientesScreen from './modules/clientes/ClientesScreen'
import PresupuestosScreen from './modules/presupuestos/PresupuestosScreen'
import MaterialesScreen from './modules/materiales/MaterialesScreen'
import ConfigScreen from './modules/config/ConfigScreen'
import EconomiaScreen from './modules/economia/EconomiaScreen'
import MasScreen from './modules/mas/MasScreen'
import TrabajosScreen from './modules/trabajos/TrabajosScreen'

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
