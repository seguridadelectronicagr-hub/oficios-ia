export type PreguntaTipo = 'texto' | 'numero' | 'booleano' | 'opcion'

export interface PreguntaOpcion {
  value: string
  label: string
}

export interface Pregunta {
  id: string
  label: string
  tipo: PreguntaTipo
  opciones?: PreguntaOpcion[]
  obligatorio?: boolean
  placeholder?: string
}

export interface MaterialSugerido {
  descripcion: string
  unidad: string
  costoEstimado?: number
  precioEstimado?: number
}

export interface ManoObraSugerida {
  descripcion: string
  // cantidad e precio se dejarán como opcionales para etapas futuras
  cantidad?: number
  precioUnitario?: number
}

export interface RespuestasOficio {
  [preguntaId: string]: string | number | boolean
}

// Lo que devuelve un oficio dado un set de respuestas
export interface SugerenciaOficio {
  materiales: MaterialSugerido[]
  manoObra: ManoObraSugerida[]
  observaciones: string
}

export interface OficioTemplate {
  id: string
  nombre: string
  icono: string
  descripcion: string
  preguntas: Pregunta[]
  // Genera sugerencias a partir de las respuestas del usuario
  generarSugerencia: (respuestas: RespuestasOficio) => SugerenciaOficio
}
