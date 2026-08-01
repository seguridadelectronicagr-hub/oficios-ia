import type { Cliente } from './types'
import { ClienteDocumentosPanel } from './documentos/ClienteDocumentosPanel'

interface ClienteDetailsProps {
  cliente: Cliente
  onEdit: () => void
  onDelete: () => void
  onBack: () => void
}

export function ClienteDetails({ cliente, onEdit, onDelete, onBack }: ClienteDetailsProps) {
  return (
    <section className="cliente-details">
      <button type="button" className="button button--link" onClick={onBack}>
        ← Volver
      </button>

      <div className="cliente-details__card">
        <div className="cliente-details__header">
          <p className="cliente-details__label">Ficha cliente</p>
          <h2>{cliente.nombre}</h2>
        </div>

        <dl className="cliente-details__info">
          <div>
            <dt>Teléfono</dt>
            <dd>{cliente.telefono || 'No informado'}</dd>
          </div>
          <div>
            <dt>Documento</dt>
            <dd>{cliente.documento || 'No informado'}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{cliente.email || 'No informado'}</dd>
          </div>
          <div>
            <dt>Dirección</dt>
            <dd>{cliente.direccion || 'No informado'}</dd>
          </div>
          <div>
            <dt>Localidad</dt>
            <dd>{cliente.localidad || 'No informado'}</dd>
          </div>
          <div>
            <dt>Notas</dt>
            <dd>{cliente.notas || 'Sin notas'}</dd>
          </div>
        </dl>

        <div className="cliente-details__meta">
          <span>Creado: {new Date(cliente.createdAt).toLocaleDateString()}</span>
          <span>Actualizado: {new Date(cliente.updatedAt).toLocaleDateString()}</span>
        </div>

        <div className="cliente-details__actions">
          <button type="button" className="button button--secondary" onClick={onEdit}>
            Editar
          </button>
          <button type="button" className="button button--danger" onClick={onDelete}>
            Eliminar
          </button>
        </div>
      </div>

      <ClienteDocumentosPanel clienteId={cliente.id} />
    </section>
  )
}
