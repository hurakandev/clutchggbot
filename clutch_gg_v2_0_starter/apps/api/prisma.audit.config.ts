import dotenv from "dotenv";
import { defineConfig, env } from "prisma/config";

dotenv.config({ path: "../../.env" });

export default defineConfig({
  schema: "prisma/audit/schema.prisma",
  migrations: {
    path: "prisma/audit/migrations",
  },
  datasource: {
    url: env("AUDIT_DATABASE_URL"),
  },
});
