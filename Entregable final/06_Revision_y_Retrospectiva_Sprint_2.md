![Logotipo de Gestión y Control de Mobiliario](logo-mobiliario.svg)

# Revisión y retrospectiva de Sprint 2 — borrador de cierre

> **Estado:** actualizado al 3 de diciembre de 2026. Sprint 2 está planeado hasta el 4 de diciembre. La revisión del incremento todavía está pendiente; no se registra Sprint 2 como cerrado. La retrospectiva se realizará/documentará después de la revisión. No se presentan reuniones como celebradas ni aprobaciones como firmadas sin evidencia.

## A. Minuta de revisión — completar en la ceremonia real

**Proyecto:** Gestión y Control de Mobiliario  
**Fecha y hora:** por registrar después de la reunión  
**Modalidad/lugar:** por registrar  
**Asistentes:** por confirmar con el equipo  
**Facilitador:** Jordi Abel Gomez Gonzalez (rol registrado; asistencia por confirmar)  
**Product Owner:** Anohar Leonel Ramirez Arredondo (rol registrado; asistencia por confirmar)  
**Documentador:** Erick Joel Dehuma Ramirez (rol registrado; asistencia por confirmar)

### Objetivo

Revisar el incremento del Sprint 2 frente a HU-04–HU-14, observar la aplicación conectada y recoger aceptación/observaciones del Product Owner.

### Incremento disponible para demostrar

- Interfaz de inventario, catálogo, acceso, solicitudes e historial en `Prototipo/`.
- API Express en `backend/`, con sesión/roles y operaciones persistidas en MySQL.
- Estados de pedido, stock al entregar/devolver, filtros y nota imprimible.
- Pago registrado manualmente como simulación: no hay cobro ni integración financiera.
- Catálogo de muestra disponible en el paquete de entrega en `Base_de_datos/catalogo_100_productos_ficticios.sql`.
- La disponibilidad se calcula con existencias globales; la aplicación no separa stock por fecha del evento.

### Registro que debe completarse durante la reunión

| Historia / flujo | Demostrado | Aceptado | Observación o defecto | Responsable / fecha |
|---|---|---|---|---|
| HU-04 Nota e impresión/PDF | ☐ | ☐ |  |  |
| HU-05 Estados e historial | ☐ | ☐ |  |  |
| HU-06 Disponibilidad y stock | ☐ | ☐ |  |  |
| HU-07 Acceso y permisos | ☐ | ☐ |  |  |
| HU-08 Edición/baja de artículos | ☐ | ☐ |  |  |
| HU-09 Datos del cliente | ☐ | ☐ |  |  |
| HU-10 Historial y filtros | ☐ | ☐ |  |  |
| HU-11 Cancelación | ☐ | ☐ |  |  |
| HU-12 Catálogo | ☐ | ☐ |  |  |
| HU-13 Pedido con fechas | ☐ | ☐ |  |  |
| HU-14 Verificación simulada y resolución | ☐ | ☐ |  |  |

**Decisión del Product Owner:** por registrar.  
**Historias aceptadas:** por registrar.  
**Historias que pasan al backlog:** por registrar.  
**Firmas/confirmación de participantes:** por obtener.

## B. Minuta de retrospectiva — completar después de la revisión

**Fecha y hora:** por registrar · **Asistentes:** por confirmar · **Modalidad:** por registrar.

### Preguntas del equipo

1. ¿Qué ayudó a convertir el prototipo local en una aplicación con backend y MySQL?
2. ¿Qué problemas aparecieron al aclarar estados, fechas de renta, disponibilidad y roles?
3. ¿Qué criterios se aceptaron con evidencia y cuáles requieren pruebas de regresión?
4. ¿Qué conviene cambiar en planeación, actualización del tablero y revisión diaria?

### Registro de acuerdos

| Mantener | Cambiar | Probar en siguiente iteración | Acción concreta |
|---|---|---|---|
| Por completar por el equipo | Por completar por el equipo | Por completar por el equipo | Responsable: ____ · Fecha: ____ |

### Riesgos/pendientes identificados documentalmente al corte

- Confirmar capacidad, asistencia y realización efectiva de la planeación del Sprint 2; la propia minuta los deja por confirmar.
- Ejecutar y registrar la aceptación formal/regresión de HU-01–HU-14.
- Mantener una bitácora diaria real de puntos para que el siguiente burndown tenga serie observada.
- Si el sistema se usará públicamente, sustituir el túnel de desarrollo y el pago simulado por una arquitectura y procesos aprobados para operación.

**No completar estos campos con fechas, asistentes, acuerdos o firmas supuestos.**


