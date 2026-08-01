# Copilot Instructions — Oficios IA

## Reglas de trabajo

- **Mobile-first siempre.** Cualquier componente nuevo debe funcionar en pantalla angosta antes que en escritorio.
- **Una sola tarea por sesión.** No iniciar otra tarea sin confirmación explícita del usuario.
- **No modificar módulos ajenos.** Solo tocar los archivos directamente relacionados con la tarea en curso.
- **No agregar funcionalidades no solicitadas.** Si algo no está en el pedido, no se hace.
- **Evitar refactorizaciones innecesarias.** No mover, renombrar ni reorganizar código que funciona a menos que sea necesario para la tarea.
- **Usar los servicios existentes.** Todo acceso a datos debe pasar por `storageManager`. No crear nuevos mecanismos de persistencia.
- **Ejecutar build y lint antes de finalizar.** Toda tarea debe terminar con `node scripts/run-build.js` y `node scripts/run-lint.js` y reportar BUILD_OK / LINT_OK.
- **No hacer commit sin autorización explícita.** Esperar la instrucción del usuario antes de commitear.
- **Responder con resúmenes breves.** Máximo 5–8 líneas de conclusión. No repetir lo que el código ya muestra.

## Alcance del MVP (congelado)

Ver `SPEC.md` sección 3. No implementar nada que no esté en esa lista.

## Módulos aislados

- `src/modules/asistentes/` está listo pero **no conectado a la UI**. No modificarlo ni conectarlo hasta que se autorice en un bloque explícito.

## Convenciones de código

- TypeScript estricto; sin `any` explícito salvo migración/test donde sea inevitable.
- Componentes funcionales con props tipadas en interfaces locales.
- Estilos en archivos `.css` por módulo, sin CSS-in-JS.
- Nombres en español para dominio de negocio, inglés para infraestructura técnica.
