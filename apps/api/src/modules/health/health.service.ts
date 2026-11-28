import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import { AppPrismaService } from "../../infrastructure/database/app-prisma.service.js";
import { AuditPrismaService } from "../../infrastructure/database/audit-prisma.service.js";
import { RedisService } from "../../infrastructure/redis/redis.service.js";
import { ClamAvService } from "../../infrastructure/storage/clamav.service.js";
import { ObjectStorageService } from "../../infrastructure/storage/object-storage.service.js";

type DependencyStatus = "ok" | "failed";

@Injectable()
export class HealthService {
  constructor(
    private readonly appDatabase: AppPrismaService,
    private readonly auditDatabase: AuditPrismaService,
    private readonly redis: RedisService,
    private readonly objectStorage: ObjectStorageService,
    private readonly clamAv: ClamAvService,
  ) {}

  async readiness(): Promise<{ status: "ok"; checks: Record<string, DependencyStatus> }> {
    const checks: Record<string, DependencyStatus> = {
      mysql: "failed",
      auditLedger: "failed",
      redis: "failed",
      objectStorage: "failed",
      clamAv: "failed",
    };

    const results = await Promise.allSettled([
      this.appDatabase.$queryRaw`SELECT 1`,
      this.auditDatabase.$queryRaw`SELECT 1`,
      this.redis.ping(),
      this.objectStorage.checkBucketAccess(),
      this.clamAv.checkConnection(),
    ]);

    checks.mysql = results[0]?.status === "fulfilled" ? "ok" : "failed";
    checks.auditLedger = results[1]?.status === "fulfilled" ? "ok" : "failed";
    checks.redis = results[2]?.status === "fulfilled" ? "ok" : "failed";
    checks.objectStorage = results[3]?.status === "fulfilled" ? "ok" : "failed";
    checks.clamAv = results[4]?.status === "fulfilled" ? "ok" : "failed";

    if (Object.values(checks).some((value) => value !== "ok")) {
      throw new ServiceUnavailableException({
        code: "DEPENDENCY_UNAVAILABLE",
        message: "One or more required services are unavailable.",
        details: { checks },
      });
    }

    return { status: "ok", checks };
  }
}
