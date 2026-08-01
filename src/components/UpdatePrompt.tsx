import { useRegisterSW } from 'virtual:pwa-register/react'
import './UpdatePrompt.css'

export function UpdatePrompt() {
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW()

  if (!needRefresh) return null

  return (
    <div className="update-prompt" role="alert">
      <p>Hay una nueva versión disponible.</p>
      <button
        type="button"
        className="button button--primary"
        onClick={() => updateServiceWorker(true)}
      >
        Actualizar ahora
      </button>
    </div>
  )
}
