import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { Queue } from "bullmq";
import { RedisService } from "../redis/redis.service.js";

export interface OutboxQueuePayload {
  outboxEventId: string;
}

@Injectable()
export class OutboxQueueService implements OnModuleInit, OnModuleDestroy {
  private queue!: Queue<OutboxQueuePayload>;

  constructor(private readonly redis: RedisService) {}

  onModuleInit(): void {
    this.queue = new Queue<OutboxQueuePayload>("outbox-events", {
      connection: this.redis.client,
      defaultJobOptions: {
        attempts: 5,
        backoff: { type: "exponential", delay: 1_000 },
        removeOnComplete: { age: 86_400, count: 10_000 },
        removeOnFail: false,
      },
    });
  }

  async enqueue(outboxEventId: string): Promise<void> {
    await this.queue.add(
      "publish-outbox-event",
      { outboxEventId },
      { jobId: `outbox-${outboxEventId}` },
    );
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue?.close();
  }
}
