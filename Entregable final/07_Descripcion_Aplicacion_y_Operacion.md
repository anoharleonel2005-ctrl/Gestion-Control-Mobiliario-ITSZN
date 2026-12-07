![Logotipo de Gestión y Control de Mobiliario](logo-mobiliario.svg)

# Descripción de la aplicación y guía de operación

## Partes del entregable

- [Interfaz web](../Gestion y control de mobiliario/Proyecto terminado/Prototipo/index.html) y [lógica de interfaz](../Gestion y control de mobiliario/Proyecto terminado/Prototipo/app.js).
- [Servidor/API](../Gestion y control de mobiliario/Proyecto terminado/backend/server.cjs), documentación de setup en [backend/README.md](../Gestion y control de mobiliario/Proyecto terminado/backend/README.docx).
- [Esquema MySQL](../Gestion y control de mobiliario/Proyecto terminado/Base_de_datos/schema_mysql.sql) y [catálogo de 100 artículos de muestra](../Gestion y control de mobiliario/Proyecto terminado/Base_de_datos/catalogo_100_productos_ficticios.sql).
- Variables locales: plantilla [backend/.env.example](../Gestion y control de mobiliario/Proyecto terminado/backend/.env.example). El `.env` real no se copia a este paquete ni se comparte.

## Requisitos

- Node.js 22+ y npm instalados.
- Servicio local MySQL activo y esquema `gestion_control_mobiliario` aplicado.
- Usuario de base de datos limitado a la aplicación, configurado en `backend/.env`.
- Para abrir desde Internet durante una demostración, ngrok instalado y autenticado localmente.

## Iniciar en Windows usando CMD

1. Inicia el servicio MySQL y confirma que Workbench conecta a `Local instance MySQL80`.
2. Abre **CMD** y navega al backend (ajusta la ruta al nombre de usuario/carpeta local):

   ```bat
   cd /d "C:\Users\arred\OneDrive\Documents\Yolanda Meredith Garcia Molina\Gestion-Control-Mobiliario\Gestion y control de mobiliario\Proyecto terminado\backend"
   ```

3. Configura `.env` desde la plantilla si todavía no existe. Las contraseñas quedan localmente en ese archivo; no las incluyas en reportes, capturas ni chats.
4. Instala dependencias cuando sea la primera ejecución:

   ```bat
   npm install
   ```

5. Arranca el backend:

   ```bat
   npm start
   ```

6. Mantén esa ventana de CMD abierta. La salida esperada incluye `Aplicación local: http://127.0.0.1:8080` y `API y MySQL conectados.`
7. Abre `http://127.0.0.1:8080` en el navegador. El alta de usuario está en “Crear cuenta de usuario”; el acceso administrativo se inicializa por configuración local del servidor.
8. Para compartir temporalmente, abre otra ventana de CMD y ejecuta el túnel, si el dominio reservado sigue vigente:

   ```bat
   ngrok http 8080 --url https://runway-panorama-liable.ngrok-free.dev
   ```

   Usa en esa ventana el URL `Forwarding` que ngrok muestre si el dominio cambia. Mantén ambas ventanas abiertas; cerrar cualquiera detiene el acceso correspondiente. Nunca expongas el puerto 3306.

## Comprobación manual del servicio

Con el backend abierto, visita `http://127.0.0.1:8080/api/health`. La respuesta debe indicar conexión al servidor y base de datos. Después inicia sesión y consulta Inventario/Catálogo. Para revisar el catálogo de muestra en Workbench:

```sql
SELECT COUNT(*) AS productos_de_muestra_activos
FROM gestion_control_mobiliario.product
WHERE name LIKE 'Muestra - %' AND active = TRUE;
```

## Flujos disponibles en la aplicación conectada

- Registro separado del inicio de sesión: el usuario crea su cuenta y luego vuelve a ingresar sus credenciales. IDs de 3–80 caracteres y claves USER de 5 o más; el ADMIN inicial conserva una clave mínima de 12. Hay sesiones con vencimiento y roles USER/ADMIN. Tres claves incorrectas bloquean la cuenta 10 minutos; existe además un límite de solicitudes por conexión.
- Catálogo e inventario; administración de productos, cantidades, precios e imágenes; la eliminación lógica requiere cero existencias y no tener una renta activa.
- Solicitud con nombre, teléfono, dirección, productos y fechas; IVA desglosado.
- Historial de solicitudes, estados, cancelación antes de entrega y nota imprimible.
- Anotación administrativa de pago, aprobación/rechazo y duración de renta.
- El stock se descuenta al entregar y se repone al devolver. La validación considera existencias totales, no una agenda de reservas por fecha.

## Alcance de esta documentación

Este documento describe la arquitectura, los flujos implementados y los pasos para iniciar la aplicación. **No se adjunta una grabación, captura de una sesión en vivo ni informe independiente de ejecución** dentro de este entregable. Por ello no debe presentarse este documento como evidencia de una demostración actual. No se adjunta contraseña, token de ngrok ni archivo `.env`.

El registro de pago es manual y **simulado**. La versión se ejecuta en el equipo local; ngrok ofrece un túnel temporal y no equivale a alojamiento permanente de producción. Para diferencias entre historias planeadas y cobertura observada, consulta [09_Manual_y_concordancia_actual.md](09_Manual_y_concordancia_actual.docx).



