![Logotipo de Gestión y Control de Mobiliario](logo-mobiliario.svg)

# Planeación, minutas y ceremonias

## Sprint 1

**Periodo planeado:** 13–26 de octubre de 2026 · **Cierre de trabajo informado:** 27 de octubre de 2026.  
**Objetivo:** definir el alcance inicial y demostrar los flujos prioritarios de alta de inventario, solicitud de renta y cotización con IVA.  
**Equipo registrado:** Anohar Leonel Ramirez Arredondo (PO), Jordi Abel Gomez Gonzalez (facilitador) y Erick Joel Dehuma Ramirez (documentador).  
**Capacidad individual:** no documentada; por eso no se inventan asignaciones/capacidad.

| Prioridad | Historia | Puntos | Resultado de cierre registrado |
|---|---|---:|---|
| P0 | HU-01 Registrar mobiliario | 3 | Cumplida en prototipo. |
| P0 | HU-02 Solicitar renta | 5 | Cumplida en prototipo. |
| P0 | HU-03 Cotización con IVA | 3 | Cumplida en prototipo. |
|  | **Total comprometido** | **11** | **11 puntos registrados como completados en el prototipo.** |

### Minuta de planeación — Sprint 1

- **Fecha que aparece en el plan:** 13 de octubre de 2026 (propuesta).
- **Modalidad/lugar, capacidad y asignación técnica:** no constan en la información fuente.
- **Acuerdo propuesto:** priorizar HU-01/02/03, diseñar un prototipo navegable, aclarar stack/arquitectura y revisar con Product Owner.
- **Evidencia original:** `Originales/Sprint_1/04_Minuta_Planeacion_Sprint_1.docx` y `Originales/Sprint_1/01_Planeacion_Sprint_1.docx`.

### Minuta de revisión — Sprint 1

- El trabajo comprometido para HU-01/02/03 se registra terminado el 27 de octubre.
- La minuta describe alta/edición local, creación de solicitud y cotización desglosada.
- El prototipo de esa iteración usaba datos del navegador: la minuta diferencia esos resultados de una autenticación, persistencia, backend o cobro real.
- La fecha efectiva de la ceremonia de revisión no aparece documentada; no se infiere.
- **Evidencia original:** `Originales/Sprint_1/05_Minuta_Revision_Sprint_1.docx` (incluye material gráfico de la revisión).

### Minuta de retrospectiva — Sprint 1

- **Aprendizajes registrados:** acordar roles/estados y criterios antes de construir; separar el compromiso del sprint de ampliaciones; decidir persistencia/reservas y pruebas de regresión al pasar a backend.
- **Acciones de continuidad propuestas:** priorizar HU-14, elegir stack/persistencia, definir seguridad por rol, resolver disponibilidad por fechas y mantener trazabilidad en tablero/minutas.
- La minuta original indica que la fecha efectiva de la ceremonia no está disponible.
- **Evidencia original:** `Originales/Sprint_1/06_Minuta_Retrospectiva_Sprint_1.docx`.

## Sprint 2

**Periodo planeado:** 17 de noviembre–4 de diciembre de 2026 · **Corte documental:** 3 de diciembre.  
**Objetivo documentado:** avanzar de prototipo local a app con persistencia, backend y controles de acceso; completar HU-04 a HU-14.  
**Estimación del alcance:** HU-04 a HU-13 = 37 puntos del documento de historias; HU-14 = 5 puntos propuestos; total = 42.  
**Capacidad:** la minuta pide validar la capacidad del equipo para 42 puntos; no se encontró un valor aprobado.

| Semana | Plan de trabajo de la minuta |
|---|---|
| 17–20 nov | Refinar login, inventario y clientes; arquitectura, persistencia y entorno; definir regresión. |
| 23–27 nov | Catálogo, disponibilidad, creación de pedido; continuar nota y estados; pruebas de integración iniciales. |
| 30 nov–4 dic | Historial, cancelación, pago/resolución; estabilización, aceptación, demo y retrospectiva previstas al cierre. |

### Minuta de planeación — Sprint 2

- La minuta actualizada fecha la reunión como **17 de noviembre de 2026**, pero especifica “asistencia y realización por confirmar” y duración “por confirmar”.
- El documento plantea HU-01/02/03 como completadas en Sprint 1 y HU-04–14 como alcance propuesto.
- Incluye Definition of Done: verificar criterios, revisión de código, ejecutar pruebas pertinentes, resolver/registrar defectos, demostrar incremento y actualizar documentación.
- **Evidencia original:** `Originales/Sprint_2/Minuta_Planeacion_Sprint_2_actualizada_firmada.docx`.

### Revisión y retrospectiva — Sprint 2

El sprint sigue dentro de su periodo planeado al corte del 3 de diciembre. La revisión del incremento todavía está pendiente y, por tanto, Sprint 2 no se marca como aceptado ni cerrado. La retrospectiva también queda pendiente para después de esa revisión. Los formatos y campos por completar están en [06_Revision_y_Retrospectiva_Sprint_2.md](06_Revision_y_Retrospectiva_Sprint_2.docx).

## Definition of Done consolidada

- Criterios de aceptación revisados por la persona responsable del producto.
- Cambios integrados y permisos comprobados en servidor.
- Pruebas pertinentes registradas con resultado y evidencia.
- Sin secretos, datos personales reales o números de tarjetas en el repositorio.
- Incremento demostrable; minutas/backlog actualizados.
- Pago descrito como simulación mientras no exista una pasarela autorizada.


