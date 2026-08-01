export interface Cliente {
  id: string
  nombre: string
  telefono?: string
  documento?: string
  email?: string
  direccion?: string
  localidad?: string
  notas?: string
  createdAt: string
  updatedAt: string
}

export interface ClienteFormValues {
  nombre: string
  telefono: string
  documento: string
  email: string
  direccion: string
  localidad: string
  notas: string
}
