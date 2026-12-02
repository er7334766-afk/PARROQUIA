# Sistema Parroquial

## Desarrollo

El proyecto está organizado como un workspace de pnpm. El comando `pnpm dev` desde la raíz inicia el frontend; el servidor Vite del preview de Figma Make usa el puerto configurado por el entorno (8443 por defecto).

## Estructura del proyecto

- `frontend/src/main.tsx` - Entrada React; importa `frontend/src/index.css` y monta `frontend/src/App.tsx`.
- `frontend/` - Aplicación web React, recursos públicos, configuración de Vite y dependencias del frontend.
- `backend/` - API Node.js/Express y acceso a PostgreSQL. `DATABASE_URL` es un secreto del backend; nunca debe exponerse al frontend.
- `database/` - Esquema SQL y scripts para aplicar/verificarlo.
- `.figma/` - Configuración y tareas del preview de Figma Make.
- `package.json` y `pnpm-workspace.yaml` - Comandos y configuración del workspace.

## Dependencias y estilos

- Frontend: React 19, Vite 8, TypeScript, Tailwind CSS v4 y oxfmt. Las dependencias se declaran en `frontend/package.json`.
- Backend: Node.js 22 o superior, Express y `pg`. Las dependencias se declaran en `backend/package.json`.
- Tailwind CSS v4 se importa en `frontend/src/index.css`. Mantén las reglas globales dentro de `@layer base` para que las utilidades de Tailwind puedan sobrescribirlas.
- La configuración de Vite y el alias `@` están en `frontend/vite.config.ts`; las rutas de TypeScript están en `frontend/tsconfig.json`.

El esquema de la base se encuentra en `database/esquema-base-datos.sql`. La base PostgreSQL es un servicio externo de Render; no se crea ni se almacena dentro del repositorio.
