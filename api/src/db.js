import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error(
    "Falta DATABASE_URL. Copiá api/.env.example como api/.env y completalo."
  );
  process.exit(1);
}

const esLocal = /localhost|127\.0\.0\.1/.test(connectionString);

// Neon y Supabase requieren SSL; en local no.
export const pool = new Pool({
  connectionString,
  ssl: esLocal ? false : { rejectUnauthorized: false },
});

// Corre varias consultas juntas: si una falla, no se aplica ninguna.
export async function enTransaccion(fn) {
  const client = await pool.connect();
  try {
    await client.query("begin");
    const resultado = await fn(client);
    await client.query("commit");
    return resultado;
  } catch (error) {
    await client.query("rollback").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
