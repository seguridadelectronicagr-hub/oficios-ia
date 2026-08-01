// Importar este módulo inicializa el registro de todos los oficios
import './oficios/index'

export { registrarOficio, getOficio, getOficios, hasOficio } from './registry'
export type {
  OficioTemplate,
  Pregunta,
  PreguntaOpcion,
  PreguntaTipo,
  MaterialSugerido,
  ManoObraSugerida,
  RespuestasOficio,
  SugerenciaOficio,
} from './types'
