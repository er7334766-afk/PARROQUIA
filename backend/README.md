# Backend de la API parroquial

## Desarrollo local

1. Instala Node.js 22 o superior.
2. Copia `.env.example` como `.env`.
3. En `DATABASE_URL`, pega la **External Database URL** de PostgreSQL en Render. No la compartas ni la subas a Git.
4. Instala dependencias y ejecuta:

   ```sh
   npm ci
   npm run dev
   ```

La API escucha en `http://localhost:3000`. Verifica el servidor en `/health` y la conexión PostgreSQL en `/health/db`.

## Configuración en Render

Configura un servicio **Web Service** desde este repositorio:

- **Root Directory:** `backend`
- **Build Command:** `npm ci`
- **Start Command:** `npm start`
- **Health Check Path:** `/health`

En **Environment**, configura:

- `DATABASE_URL`: usa la **Internal Database URL** de la base PostgreSQL de Render. Mantén esta variable únicamente en el servicio backend.
- `FRONTEND_ORIGINS`: origen completo del sitio frontend publicado, por ejemplo `https://tu-sitio.onrender.com`. Para más de un origen, sepáralos con comas.
- `PORT`: Render lo asigna automáticamente; no es necesario definirlo manualmente. Localmente el valor predeterminado es `3000`.

Render proporciona `NODE_ENV=production` para el servicio. No es necesario configurarlo manualmente.

## Rutas disponibles

- `GET /health`: confirma que el proceso HTTP está activo.
- `GET /health/db`: ejecuta `SELECT 1` para comprobar la conexión PostgreSQL; devuelve HTTP 503 si la base no está disponible.

Este servicio todavía no contiene rutas CRUD ni aplica migraciones automáticamente al arrancar. El esquema está documentado en [../database/esquema-base-datos.sql](../database/esquema-base-datos.sql); para preparar otra base, usa los scripts de `../database/scripts/`.
