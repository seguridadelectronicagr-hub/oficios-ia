import type { Cliente } from '../clientes/types'

interface PresupuestoFormClienteProps {
  clientes: Cliente[]
  clienteId: string
  onClienteChange: (clienteId: string) => void
  onFocus: () => void
}

export function PresupuestoFormCliente({
  clientes,
  clienteId,
  onClienteChange,
  onFocus,
}: PresupuestoFormClienteProps) {
  return (
    <label>
      Cliente obligatorio
      <select
        value={clienteId}
        onChange={(event) => onClienteChange(event.target.value)}
        onFocus={onFocus}
      >
        <option value="">Seleccionar cliente</option>
        {clientes.map((cliente) => (
          <option key={cliente.id} value={cliente.id}>
            {cliente.nombre}
          </option>
        ))}
      </select>
    </label>
  )
}
