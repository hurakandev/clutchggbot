import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "../../generated/audit/client.js";
import { createMySqlAdapter } from "./mysql-connection.js";

@Injectable()
export class AuditPrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    const connectionString = process.env.AUDIT_DATABASE_URL;
    if (!connectionString) {
      throw new Error("AUDIT_DATABASE_URL is required.");
    }
    super({ adapter: createMySqlAdapter(connectionString) });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
