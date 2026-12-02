# Plan de programación del Sistema Parroquial

## Objetivo

Organizar el desarrollo por dependencias para que cinco integrantes puedan avanzar en paralelo sin modificar los mismos archivos ni construir módulos sobre datos que todavía no existen.

## Situación actual

El proyecto tiene pantallas para inicio de sesión, feligreses, sacramentos, solicitudes de misas, certificados, reportes, panel y logs. Varias usan datos de demostración o estado local; el inicio de sesión también es simulado. La API en `backend/` ya está desplegada con rutas de salud y PostgreSQL en Render tiene el esquema creado. El archivo [esquema-base-datos.sql](./database/esquema-base-datos.sql) documenta ese esquema.

Antes de conectar las pantallas a datos reales, el equipo debe acordar el contrato común: nombres de campos, identificadores, estados, permisos, respuestas de error y cómo se comunicarán las pantallas con el backend.

## Orden de desarrollo y dependencias

| Orden | Módulo o entrega | Depende de | Al terminar, pueden comenzar o continuar |
|---|---|---|---|
| 0 | **Acuerdos técnicos y contratos**: confirmar esquema, tipos compartidos, formato de errores, permisos y rutas de API. Crear migraciones y datos de prueba. | Ninguna | Todos pueden iniciar su trabajo en paralelo usando los contratos aprobados. |
| 1 | **Base del sistema**: conexión a PostgreSQL, migraciones, configuración por ambiente y servicios/repositorios compartidos. | Orden 0 | Feligreses, solicitudes y autenticación pueden conectarse a la base; los demás pueden trabajar con interfaces acordadas. |
| 2 | **Autenticación y usuarios**: inicio y cierre de sesión reales, roles y protección de rutas. | Órdenes 0 y 1 | Cualquier módulo puede integrar permisos; continuar en paralelo con módulos de negocio. |
| 3 | **Feligreses**: alta, consulta, edición, búsqueda, estado y observaciones. | Órdenes 0 y 1 | Sacramentos y certificados ya pueden enlazar sus registros al feligrés. Reportes puede incluir datos de feligreses. |
| 4 | **Solicitudes / intenciones de misa**: calendario, creación, edición, repetición de novena y estados. | Órdenes 0 y 1 | Reportes puede agregar solicitudes e intenciones; auditoría puede registrar sus cambios. No depende de feligreses si el motivo se guarda como texto. |
| 5 | **Sacramentos**: bautismo, primera comunión, confirmación y matrimonio; participantes y referencias de libro. | Órdenes 0, 1 y 3 | Certificados e historial sacramental pueden consultar registros reales; reportes puede contar sacramentos. |
| 6 | **Certificados**: generación/consulta e impresión a partir de un registro sacramental. | Orden 5 | Reportes puede incluir certificados emitidos; pruebas integrales pueden recorrer el flujo completo. |
| 7 | **Auditoría y logs**: registrar quién creó, editó o eliminó información y cuándo. | Órdenes 1 y 2; integrar progresivamente con 3, 4 y 5 | Reportes puede consultar actividad; se habilita la revisión de permisos y trazabilidad. |
| 8 | **Reportes y panel**: filtros, exportación y métricas calculadas desde datos reales. | Órdenes 3, 4 y 5; certificados si se reportan emisiones | Pruebas de aceptación, correcciones y preparación de entrega. |
| 9 | **Integración y estabilización**: permisos, validaciones, errores, pruebas de flujos y compilación final. | Módulos priorizados terminados | Publicación de la versión acordada. |

### Regla para desbloquear trabajo

- Los contratos y migraciones se acuerdan primero; no es necesario esperar que toda la base esté poblada para diseñar una pantalla con datos de prueba.
- Sacramentos comienza con tipos/API simulada en paralelo, pero se conecta a registros reales después de que **Feligreses** entregue su contrato estable.
- Certificados puede preparar su plantilla en paralelo con **Sacramentos**, pero solo se conecta e imprime datos reales cuando el módulo sacramental esté listo.
- Panel y reportes pueden construir la interfaz con datos simulados en paralelo; sus consultas reales esperan a que estén disponibles los módulos que resumen.
- No crear columnas o estados propios en cada módulo. Si falta un campo en el contrato, se propone y se aprueba antes de implementarlo.

## Reparto sugerido para cinco integrantes

Los nombres son roles temporales; sustitúyanlos por los nombres del equipo. Cada persona debe ser responsable de sus archivos de módulo y abrir cambios pequeños para integrar.

