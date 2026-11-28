import { PrismaMariaDb } from "@prisma/adapter-mariadb";

export function createMySqlAdapter(connectionString: string): PrismaMariaDb {
  let parsed: URL;
  try {
    parsed = new URL(connectionString);
  } catch {
    throw new Error("Database connection URL is invalid.");
  }

  if (parsed.protocol !== "mysql:") {
    throw new Error("Database URL must use the mysql:// protocol.");
  }

  const database = decodeURIComponent(parsed.pathname.replace(/^\//, ""));
  if (!parsed.hostname || !database || !parsed.username) {
    throw new Error("Database connection URL is missing required fields.");
  }

  return new PrismaMariaDb({
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 3306,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database,
    connectionLimit: 10,
  });
}
