![Logotipo de Gestión y Control de Mobiliario](logo-mobiliario.svg)

# Riesgos y seguimiento previo a la revisión

**Corte:** 3 de diciembre de 2026.  
Este registro distingue riesgos técnicos observados de pendientes académicos/documentales. La prioridad es cualitativa; no hay una probabilidad cuantitativa aprobada por el equipo.

## Riesgos técnicos y operativos

| ID | Riesgo observado | Efecto posible | Mitigación/documentación | Estado |
|---|---|---|---|---|
| R-01 | El stock se comprueba como cantidad global y no se reserva por fecha. | Dos órdenes para fechas coincidentes podrían exceder el inventario disponible. | Informar esta limitación en la interfaz/guía; antes de operación de renta por calendario, implementar reservas y pruebas de solapamiento. | Abierto |
| R-02 | La verificación del pago es manual y simulada. | Una marca administrativa podría confundirse con un cobro confirmado. | Usar los términos “pago simulado” y “verificación manual”; no capturar datos bancarios ni presentar comprobante de pago real. | Controlado por alcance |
| R-03 | El acceso externo se apoya en ngrok al equipo local. | El servicio se interrumpe al cerrar computadora, backend o túnel; quien tenga el enlace puede abrir la página mientras está activo. | No exponer MySQL; utilizar datos ficticios; cerrar ngrok al terminar; documentar que no es hosting permanente. | Abierto |
| R-04 | Los pedidos almacenan datos de contacto y domicilio del cliente. | Exposición de datos personales durante una demostración o acceso público. | Para demos remotas, utilizar identidades, teléfonos y domicilios ficticios; no exportar credenciales ni `.env`. | Abierto |
| R-05 | No hay evidencia de copias automáticas ni procedimiento de restauración de MySQL. | Pérdida de cuentas, productos e historial si falla el equipo o la base. | Antes de operación continuada, establecer respaldos periódicos y probar restauración. | Abierto |
| R-06 | El archivo `backend/.env` contiene secretos locales. | Compartirlo puede exponer la base y la cuenta administrativa. | El `.env` está excluido del repositorio; compartir solo `.env.example` y rotar secretos si se divulgan. | Controlado; vigilar |
| R-07 | Las cuentas USER aceptan claves de 5 caracteres para facilitar el registro. | Una clave corta es más fácil de adivinar, especialmente mientras la aplicación es accesible por ngrok. | Recomendar claves únicas y evitar reutilizar contraseñas; mantener el bloqueo de intentos y usar el ADMIN solo para tareas administrativas. | Aceptado por solicitud del producto; vigilar |

## Pendientes de revisión/cierre académico

| Pendiente | Evidencia que falta | Estado al corte |
|---|---|---|
| Revisión del incremento por Product Owner | Fecha/asistentes, historias demostradas, decisión y observaciones del PO. | Pendiente; Sprint 2 no se cierra. |
| Aceptación por historia HU-01–HU-14 | Revisión de criterios y evidencia de aceptación; el código por sí solo no basta. | Pendiente. |
| Retrospectiva de Sprint 2 | Acuerdos reales, acciones, responsables y fechas posteriores a la revisión. | Pendiente; no inventar acuerdos. |
| Actualización del burndown con datos reales | Bitácora diaria observada de puntos/avance. | Pendiente; el archivo actual conserva la línea ideal e hitos disponibles, sin interpolación inventada. |
| Sincronización del backlog con Trello | Inspección nueva del tablero y evidencia de movimientos posteriores al corte del 2 de diciembre. | Último corte documentado: 2 de diciembre de 2026; no se afirma sincronización posterior. |

## Orden sugerido de seguimiento

1. Demostrar los recorridos separados de USER y ADMIN usando datos ficticios.
2. Revisar cada HU y anotar aceptación, observaciones o defecto sin cambiar el estado antes de la decisión del Product Owner.
3. Registrar la revisión real en [06_Revision_y_Retrospectiva_Sprint_2.md](06_Revision_y_Retrospectiva_Sprint_2.docx) y reflejar decisiones verificadas en el backlog/Trello.
4. Celebrar y documentar la retrospectiva después de la revisión.
5. Actualizar el burndown solo con datos del equipo que estén respaldados por fecha.

## Fuentes de verificación

La separación de roles y límites se contrastó contra `Prototipo/app.js`, `Prototipo/index.html`, `backend/server.cjs` y `Base_de_datos/schema_mysql.sql`. Las fechas y compromisos de sprint provienen de los artefactos originales preservados en `Originales/`; el estado de Trello se limita al último corte documentado.


