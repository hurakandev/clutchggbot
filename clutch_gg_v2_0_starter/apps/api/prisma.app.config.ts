import dotenv from "dotenv";
import { defineConfig, env } from "prisma/config";

dotenv.config({ path: "../../.env" });

export default defineConfig({
  schema: "prisma/app/schema.prisma",
  migrations: {
    path: "prisma/app/migrations",
  },
  datasource: {
    url: env("APP_DATABASE_URL"),
  },
});
