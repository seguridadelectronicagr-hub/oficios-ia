import { useEffect, useState } from 'react'
import './App.css'
import HomeScreen from './modules/home/HomeScreen'
import ClientesScreen from './modules/clientes/ClientesScreen'
import PresupuestosScreen from './modules/presupuestos/PresupuestosScreen'
import MaterialesScreen from './modules/materiales/MaterialesScreen'
import ConfigScreen from './modules/config/ConfigScreen'
import EconomiaScreen from './modules/economia/EconomiaScreen'
import MasScreen from './modules/mas/MasScreen'
import TrabajosScreen from './modules/trabajos/TrabajosScreen'
import CobrosScreen from './modules/cobros/CobrosScreen'
import type { CobrosOpenParams } from './modules/cobros/types'
import { UpdatePrompt } from './components/UpdatePrompt'

type AppScreen = 'home' | 'clientes' | 'presupuestos' | 'materiales' | 'configuracion' | 'economia' | 'mas' | 'trabajos' | 'cobros'

function App() {
  const [screen, setScreen] = useState<AppScreen>('home')
  const [cobrosOpenParams, setCobrosOpenParams] = useState<CobrosOpenParams | null>(null)
  const [cobrosReturn, setCobrosReturn] = useState<AppScreen>('mas')
  const [showSafariWarning, setShowSafariWarning] = useState(false)

  useEffect(() => {
    const nav = window.navigator as Navigator & { standalone?: boolean }
    const isStandalone = nav.standalone === true || window.matchMedia('(display-mode: standalone)').matches
    const userAgent = nav.userAgent || ''
    const isSafari = /Safari/i.test(userAgent) && !/CriOS|FxiOS|Chrome|Android/i.test(userAgent)
    setShowSafariWarning(isSafari && !isStandalone)
  }, [])

  function abrirCobros(params: CobrosOpenParams | null, returnTo: AppScreen) {
    setCobrosOpenParams(params)
    setCobrosReturn(returnTo)
    setScreen('cobros')
  }

  function renderScreen() {
    if (screen === 'clientes') {
      return <ClientesScreen onBack={() => setScreen('home')} />
    }

    if (screen === 'presupuestos') {
      return (
        <PresupuestosScreen
          onBack={() => setScreen('home')}
          onRegistrarCobro={(params) => abrirCobros(params, 'presupuestos')}
        />
      )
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
          onOpenCobros={() => abrirCobros(null, 'mas')}
        />
      )
    }

    if (screen === 'trabajos') {
      return (
        <TrabajosScreen
          onBack={() => setScreen('home')}
          onRegistrarCobro={(params) => abrirCobros(params, 'trabajos')}
        />
      )
    }

    if (screen === 'cobros') {
      return (
        <CobrosScreen
          onBack={() => { setCobrosOpenParams(null); setScreen(cobrosReturn) }}
          openParams={cobrosOpenParams ?? undefined}
        />
      )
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

  return (
    <div className="app-shell">
      {showSafariWarning ? (
        <div className="browser-warning" role="status">
          <p>
            Estás usando la versión del navegador. Los datos guardados aquí no aparecen automáticamente en la app instalada.
            Para trabajar, abrí Oficios IA desde el ícono de la pantalla de inicio.
          </p>
          <button type="button" className="button button--secondary" onClick={() => setScreen('configuracion')}>
            Abrir instrucciones de instalación
          </button>
        </div>
      ) : null}
      {renderScreen()}
    </div>
  )
}

export default function AppRoot() {
  return (
    <>
      <App />
      <UpdatePrompt />
    </>
  )
}
