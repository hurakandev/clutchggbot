import { Module } from "@nestjs/common";
import { DatabaseModule } from "./infrastructure/database/database.module.js";
import { QueuesModule } from "./infrastructure/queues/queues.module.js";
import { RedisModule } from "./infrastructure/redis/redis.module.js";
import { StorageModule } from "./infrastructure/storage/storage.module.js";
import { HealthModule } from "./modules/health/health.module.js";

@Module({
  imports: [
    DatabaseModule,
    RedisModule,
    QueuesModule,
    StorageModule,
    HealthModule,
  ],
})
export class AppModule {}
