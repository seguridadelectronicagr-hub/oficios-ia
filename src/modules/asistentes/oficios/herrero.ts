import type { OficioTemplate, RespuestasOficio, SugerenciaOficio } from '../types'

function generarSugerencia(respuestas: RespuestasOficio): SugerenciaOficio {
  const materiales: SugerenciaOficio['materiales'] = []
  const manoObra: SugerenciaOficio['manoObra'] = []
  const notas: string[] = []

  materiales.push({ descripcion: 'Hierro cuadrado / perfil', unidad: 'metro' })
  materiales.push({ descripcion: 'Soldadura', unidad: 'kg' })

  if (respuestas['pintura'] === true || respuestas['pintura'] === 'si') {
    materiales.push({ descripcion: 'Pintura anticorrosiva', unidad: 'litro' })
    notas.push('Incluye aplicación de pintura anticorrosiva.')
  }

  if (respuestas['colocacion'] === true || respuestas['colocacion'] === 'si') {
    manoObra.push({ descripcion: 'Colocación e instalación en obra' })
    notas.push('Se incluye colocación.')
  }

  manoObra.push({ descripcion: 'Mano de obra herrería' })

  return {
    materiales,
    manoObra,
    observaciones: notas.join(' '),
  }
}

export const herreroTemplate: OficioTemplate = {
  id: 'herrero',
  nombre: 'Herrero',
  icono: '🔩',
  descripcion: 'Rejas, puertas, estructuras metálicas y soldadura.',
  preguntas: [
    {
      id: 'tipoTrabajo',
      label: '¿Qué tipo de trabajo es?',
      tipo: 'opcion',
      opciones: [
        { value: 'reja', label: 'Reja' },
        { value: 'puerta', label: 'Puerta' },
        { value: 'estructura', label: 'Estructura metálica' },
        { value: 'otro', label: 'Otro' },
      ],
      obligatorio: true,
    },
    {
      id: 'medidas',
      label: 'Medidas aproximadas (ancho x alto)',
      tipo: 'texto',
      placeholder: 'Ej: 1,20 x 2,00 m',
      obligatorio: false,
    },
    {
      id: 'pintura',
      label: '¿Incluye pintura?',
      tipo: 'booleano',
      obligatorio: false,
    },
    {
      id: 'colocacion',
      label: '¿Incluye colocación?',
      tipo: 'booleano',
      obligatorio: false,
    },
  ],
  generarSugerencia,
}
