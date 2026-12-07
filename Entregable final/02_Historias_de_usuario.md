![Logotipo de Gestión y Control de Mobiliario](logo-mobiliario.svg)

# Historias de usuario y criterios de aceptación

**Separación de funciones del servicio:** el usuario/cliente consulta el catálogo y envía órdenes de renta; no administra el inventario. El administrador es responsable de cargar/editar productos, revisar todas las órdenes, registrar la verificación manual simulada del pago y aprobar o rechazar la solicitud.

Las estimaciones HU-01 a HU-13 se transcriben del backlog fuente. HU-14 tiene cinco puntos propuestos para Sprint 2. Los criterios consolidados se derivan de `Originales/Sprint_1/02_Historias_de_usuario_y_criterios.docx`, `Originales/Sprint_2/Historia_Usuario_14.docx` y del documento de historias base.

## HU-01 — Registrar mobiliario · 3 puntos

**Como** administrador de inventario, **quiero** registrar artículos con su existencia y precio, **para** mantener actualizado el inventario.

- Capturar nombre, categoría, cantidad, precio y fotografía opcional.
- Rechazar cantidades negativas y precio no positivo.
- Evitar duplicados por nombre/categoría y confirmar el guardado.

## HU-02 — Solicitar renta · 5 puntos

**Como** cliente/usuario, **quiero** elegir mobiliario y cantidades, **para** solicitar los artículos para mi evento.

- Seleccionar productos y cantidades positivas.
- Validar existencias disponibles antes de guardar; informar si no alcanza.
- Guardar la solicitud con folio, usuario, artículos y estado inicial.
- El usuario consulta sus solicitudes; administración revisa todas.

## HU-03 — Calcular cotización con IVA · 3 puntos

**Como** encargado de ventas, **quiero** obtener subtotal, IVA y total, **para** cotizar la renta con claridad.

- Subtotal por línea = precio unitario × cantidad.
- IVA configurado en el flujo académico: 16%.
- Presentar subtotal, IVA y total con dos decimales.

## HU-04 — Generar nota de venta · 5 puntos

**Como** encargado de ventas, **quiero** generar una nota de la solicitud, **para** conservar el resumen de la renta.

- Incluir folio, cliente, productos, forma de pago, subtotal, IVA y total.
- Permitir imprimir/guardar como PDF con las funciones del navegador.
- Mantener un folio único por solicitud.

## HU-05 — Actualizar estado de orden · 3 puntos

**Como** encargado de pedidos, **quiero** actualizar el estado de la renta, **para** seguir su ciclo de vida.

- Restringir cambios a transiciones válidas entre solicitada, aprobada, entregada, pagada, devuelta, rechazada o cancelada.
- Guardar fecha/hora e historial de cada cambio.
- Solo administración puede resolver o cambiar estados.

## HU-06 — Consultar disponibilidad · 3 puntos

**Como** administrador, **quiero** ver existencias, **para** confirmar pedidos sin sobrepasar el inventario.

- Mostrar cantidad actual del artículo.
- Volver a verificar existencias totales durante la creación y entrega de un pedido.
- Descontar al marcar entregada y reponer al marcar devuelta.
- Límite del producto vigente: no reserva unidades por evento/intervalo de fechas ni detecta conflictos entre solicitudes futuras.

## HU-07 — Iniciar sesión · 3 puntos

**Como** usuario de la aplicación, **quiero** autenticarme con ID y contraseña, **para** acceder a las funciones permitidas.

- Rechazar credenciales incorrectas con un mensaje de error.
- Separar el registro de cuenta del inicio de sesión; después de crear una cuenta USER, pedir que ingrese sus credenciales desde el formulario de acceso.
- Exigir un ID único de 3 a 80 caracteres y una contraseña de al menos 5 caracteres para nuevas cuentas USER.
- Aplicar roles USER y ADMIN en el servidor.
- Bloquear la cuenta durante 10 minutos después de 3 contraseñas incorrectas; además, limitar intentos por conexión en el backend.
- Guardar contraseñas mediante hash y usar sesión/token de servidor.

