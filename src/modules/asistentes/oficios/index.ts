// Punto de entrada: registra todos los oficios disponibles en el registry
import { registrarOficio } from '../registry'
import { electricistaTemplate } from './electricista'
import { herreroTemplate } from './herrero'

registrarOficio(electricistaTemplate)
registrarOficio(herreroTemplate)
