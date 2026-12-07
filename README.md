![Logotipo de Gestión y Control de Mobiliario](Prototipo/logo-mobiliario.svg)

# Gestión y Control de Mobiliario

Aplicación web para solicitar renta de mobiliario y administrar inventario y órdenes. Proyecto final de Desarrollo Ágil de Software, desarrollado por el equipo con Scrum.

## Qué incluye

- Registro e inicio de sesión para usuarios y acceso administrativo por roles.
- Catálogo de productos y solicitudes de renta con fechas.
- Administración de mobiliario, seguimiento de órdenes, notas imprimibles e historial.
- API REST propia con Node.js y Express.
- Persistencia en MySQL 8 mediante `mysql2`.
- Documentación y presentación académica en `Entregable final/`.

El cliente solicita la renta desde el sitio. El administrador carga productos, revisa pedidos y registra la verificación del pago. **El pago es manual y simulado:** no hay cobro ni integración con una pasarela financiera. La disponibilidad se calcula con las existencias actuales; no se reserva inventario para fechas que se traslapen.

## Estructura

```text
backend/          API REST y configuración de ejecución
Prototipo/        interfaz web, estilos, cliente API y logotipo
Base_de_datos/    esquema inicial de MySQL
Entregable final/ historias, minutas, seguimiento, burndown y presentación
```

## Requisitos

- Node.js 22 o posterior y npm.
- MySQL Server 8.0 o posterior, activo localmente.
- MySQL Workbench es opcional; también puedes ejecutar el esquema con el cliente `mysql`.

## Ejecución local en Windows CMD

1. Abre MySQL Workbench y ejecuta `Base_de_datos/schema_mysql.sql` en la conexión local. Esto crea la base `gestion_control_mobiliario` y las tablas; no agrega productos automáticamente.
2. Abre CMD en la carpeta raíz del repositorio y ejecuta:

   ```cmd
   cd backend
   copy .env.example .env
   notepad .env
   ```

3. En `backend/.env`, configura `DB_USER` y `DB_PASSWORD` con las credenciales locales de MySQL. Cambia `BOOTSTRAP_ADMIN_PASSWORD` por una clave propia de al menos 12 caracteres. Guarda el archivo y cierra el Bloc de notas.
4. En la misma ventana de CMD, instala dependencias e inicia el backend:

   ```cmd
   npm ci
   npm start
   ```

5. Abre `http://127.0.0.1:8080`. El backend sirve la interfaz y la API.

La cuenta ADMIN inicial se crea al arrancar si no existe. Los productos se agregan desde el sistema con esa cuenta. No publiques credenciales en Trello, capturas, archivos compartidos ni commits.

## Compartir una demostración

Puedes crear temporalmente un túnel HTTPS con ngrok hacia el puerto 8080. El servidor y MySQL permanecen en tu equipo; si se cierra el túnel o el backend, el sitio deja de estar disponible. No expongas el puerto MySQL 3306. Para uso habitual o producción se necesita un servidor administrado, dominio y configuración de seguridad/operación apropiada.

## Configuración y seguridad

- `backend/.env.example` contiene únicamente valores de ejemplo.
- `backend/.env` está ignorado por Git. Nunca subas ese archivo ni claves reales.
- Las contraseñas se guardan como hash; la cuenta inicial de administración requiere una clave de 12 caracteres o más.
- El registro de usuarios normales permite claves de al menos 5 caracteres según la regla del sistema; usa una clave única y más larga en cualquier sitio accesible por internet.

## Documentación

Consulta `Entregable final/00_Indice_y_criterios.md` para navegar los documentos, historias, minutas, backlog, gráficas y presentación. Los documentos fuente históricos que pueden contener firmas se conservan localmente fuera del repositorio público.
