import { useState } from 'react'
import type { FormEvent } from 'react'
import type { ClienteFormValues } from './types'

interface ClienteFormProps {
  initialValues: ClienteFormValues
  onSave: (values: ClienteFormValues) => void
  onCancel: () => void
  error?: string
}

const defaultNames = {
  nombre: 'Nombre completo',
  telefono: 'Teléfono',
  documento: 'Documento',
  email: 'Email',
  direccion: 'Dirección',
  localidad: 'Localidad',
  notas: 'Notas',
}

export function ClienteForm({ initialValues, onSave, onCancel, error }: ClienteFormProps) {
  const [values, setValues] = useState<ClienteFormValues>(initialValues)
  const [touched, setTouched] = useState<Record<keyof ClienteFormValues, boolean>>({
    nombre: false,
    telefono: false,
    documento: false,
    email: false,
    direccion: false,
    localidad: false,
    notas: false,
  })

  const hasNombreError = touched.nombre && !values.nombre.trim()

  function updateField<Key extends keyof ClienteFormValues>(field: Key, value: ClienteFormValues[Key]) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setTouched((current) => ({ ...current, nombre: true }))
    if (!values.nombre.trim()) {
      return
    }

    onSave({
      ...values,
      nombre: values.nombre.trim(),
    })
  }

  return (
    <form className="cliente-form" onSubmit={handleSubmit} noValidate>
      <div className="cliente-form__field">
        <label htmlFor="nombre">Nombre completo *</label>
        <input
          id="nombre"
          type="text"
          value={values.nombre}
          onChange={(event) => updateField('nombre', event.target.value)}
          onBlur={() => setTouched((current) => ({ ...current, nombre: true }))}
          placeholder={defaultNames.nombre}
          aria-invalid={hasNombreError}
          required
        />
        {hasNombreError ? <p className="field-error">El nombre es obligatorio.</p> : null}
      </div>

      <div className="cliente-form__field">
        <label htmlFor="telefono">Teléfono</label>
        <input
          id="telefono"
          type="tel"
          value={values.telefono}
          onChange={(event) => updateField('telefono', event.target.value)}
          placeholder={defaultNames.telefono}
        />
      </div>

      <div className="cliente-form__field">
        <label htmlFor="documento">Documento</label>
        <input
          id="documento"
          type="text"
          value={values.documento}
          onChange={(event) => updateField('documento', event.target.value)}
          placeholder={defaultNames.documento}
        />
      </div>

      <div className="cliente-form__field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={values.email}
          onChange={(event) => updateField('email', event.target.value)}
          placeholder={defaultNames.email}
        />
      </div>

      <div className="cliente-form__field">
        <label htmlFor="direccion">Dirección</label>
        <input
          id="direccion"
          type="text"
          value={values.direccion}
          onChange={(event) => updateField('direccion', event.target.value)}
          placeholder={defaultNames.direccion}
        />
      </div>

      <div className="cliente-form__field">
        <label htmlFor="localidad">Localidad</label>
        <input
          id="localidad"
          type="text"
          value={values.localidad}
          onChange={(event) => updateField('localidad', event.target.value)}
          placeholder={defaultNames.localidad}
        />
      </div>

      <div className="cliente-form__field">
        <label htmlFor="notas">Notas</label>
        <textarea
          id="notas"
          value={values.notas}
          onChange={(event) => updateField('notas', event.target.value)}
          placeholder={defaultNames.notas}
          rows={4}
        />
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      <div className="cliente-form__actions">
        <button type="button" className="button button--secondary" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="button button--primary">
          Guardar
        </button>
      </div>
    </form>
  )
}
