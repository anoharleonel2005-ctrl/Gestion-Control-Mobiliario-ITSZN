![Logotipo de Gestión y Control de Mobiliario](logo-mobiliario.svg)

# Manual y concordancia con la aplicación actual

**Corte de inspección del código:** 3 de diciembre de 2026  
**Paquete ejecutable de referencia:** `Proyecto terminado/`  
**Fuente del repositorio:** `backend/`, `Prototipo/` y `Base_de_datos/` en la raíz del repositorio.

Este documento describe lo que se encontró en el código. La presencia de una función no prueba aceptación del Product Owner ni sustituye una prueba formal. Los originales firmados de `Documentacion_Integral/Originales/` se preservan como evidencia histórica; cuando describen el prototipo del Sprint 1, no son guía de uso de la versión MySQL.

## Roles operativos

**Usuario/cliente:** primero crea una cuenta (ID de 3–80 caracteres y contraseña de al menos 5); después vuelve al formulario de inicio de sesión e ingresa sus credenciales. Ya dentro, consulta el catálogo y envía órdenes de renta con artículos, cantidades, datos de contacto y fechas. Puede consultar sus propias órdenes. No carga ni modifica productos y no autoriza órdenes. El registro no inicia sesión automáticamente.

**Administrador:** carga y edita productos en el inventario, revisa todas las órdenes, registra la verificación manual simulada del pago, autoriza o rechaza solicitudes, asigna duración de renta, registra entrega/devolución y gestiona cancelaciones permitidas.

## Qué hace la versión actual

- Sirve la aplicación web y su API con Node.js/Express en el puerto local `8080`.
- Persiste usuarios, sesiones, inventario, clientes, solicitudes, partidas e historial en MySQL (`gestion_control_mobiliario`).
- Registra usuarios con rol USER (contraseña mínima de 5 caracteres) y crea/inicializa el ADMIN desde la configuración privada del backend (contraseña inicial mínima de 12). Tras el registro, el nuevo usuario debe iniciar sesión por separado.
- Permite únicamente al ADMIN agregar, editar y dar de baja mobiliario (la baja requiere cero existencias y ninguna renta activa).
- Permite a los usuarios enviar órdenes de renta con cantidades, datos de cliente, fecha de evento/entrega y devolución solicitada. La API calcula subtotal e IVA del 16% a partir de precios del catálogo.
- Permite buscar solicitudes por folio, nombre o teléfono y filtrarlas por estado y fechas. USER consulta las propias; ADMIN consulta todas.
- Permite imprimir la nota desde el navegador, marcar manualmente pago simulado, aprobar/rechazar/cancelar según estado, cambiar a entregada/pagada/devuelta y conservar historial.
- Descuenta inventario al marcar entregada y lo repone al marcar devuelta, mediante transacciones.

## Matriz de correspondencia de historias

