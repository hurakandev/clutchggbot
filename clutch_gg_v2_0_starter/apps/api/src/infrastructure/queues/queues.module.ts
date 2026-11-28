import { Global, Module } from "@nestjs/common";
import { OutboxQueueService } from "./outbox-queue.service.js";

@Global()
@Module({
  providers: [OutboxQueueService],
  exports: [OutboxQueueService],
})
export class QueuesModule {}
