import cors from "cors";
import express from "express";
import pg from "pg";

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("Falta la variable de entorno requerida DATABASE_URL.");
}

let databaseUrl;
try {
  databaseUrl = new URL(connectionString);
} catch {
  throw new Error("DATABASE_URL no contiene una URL válida de PostgreSQL.");
}

if (!["postgres:", "postgresql:"].includes(databaseUrl.protocol)) {
  throw new Error("DATABASE_URL debe usar el protocolo postgres:// o postgresql://.");
}

const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT debe ser un número entero entre 1 y 65535.");
}

const allowedOrigins = [
  ...(process.env.FRONTEND_ORIGINS || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  "http://localhost:8443",
];

const pool = new Pool({ connectionString });
pool.on("error", (error) => {
  console.error("Error inesperado en una conexión inactiva de PostgreSQL:", error.message);
});

const app = express();
app.disable("x-powered-by");
app.use(
  cors({
    origin(origin, callback) {
      callback(null, !origin || allowedOrigins.includes(origin));
    },
  }),
);
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_request, response) => {
  response.status(200).json({ status: "ok", service: "parroquia-api" });
});

app.get("/health/db", async (_request, response) => {
  try {
    await pool.query("SELECT 1");
    response.status(200).json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("No se pudo verificar la conexión a PostgreSQL:", error.message);
    response.status(503).json({ status: "error", database: "unavailable" });
  }
});

app.get("/parroquias", async (_request, response) => {
  try {
    const resultado = await pool.query(
      `SELECT id, nombre
       FROM parroquias
       ORDER BY nombre`
    );

    return response.status(200).json({
      parroquias: resultado.rows,
    });
  } catch (error) {
    console.error("Error al consultar parroquias:", error.message);

    return response.status(500).json({
      error: "No se pudieron consultar las parroquias.",
    });
  }
});

app.use((_request, response) => {
  response.status(404).json({ error: "Ruta no encontrada." });
});

const server = app.listen(port, "0.0.0.0", () => {
  console.log(`API parroquial escuchando en el puerto ${port}.`);
});

async function shutdown(signal) {
  console.log(`Señal ${signal} recibida; cerrando conexiones.`);
  server.close(async (error) => {
    if (error) {
      console.error("Error al cerrar el servidor HTTP:", error.message);
      process.exitCode = 1;
    }

    try {
      await pool.end();
    } catch (poolError) {
      console.error("Error al cerrar el pool de PostgreSQL:", poolError.message);
      process.exitCode = 1;
    }
  });
}

process.once("SIGTERM", () => void shutdown("SIGTERM"));
process.once("SIGINT", () => void shutdown("SIGINT"));