## HU-08 — Editar o eliminar mobiliario · 8 puntos

**Como** administrador de inventario, **quiero** corregir o retirar artículos, **para** mantener el catálogo correcto.

- Editar nombre, categoría, existencia, precio y fotografía.
- Permitir editar los datos del artículo.
- Pedir confirmación antes de eliminar.
- Impedir eliminación con existencia distinta de cero o una renta activa; usar baja lógica para conservar referencias históricas.

## HU-09 — Registrar datos del cliente · 2 puntos

**Como** encargado de ventas, **quiero** registrar los datos de contacto, **para** asociarlos a la solicitud.

- Capturar nombre, teléfono y dirección.
- Exigir campos obligatorios y validar teléfono.
- Vincular los datos capturados a la orden; advertir duplicados pertinentes.

## HU-10 — Consultar historial de pedidos · 3 puntos

**Como** encargado de pedidos, **quiero** consultar pedidos anteriores, **para** dar seguimiento a clientes y solicitudes.

- Buscar por folio, nombre de cliente o teléfono.
- Mostrar fecha, artículos, importes, pago, estado e historial.
- Filtrar por estado y rango de fechas; limitar la vista del usuario a sus propias órdenes.

## HU-11 — Cancelar pedido · 3 puntos

**Como** encargado de pedidos, **quiero** cancelar antes de la entrega, **para** registrar cambios del cliente.

- Permitir cancelar solo una solicitud no entregada y no terminal.
- Registrar motivo e historial del cambio.
- Evitar doble restitución de stock; en esta implementación el inventario se descuenta al entregar.

## HU-12 — Consultar catálogo disponible · 2 puntos

**Como** cliente/usuario, **quiero** buscar mobiliario, **para** conocer los artículos disponibles antes de solicitar.

- Mostrar nombre, categoría, fotografía si existe, precio y cantidad.
- Permitir búsqueda por nombre/categoría.
- Señalar agotados e impedir agregar una cantidad inválida.

## HU-13 — Crear pedido de renta · 5 puntos

**Como** cliente/usuario, **quiero** registrar los artículos y fechas del evento, **para** solicitar la renta.

- Capturar nombre, teléfono, dirección, fecha de evento y devolución solicitada.
- Revisar cantidades/existencias al confirmar y mostrar resumen con desglose.
- Crear orden en estado “Solicitada” con líneas y snapshots de precio.

## HU-14 — Verificar pago, resolver solicitud y asignar duración · 5 puntos propuestos

**Como** administrador, **quiero** anotar la verificación manual del pago, aprobar o rechazar y asignar días de renta, **para** comunicar la fecha prevista de devolución.

- Solo ADMIN puede verificar pago y resolver una solicitud.
- No aprobar sin pago previamente marcado como verificado.
- Aprobar con duración de 1 a 365 días, o rechazar/cancelar con reglas válidas.
- Calcular devolución desde la fecha del evento y guardar historial.
- El registro es **simulado**: no realiza un cargo ni valida transacciones con un proveedor financiero.

## Lectura de aceptación

Estas historias conservan el alcance solicitado, pero no son actas de aceptación. La cobertura observada y los límites funcionales se resumen en [09_Manual_y_concordancia_actual.md](09_Manual_y_concordancia_actual.docx). En particular, no se debe interpretar la comprobación de existencias como una reserva de inventario para fechas futuras ni el estado “pago verificado” como confirmación bancaria.

## Estado de implementación al corte

El resumen de estado por historia está en [04_Backlog_Trello.csv](04_Backlog_Trello.csv). La presencia de la funcionalidad en el código no implica por sí sola que cada criterio tenga aprobación formal o reporte de prueba adjunto.


