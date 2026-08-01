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

## 3. Alcance del MVP (congelado)
El MVP incluye únicamente los siguientes módulos:

| Módulo | Estado |
|---|---|
| Clientes | ✅ Terminado |
| Presupuestos | ✅ Terminado |
| Catálogo de materiales | ✅ Terminado |
| Mano de obra manual | ✅ Terminado |
| PDF en tres formatos | ✅ Terminado |
| Compartir por WhatsApp | ✅ Terminado |
| Mi Economía (ingresos, gastos, resumen) | ✅ Terminado |
| Backup y restauración offline | ✅ Terminado |
| Trabajos básicos | 🔲 Pendiente |
| Cobros básicos | 🔲 Pendiente |

Todo lo que no esté en esta lista queda **fuera del MVP**.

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

## 7. Módulo Asistente de Oficio (aislado)
- Ubicado en `src/modules/asistentes/`.
- **No conectado a la interfaz en el MVP.**
- La arquitectura (registry, tipos, plantillas) está preparada para conectarse después.
- Agregar nuevos oficios solo requiere crear un archivo en `oficios/` y registrarlo en `oficios/index.ts`.
- No modificar este módulo hasta que se autorice en un bloque explícito.

## 8. Evolución futura
- Dejar preparada la arquitectura para convertir la app en PWA o app móvil instalable.
- No implementar sincronización, servidor ni nube todavía.

## 9. Migraciones y versionado de datos
- La aplicación almacenará una `schemaVersion` junto con los datos locales (clave `oficios-ia:meta`).
- Todas las operaciones de lectura/escritura deben pasar por `src/services/storageManager.ts`.
- Las migraciones se registrarán en `storageManager` y ejecutarán transformaciones incrementales sin borrar ni sobrescribir datos existentes.
- Antes de cualquier cambio de esquema se añadirá una nueva migración que transforme los datos antiguos a la nueva forma y se documentará en este SPEC.

### Procedimiento de migración
1. Incrementar `SCHEMA_VERSION` en `src/version.ts`.
2. Añadir una función de migración mediante `registerMigration(from, to, migrateFn)` en `storageManager`.
3. `runMigrations()` se ejecutará al inicio de la app si la versión actual del esquema es menor que la esperada.
4. Las migraciones deben ser idempotentes y no deben eliminar ni sobrescribir registros existentes.

## 10. Calidad
- Cada cambio debe mantener funcionando `npm run build` y `npm run lint`.
- No modificar módulos ajenos a la tarea.
- No implementar funcionalidades no solicitadas.
- No hacer commit sin autorización explícita.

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

## 9. Migraciones y versionado de datos
- La aplicación almacenará una `schemaVersion` junto con los datos locales (clave `oficios-ia:meta`).
- Todas las operaciones de lectura/escritura deben pasar por `src/services/storageManager.ts`.
- Las migraciones se registrarán en `storageManager` y ejecutarán transformaciones incrementales sin borrar ni sobrescribir datos existentes.
- Antes de cualquier cambio de esquema se añadirá una nueva migración que transforme los datos antiguos a la nueva forma y se documentará en este SPEC.

### Procedimiento de migración
1. Incrementar `SCHEMA_VERSION` en `src/version.ts`.
2. Añadir una función de migración mediante `registerMigration(from, to, migrateFn)` en `storageManager`.
3. `runMigrations()` se ejecutará al inicio de la app si la versión actual del esquema es menor que la esperada.
4. Las migraciones deben ser idempotentes y no deben eliminar ni sobrescribir registros existentes; deben crear nuevos campos o transformar datos conservando identificadores.


## 8. Calidad
- Cada cambio debe mantener funcionando `npm run build` y `npm run lint`.
- No modificar módulos ajenos a la tarea.
- No implementar todavía todos los módulos.
