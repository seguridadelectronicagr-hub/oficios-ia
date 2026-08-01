import type { PresupuestoEstado } from './types'

interface PresupuestoFormGeneralProps {
  titulo: string
  direccion: string
  fechaCreacion: string
  fechaValidez: string
  estado: PresupuestoEstado
  onFieldChange: (field: 'titulo' | 'direccion' | 'fechaCreacion' | 'fechaValidez' | 'estado', value: string) => void
  onFocus: () => void
}

const estados: PresupuestoEstado[] = ['borrador', 'enviado', 'aceptado', 'rechazado', 'vencido']

export function PresupuestoFormGeneral({
  titulo,
  direccion,
  fechaCreacion,
  fechaValidez,
  estado,
  onFieldChange,
  onFocus,
}: PresupuestoFormGeneralProps) {
  return (
    <>
      <label>
        Título del trabajo *
        <input
          type="text"
          value={titulo}
          onChange={(event) => onFieldChange('titulo', event.target.value)}
          onFocus={onFocus}
        />
      </label>

      <label>
        Dirección del trabajo
        <input
          type="text"
          value={direccion}
          onChange={(event) => onFieldChange('direccion', event.target.value)}
          onFocus={onFocus}
        />
      </label>

      <div className="presupuesto-form__grid">
        <label>
          Fecha creación
          <input
            type="date"
            value={fechaCreacion}
            onChange={(event) => onFieldChange('fechaCreacion', event.target.value)}
            onFocus={onFocus}
          />
        </label>
        <label>
          Fecha validez
          <input
            type="date"
            value={fechaValidez}
            onChange={(event) => onFieldChange('fechaValidez', event.target.value)}
            onFocus={onFocus}
          />
        </label>
      </div>

      <label>
        Estado
        <select
          value={estado}
          onChange={(event) => onFieldChange('estado', event.target.value as PresupuestoEstado)}
          onFocus={onFocus}
        >
          {estados.map((estadoOption) => (
            <option key={estadoOption} value={estadoOption}>
              {estadoOption}
            </option>
          ))}
        </select>
      </label>
    </>
  )
}