| Historia | Cobertura observada en el sistema actual | Límite / precisión documental |
|---|---|---|
| HU-01 Registrar mobiliario | Alta con nombre, categoría, cantidad, precio y foto opcional; validación de duplicados. | El archivo de imagen viaja como dato y se guarda en `photo_data` de MySQL. |
| HU-02 Solicitar renta | Usuario agrega productos del catálogo y cantidades; API vuelve a comprobar existencia global y crea folio. | El usuario no administra productos; la solicitud no reserva stock en ese momento. |
| HU-03 Cotización con IVA | API calcula subtotal y 16% de IVA. | El precio se cobra como importe unitario por partida; no se multiplica por días de renta. |
| HU-04 Nota de venta | La interfaz arma una nota imprimible/guardable como PDF desde el navegador. | No se genera un archivo PDF en servidor ni es comprobante fiscal. |
| HU-05 Estado de orden | ADMIN maneja transiciones permitidas y se registra historial. | Transiciones disponibles: solicitada→aprobada/rechazada/cancelada; aprobada→entregada/cancelada; entregada→pagada/devuelta; pagada→devuelta. |
| HU-06 Disponibilidad | Muestra existencias y verifica cantidades al pedir y entregar. | No es disponibilidad calendarizada ni bloquea doble solicitud para fechas coincidentes. |
| HU-07 Inicio de sesión | Password con hash, sesión guardada en servidor y rol USER/ADMIN; bloqueo por 3 fallos durante 10 minutos y límite por conexión. | El límite por conexión depende de la IP que detecte Express/ngrok y no es un servicio centralizado de identidad. |
| HU-08 Editar/eliminar mobiliario | Solo el ADMIN edita datos; la baja lógica se bloquea con cantidad distinta de cero o renta activa. | El usuario no puede cargar, editar ni eliminar productos. No se borran físicamente referencias históricas. |
| HU-09 Datos de cliente | Solicitud exige nombre, teléfono y dirección; normaliza teléfono para identificar cliente repetido. | La aplicación no realiza verificación de identidad o de domicilio. |
| HU-10 Historial | ADMIN ve todos los pedidos; USER ve los propios. Incluye búsqueda por folio/nombre/teléfono y filtro por estado/fecha. | No hay exportación de reportes ni panel de auditoría independiente. |
| HU-11 Cancelar pedido | ADMIN puede cancelar solicitud o aprobación antes de entrega, con motivo. | No se cancelan pedidos entregados, pagados, devueltos ni ya cerrados. |
| HU-12 Catálogo | Usuario autenticado consulta, busca y filtra artículos, cantidad, precio y fotografía cuando existe. | Catálogo visible a usuarios con sesión iniciada. |
| HU-13 Crear pedido | Usuario captura datos de cliente, artículos, fecha de evento y devolución solicitada; la orden queda como solicitada. | Solo revisa existencias actuales, no el calendario de otras rentas. |
| HU-14 Verificar/resolver | ADMIN revisa la orden, registra verificación manual simulada y, para aprobar, asigna 1–365 días; también puede rechazar. | No hay pasarela, conciliación bancaria ni cargo. La fecha autorizada se calcula desde la fecha del evento. |

## Pagos: operación y lenguaje

El campo y la interfaz registran una **anotación de pago verificado por administración para continuar el flujo**. No significa que el sistema haya recibido dinero. No se captura número de tarjeta, no se contacta banco ni proveedor de pagos y no se procesa transacción. Los textos de manual, presentación y entrega deben llamarlo “pago simulado” o “verificación manual simulada”.

## Instalación y acceso

1. En Workbench, ejecuta `Base_de_datos/schema_mysql.sql` del paquete para crear el esquema y tablas. Es opcional ejecutar `Base_de_datos/catalogo_100_productos_ficticios.sql` para poblar inventario de muestra; usa nombres prefijados `Muestra - ` y no es necesario repetirlo.
2. Copia `backend/.env.example` a `backend/.env` y define `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `BOOTSTRAP_ADMIN_ID` y `BOOTSTRAP_ADMIN_PASSWORD` localmente. No publiques `.env`.
3. Desde CMD en `backend/`, ejecuta `npm install` (o `npm ci` si se dispone del lockfile) y luego `npm start`.
4. Abre `http://127.0.0.1:8080`. `/api/health` debe responder `{"status":"ok","database":"connected"}`.
5. Para acceso temporal externo, ejecuta ngrok hacia el puerto `8080`, manteniendo backend y túnel abiertos. No expongas MySQL `3306`. El enlace depende de que la computadora y túnel estén activos.

## Fuera del alcance implementado

- Disponibilidad por rangos de fechas, reservas y prevención de solapamientos.
- Procesamiento real de pagos y comprobantes fiscales.
- Hosting permanente, disponibilidad garantizada, copias de seguridad automáticas y operación administrada.
- Aprobación formal por historia o actas de cierre del Sprint 2 cuando no hay minuta firmada que la respalde.

## Fuentes para contrastar

- Interfaz: `Prototipo/index.html` y `Prototipo/app.js`.
- API: `backend/server.cjs`.
- Esquema: `Base_de_datos/schema_mysql.sql`.
- Arranque y variables: `backend/README.md` y `backend/.env.example`.
- Configuración de los sprints y estado observado: [02_Historias_de_usuario.md](02_Historias_de_usuario.docx), [04_Backlog_Trello.csv](04_Backlog_Trello.csv) y [07_Descripcion_Aplicacion_y_Operacion.md](07_Descripcion_Aplicacion_y_Operacion.docx).



