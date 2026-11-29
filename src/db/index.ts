import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

/**
 * The Neon client throws while it is constructed if DATABASE_URL is missing.
 * Build that client on first query so `next build` can finish when CI has no
 * database secret and pages that catch query errors can render an empty state.
 */
function createDb() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "No database connection string was provided to `neon()`. Perhaps an environment variable has not been set?",
    );
  }
  return drizzle(neon(connectionString), { schema });
}

type Database = ReturnType<typeof createDb>;

let database: Database | undefined;

function getDb() {
  if (!database) database = createDb();
  return database;
}

export const db: Database = new Proxy({} as Database, {
  get(_target, property, receiver) {
    const instance = getDb();
    const value = Reflect.get(instance, property, receiver);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});
