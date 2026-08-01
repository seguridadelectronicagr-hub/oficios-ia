import type { Cliente } from './types'

interface ClienteCardProps {
  cliente: Cliente
  onSelect: (cliente: Cliente) => void
}

export function ClienteCard({ cliente, onSelect }: ClienteCardProps) {
  return (
    <button type="button" className="cliente-card" onClick={() => onSelect(cliente)}>
      <div>
        <p className="cliente-card__name">{cliente.nombre}</p>
        <p className="cliente-card__meta">{cliente.telefono || 'Sin teléfono'}</p>
      </div>
      <span className="cliente-card__chevron">›</span>
    </button>
  )
}
