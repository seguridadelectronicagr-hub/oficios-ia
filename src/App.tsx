import { useState } from 'react'
import './App.css'
import HomeScreen from './modules/home/HomeScreen'
import ClientesScreen from './modules/clientes/ClientesScreen'
import PresupuestosScreen from './modules/presupuestos/PresupuestosScreen'

function App() {
  const [screen, setScreen] = useState<'home' | 'clientes' | 'presupuestos'>('home')

  if (screen === 'clientes') {
    return <ClientesScreen onBack={() => setScreen('home')} />
  }

  if (screen === 'presupuestos') {
    return <PresupuestosScreen onBack={() => setScreen('home')} />
  }

  return <HomeScreen onOpenClientes={() => setScreen('clientes')} onOpenPresupuestos={() => setScreen('presupuestos')} />
}

export default App
