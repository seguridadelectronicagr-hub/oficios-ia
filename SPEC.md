# SPEC

## 1. Objetivo
Aplicación móvil offline para trabajadores de oficios: electricistas, sanitarios, albañiles, pintores y técnicos.
La app funcionará inicialmente sin conexión a internet y sin servidor.

## 2. Enfoque móvil
- Diseño mobile-first.
- Interfaz cómoda para usar con una mano.
- Botones grandes.
- Formularios simples.
- Navegación inferior o lateral adaptada a celular.
- No diseñar para escritorio como prioridad.

## 3. Módulos iniciales
- Inicio
- Clientes
- Presupuestos
- Trabajos
- Cobros
- Configuración

## 4. Reglas de presupuestos
- Registrar cliente, fecha, validez y observaciones.
- Agregar materiales con descripción, cantidad, costo y precio de venta.
- Agregar mano de obra.
- Calcular costos, margen, descuentos y total.
- Internamente siempre conservar costos y márgenes.
- Permitir tres presentaciones del PDF:
  a) solo total general;
  b) materiales y cantidades sin precios unitarios;
  c) materiales con precios completos.
- Permitir opcionalmente mostrar subtotales globales de materiales y mano de obra.

## 5. Persistencia
- Funcionamiento completamente offline.
- Guardado local en el dispositivo.
- No guardar datos directamente desde los componentes.
- Crear servicios o repositorios separados para manejar los datos.
- Usar identificadores únicos y fechas en formato ISO.

## 6. Arquitectura
- React + TypeScript.
- Estructura separada por módulos funcionales.
- Componentes pequeños.
- Tipos centralizados.
- Evitar archivos gigantes y lógica duplicada.

## 7. Evolución futura
- Dejar preparada la arquitectura para convertir la app en PWA o app móvil instalable.
- No implementar sincronización, servidor ni nube todavía.

## 8. Calidad
- Cada cambio debe mantener funcionando `npm run build` y `npm run lint`.
- No modificar módulos ajenos a la tarea.
- No implementar todavía todos los módulos.
