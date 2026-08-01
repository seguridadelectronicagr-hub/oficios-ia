import storageManager from '../../services/storageManager'
import { useEffect, useState } from 'react'
import { APP_VERSION, SCHEMA_VERSION } from '../../version'

// BeforeInstallPromptEvent no está en lib.dom.d.ts estándar
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export default function ConfigScreen({ onBack }: { onBack: () => void }) {
  const [message, setMessage] = useState<string | null>(null)
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    function handler(e: Event) {
      e.preventDefault()
      setInstallPrompt(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  async function handleExport() {
    const data = await storageManager.exportBackupAsync()
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `oficios-ia-backup-${new Date().toISOString()}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    setMessage('Backup descargado con éxito.')
  }

  function handleImportFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        if (!window.confirm('¿Importar respaldo? Esto agregará datos sin sobrescribir los existentes.')) return
        const text = String(reader.result)
        storageManager.importBackup(text)
        setMessage('Importación completada (datos fusionados).')
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err)
        setMessage(`Error al importar: ${msg}`)
      }
    }
    reader.readAsText(file)
  }

  return (
    <main className="config-screen">
      <button type="button" className="button button--link" onClick={onBack}>
        ← Volver
      </button>
      <h2>Configuración</h2>
      <dl>
        <dt>Versión de la app</dt>
        <dd>{APP_VERSION}</dd>
        <dt>Versión de esquema</dt>
        <dd>{SCHEMA_VERSION}</dd>
      </dl>

      <section>
        <h3>Respaldo de datos</h3>
        <p>Exportá un respaldo completo de los datos locales o importá uno previamente guardado.</p>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="button" onClick={handleExport}>Exportar respaldo</button>
          <label className="button input-file">
            Importar respaldo
            <input type="file" accept="application/json" onChange={handleImportFile} style={{ display: 'none' }} />
          </label>
        </div>
      </section>

      {message ? <p className="notice">{message}</p> : null}

      <section>
        <h3>Instalar la app</h3>
        {installPrompt ? (
          <div style={{ marginBottom: 12 }}>
            <button
              type="button"
              className="button button--primary"
              onClick={async () => {
                await installPrompt.prompt()
                const { outcome } = await installPrompt.userChoice
                if (outcome === 'accepted') {
                  setInstallPrompt(null)
                  setMessage('¡App instalada correctamente!')
                }
              }}
            >
              Instalar app
            </button>
          </div>
        ) : null}
        <p><strong>iPhone / iPad (Safari):</strong> tocá el botón Compartir → "Agregar a pantalla de inicio".</p>
        <p><strong>Android (Chrome):</strong> tocá el menú ⋮ → "Instalar aplicación" o "Agregar a pantalla de inicio".</p>
        <p style={{ fontSize: '0.85rem', color: '#6b6375' }}>Una vez instalada, la app funciona sin conexión.</p>
      </section>

      <p style={{ fontSize: '0.78rem', color: '#9e97aa', textAlign: 'center', marginTop: 8 }}>Creado por GR</p>
    </main>
  )
}