| Integrante | Responsabilidad principal | Archivos / límites recomendados |
|---|---|---|
| **1 — Integración y base** | Contratos compartidos, migraciones PostgreSQL, conexión, autenticación/usuarios y rutas globales. Coordina revisiones e integración. | Esquema/migraciones en `database/`, servicios comunes y `frontend/src/App.tsx` / `frontend/src/components/layout/`. Avisar al equipo antes de cambiar contratos o rutas. |
| **2 — Feligreses** | CRUD, búsqueda, perfil, observaciones e historial de feligreses. | `frontend/src/features/feligreses/` y sus pruebas. No modificar navegación global salvo coordinarlo con Integrante 1. |
| **3 — Sacramentos y certificados** | Registros sacramentales, participantes y certificados basados en esos registros. | `frontend/src/features/sacramentos/` y `frontend/src/features/certificados/`. Coordinar con Integrante 2 el identificador/selección del feligrés. |
| **4 — Solicitudes** | Calendario, intenciones, novenas, estados y persistencia de solicitudes. | `frontend/src/features/solicitudes/` y sus pruebas. |
| **5 — Reportes, panel y auditoría** | Consultas de métricas, filtros/exportación, panel y visualización de logs. | `frontend/src/features/reportes/`, `frontend/src/features/dashboard/` y `frontend/src/features/logs/`. Integrar auditoría con los módulos mediante el contrato común, no editando sus formularios directamente. |

### Ajuste del reparto

El rol 3 agrupa dos módulos relacionados para que no haya una dependencia organizativa entre dos personas: una persona puede avanzar con la plantilla de certificados mientras define el contrato de sacramentos. Si certificados requiere mucho trabajo, el Integrante 5 puede ayudar con su interfaz/reportes, respetando la propiedad de archivos y coordinando una interfaz acordada.

En el orden de ejecución, autenticación puede desarrollarse por Integrante 1 mientras los demás avanzan con sus pantallas y datos de prueba. No bloquear el inicio del trabajo paralelo esperando que autenticación esté completa; bloquear únicamente la integración de permisos reales hasta que esté lista.

## Trabajo paralelo por etapas

1. **Arranque — solo acuerdos compartidos**
   - Integrante 1 propone contratos, migraciones iniciales y estructura de servicios.
   - El resto revisa campos y reglas de su módulo; puede preparar interfaz y pruebas con datos ficticios, sin editar el esquema compartido.
   - Una vez aprobado el contrato, se congela para la primera integración.

2. **Implementación en paralelo**
   - Integrante 2: feligreses.
   - Integrante 3: formularios y lógica de sacramentos; certificados con datos de ejemplo.
   - Integrante 4: solicitudes e intenciones.
   - Integrante 5: interfaz de panel/reportes/logs con datos simulados.
   - Integrante 1: base, autenticación, permisos y soporte de integración.

3. **Conexión de datos**
   - Conectar feligreses e intenciones al backend cuando sus migraciones/servicios estén disponibles.
   - Conectar sacramentos a feligreses; luego conectar certificados al registro sacramental.
   - Conectar panel/reportes a las consultas de feligreses, sacramentos e intenciones.
   - Integrar los eventos de auditoría módulo por módulo.

4. **Cierre**
   - Probar los recorridos completos y los permisos.
   - Resolver conflictos, errores y datos faltantes.
   - Ejecutar compilación y pruebas de la aplicación antes de aceptar la entrega.

## Límites para reducir conflictos

- Cada integrante trabaja en su carpeta de módulo; evitar editar la misma pantalla o componente a la vez.
- `frontend/src/App.tsx`, `frontend/src/components/layout/`, estilos globales, tipos compartidos y migraciones son archivos compartidos: los cambios los coordina el Integrante 1 y se anuncian antes de empezar.
- Si dos módulos necesitan la misma función o tipo, acordar primero una única implementación compartida; no copiarla en cada carpeta.
- Integrar cambios pequeños con frecuencia. Antes de empezar una tarea, actualizar la rama principal y avisar si se tocarán archivos compartidos.
- No cambiar nombres de tablas/campos de `database/esquema-base-datos.sql` sin comunicarlo a quienes ya estén trabajando con ese contrato.
- Datos personales y registros sacramentales son sensibles: limitar accesos por rol y no usar información real en pruebas o capturas.

## Criterios para considerar un módulo listo

- Funciona con datos persistentes, no solo con arreglos locales o estado temporal.
- Valida campos obligatorios y muestra errores entendibles cuando falla la operación.
- Respeta permisos y no expone datos que el rol actual no debe consultar.
- Incluye pruebas de los flujos principales y casos de error.
- No rompe la compilación ni los módulos ya integrados.
- Su contrato/API y archivos afectados están documentados para el siguiente módulo dependiente.
