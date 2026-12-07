![Logotipo de Gestión y Control de Mobiliario](logo-mobiliario.svg)

# Resumen y trazabilidad

## Propósito

Centralizar el inventario de mobiliario, las solicitudes de renta, las cotizaciones con IVA y el ciclo de revisión, entrega y devolución de pedidos, con acceso diferenciado para usuario y administración.

## Equipo documentado

| Persona | Rol registrado |
|---|---|
| Anohar Leonel Ramirez Arredondo | Product Owner |
| Jordi Abel Gomez Gonzalez | Scrum Master / facilitador |
| Erick Joel Dehuma Ramirez | Documentador |
| Yolanda Meredith García Molina | Docente |

Los nombres y roles proceden de los artefactos del proyecto; este documento no certifica asistencia a ceremonias cuya minuta indica que falta confirmar.

## Evolución del producto

| Hito | Resultado registrado |
|---|---|
| Sprint 1, 13–26 de octubre de 2026 | Se comprometieron HU-01, HU-02 y HU-03 (11 puntos) y se cerró el trabajo el 27 de octubre. Las historias se documentan como completadas en el prototipo de esa iteración. |
| Sprint 2, 17 de noviembre–4 de diciembre de 2026 | Planeación posterior incluyó HU-04 a HU-14 (42 puntos propuestos). El CSV fuente mantenía esas historias “Por hacer”. |
| Entregable conectado | La carpeta `Prototipo/` contiene la interfaz que consume `/api`; `backend/` contiene Express y la integración MySQL; `Base_de_datos/` contiene el esquema y, en el paquete de entrega, un SQL separado con 100 productos de muestra. |
| Corte documental, 3 de diciembre de 2026 | El código implementa los flujos principales asociados a HU-01–HU-14, con límites descritos en [09_Manual_y_concordancia_actual.md](09_Manual_y_concordancia_actual.docx). La implementación observada no equivale a aceptación formal por historia ni a una auditoría de seguridad. No se encontró evidencia de las ceremonias de cierre de Sprint 2. |

## Arquitectura y datos

```mermaid
flowchart LR
    N[Usuario en navegador] -->|HTTPS temporal vía ngrok, opcional| T[ngrok]
    T -->|HTTP al puerto 8080| E[Express: backend/server.cjs]
    N -->|127.0.0.1:8080 en uso local| E
    E -->|Sirve| UI[Prototipo/index.html + app.js]
    UI -->|JSON /api| E
    E -->|mysql2, conexión local| DB[(MySQL: gestion_control_mobiliario)]
```

La aplicación requiere que MySQL y el servidor local estén encendidos. ngrok expone el servicio HTTP local, no el puerto MySQL. El URL de ngrok es temporal y depende de que el túnel permanezca abierto.

## Trazabilidad por área

| Área | Historias | Evidencia de implementación localizada |
|---|---|---|
| Inventario y catálogo | HU-01, HU-06, HU-08, HU-12 | API de productos, existencias, alta/edición, baja lógica protegida y catálogo/búsqueda. La disponibilidad se valida por existencias totales; no existe reserva ni calendario por fechas. |
| Cuenta y permisos | HU-07 | Registro/inicio de sesión, sesiones y roles; middleware administrativo en endpoints de escritura. |
| Solicitudes y clientes | HU-02, HU-09, HU-13 | Alta de pedido con cliente, datos de contacto, productos, fechas, cantidades y estado inicial. |
| Cotización y nota | HU-03, HU-04 | Cálculo del subtotal/IVA 16%/total y vista de nota imprimible desde el navegador. |
| Ciclo de pedido | HU-05, HU-10, HU-11, HU-14 | Historial, filtros, cancelación antes de entrega, anotación simulada de pago y resolución administrativa. |

## Qué significa “pago simulado”

El administrador puede anotar que revisó el pago para permitir el flujo de aprobación. El sistema **no cobra**, no se conecta a una pasarela financiera ni debe recibir números de tarjetas. Esta distinción se conserva en la UI y en la guía operativa.

## Entorno operativo conocido

- Base de datos: MySQL local, esquema `gestion_control_mobiliario`.
- Aplicación web y API: `http://127.0.0.1:8080`.
- Túnel compartido conocido: `https://runway-panorama-liable.ngrok-free.dev` (puede expirar/cambiar; consultar la ventana de ngrok para el URL vigente).
- Semilla de inventario del paquete de entrega: `Base_de_datos/catalogo_100_productos_ficticios.sql` agrega artículos de muestra con el prefijo “Muestra - ”. No es necesaria para instalar el esquema ni debe ejecutarse más de una vez si se quieren evitar duplicados.
- Configuración privada: `backend/.env` es local, se excluye del entregable y no se documentan aquí sus valores.


