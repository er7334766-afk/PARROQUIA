# Sistema Parroquial

## Estructura

- `frontend/`: aplicación web React y Vite.
- `backend/`: API Node.js y conexión a PostgreSQL.
- `database/`: esquema SQL y herramientas para aplicar/verificarlo.
- `.figma/`: configuración del preview de Figma Make.

## Desarrollo local

Instala el workspace desde la raíz:

```sh
pnpm install
pnpm dev
```

La aplicación web se sirve desde `frontend/`. Para iniciar el backend, configura `backend/.env` usando `backend/.env.example` y ejecuta:

```sh
pnpm backend:dev
```

## Render

- **API:** Root Directory `backend`, Build Command `npm ci`, Start Command `npm start`.
- **Frontend Static Site:** Root Directory `frontend`, Build Command `npm ci --workspaces=false && npm run build`, Publish Directory `dist`.
- Configura `DATABASE_URL` solamente en el servicio backend. Render asigna `PORT` automáticamente.

Consulta `backend/README.md` y `database/README.md` para los detalles de conexión y esquema.
