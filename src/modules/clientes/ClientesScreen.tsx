import { useMemo, useState } from 'react'
import type { Cliente } from './types'
import { ClienteCard } from './ClienteCard'
import { ClienteForm } from './ClienteForm'
import { ClienteDetails } from './ClienteDetails'
import {
  loadClientes,
  createCliente,
  updateCliente,
  deleteCliente,
  findClientes,
} from './storage'
import './styles.css'

const emptyFormValues = {
  nombre: '',
  telefono: '',
  documento: '',
  email: '',
  direccion: '',
  localidad: '',
  notas: '',
}

type ScreenMode = 'list' | 'create' | 'edit' | 'details'

export default function ClientesScreen({ onBack }: { onBack: () => void }) {
  const [clientes, setClientes] = useState<Cliente[]>(() => loadClientes())
  const [search, setSearch] = useState('')
  const [mode, setMode] = useState<ScreenMode>('list')
  const [selected, setSelected] = useState<Cliente | null>(null)
  const [error, setError] = useState<string | undefined>()

  const visibleClientes = useMemo(() => {
    if (!search.trim()) {
      return clientes
    }

    return findClientes(search)
  }, [clientes, search])

  function refreshClientes() {
    setClientes(loadClientes())
  }

  function handleCreate(values: typeof emptyFormValues) {
    try {
      createCliente(values)
      refreshClientes()
      setMode('list')
    } catch {
      setError('No se pudo crear el cliente. Intenta de nuevo.')
    }
  }

  function handleUpdate(values: typeof emptyFormValues) {
    if (!selected) {
      return
    }

    try {
      updateCliente(selected.id, values)
      refreshClientes()
      setMode('list')
      setSelected(null)
    } catch {
      setError('No se pudo actualizar el cliente. Intenta de nuevo.')
    }
  }

  function handleDelete() {
    if (!selected) {
      return
    }

    const confirmed = window.confirm('¿Eliminar este cliente de forma permanente?')
    if (!confirmed) {
      return
    }

    if (deleteCliente(selected.id)) {
      refreshClientes()
      setMode('list')
      setSelected(null)
    }
  }

  function handleSelect(cliente: Cliente) {
    setSelected(cliente)
    setMode('details')
  }

  return (
    <div className="clientes-screen">
      <header className="clientes-screen__header">
        <button type="button" className="button button--link" onClick={onBack}>
          ← Inicio
        </button>
        <div>
          <p className="clientes-screen__eyebrow">Clientes</p>
          <h1 className="clientes-screen__title">Gestión de clientes</h1>
        </div>
      </header>

      {mode === 'list' ? (
        <section className="clientes-screen__panel">
          <div className="clientes-screen__toolbar">
            <input
              type="search"
              className="cliente-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por nombre, teléfono o documento"
              aria-label="Buscar clientes"
            />
            <button
              type="button"
              className="button button--primary button--large"
              onClick={() => {
                setSelected(null)
                setMode('create')
                setError(undefined)
              }}
            >
              Nuevo cliente
            </button>
          </div>

          {visibleClientes.length === 0 ? (
            <div className="empty-state">
              <p>No hay clientes registrados.</p>
              <p>Usa el botón "Nuevo cliente" para agregar tu primer cliente.</p>
            </div>
          ) : (
            <div className="cliente-list">
              {visibleClientes.map((cliente) => (
                <ClienteCard key={cliente.id} cliente={cliente} onSelect={handleSelect} />
              ))}
            </div>
          )}
        </section>
      ) : null}

      {mode === 'create' ? (
        <section className="clientes-screen__panel">
          <div className="clientes-screen__panel-header">
            <h2>Nuevo cliente</h2>
            <p>Completa los datos y guarda para agregar al registro offline.</p>
          </div>
          <ClienteForm
            initialValues={emptyFormValues}
            onSave={handleCreate}
            onCancel={() => setMode('list')}
            error={error}
          />
        </section>
      ) : null}

      {mode === 'edit' && selected ? (
        <section className="clientes-screen__panel">
          <div className="clientes-screen__panel-header">
            <h2>Editar cliente</h2>
            <p>Actualiza la información guardada sin perder los datos existentes.</p>
          </div>
          <ClienteForm
            initialValues={{
              nombre: selected.nombre,
              telefono: selected.telefono ?? '',
              documento: selected.documento ?? '',
              email: selected.email ?? '',
              direccion: selected.direccion ?? '',
              localidad: selected.localidad ?? '',
              notas: selected.notas ?? '',
            }}
            onSave={handleUpdate}
            onCancel={() => setMode('details')}
            error={error}
          />
        </section>
      ) : null}

      {mode === 'details' && selected ? (
        <section className="clientes-screen__panel">
          <ClienteDetails
            cliente={selected}
            onBack={() => setMode('list')}
            onEdit={() => setMode('edit')}
            onDelete={handleDelete}
          />
        </section>
      ) : null}
    </div>
  )
}
