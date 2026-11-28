import { Global, Module } from "@nestjs/common";
import { AppPrismaService } from "./app-prisma.service.js";
import { AuditPrismaService } from "./audit-prisma.service.js";

@Global()
@Module({
  providers: [AppPrismaService, AuditPrismaService],
  exports: [AppPrismaService, AuditPrismaService],
})
export class DatabaseModule {}
