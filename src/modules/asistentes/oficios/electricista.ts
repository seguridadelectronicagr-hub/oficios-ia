import type { OficioTemplate, RespuestasOficio, SugerenciaOficio } from '../types'

function generarSugerencia(respuestas: RespuestasOficio): SugerenciaOficio {
  const materiales: SugerenciaOficio['materiales'] = []
  const manoObra: SugerenciaOficio['manoObra'] = []
  const notas: string[] = []

  if (respuestas['tablero'] === true || respuestas['tablero'] === 'si') {
    materiales.push({ descripcion: 'Tablero seccional', unidad: 'unidad' })
    materiales.push({ descripcion: 'Disyuntor diferencial', unidad: 'unidad' })
  }

  if (respuestas['firmaUte'] === true || respuestas['firmaUte'] === 'si') {
    notas.push('Requiere tramitación de firma UTE.')
  }

  if (respuestas['metros']) {
    materiales.push({ descripcion: 'Cable unipolar 2,5mm²', unidad: 'metro' })
    materiales.push({ descripcion: 'Caño semipesado', unidad: 'metro' })
  }

  if (respuestas['bocas']) {
    materiales.push({ descripcion: 'Caja rectangular', unidad: 'unidad' })
    materiales.push({ descripcion: 'Tomacorriente doble', unidad: 'unidad' })
    manoObra.push({ descripcion: 'Instalación de bocas eléctricas' })
  }

  manoObra.push({ descripcion: 'Mano de obra eléctrica general' })

  return {
    materiales,
    manoObra,
    observaciones: notas.join(' '),
  }
}

export const electricistaTemplate: OficioTemplate = {
  id: 'electricista',
  nombre: 'Electricista',
  icono: '⚡',
  descripcion: 'Instalaciones eléctricas, reformas y habilitaciones.',
  preguntas: [
    {
      id: 'tipoTrabajo',
      label: '¿Es instalación nueva o reforma?',
      tipo: 'opcion',
      opciones: [
        { value: 'nueva', label: 'Instalación nueva' },
        { value: 'reforma', label: 'Reforma' },
      ],
      obligatorio: true,
    },
    {
      id: 'bocas',
      label: 'Cantidad de bocas (tomacorrientes + interruptores)',
      tipo: 'numero',
      placeholder: 'Ej: 12',
      obligatorio: false,
    },
    {
      id: 'tablero',
      label: '¿Incluye tablero nuevo?',
      tipo: 'booleano',
      obligatorio: false,
    },
    {
      id: 'firmaUte',
      label: '¿Requiere firma UTE?',
      tipo: 'booleano',
      obligatorio: false,
    },
    {
      id: 'metros',
      label: 'Metros aproximados de cañería / cable',
      tipo: 'numero',
      placeholder: 'Ej: 40',
      obligatorio: false,
    },
  ],
  generarSugerencia,
}
