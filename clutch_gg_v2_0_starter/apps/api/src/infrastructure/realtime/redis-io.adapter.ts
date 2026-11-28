import { IoAdapter } from "@nestjs/platform-socket.io";
import { createAdapter } from "@socket.io/redis-adapter";
import Redis from "ioredis";
import type { INestApplication } from "@nestjs/common";
import type { Server, ServerOptions } from "socket.io";

/** Socket.IO adapter that broadcasts gateway events through Redis across API instances. */
export class RedisIoAdapter extends IoAdapter {
  private readonly pubClient: Redis;
  private readonly subClient: Redis;
  private connected = false;

  constructor(app: INestApplication, redisUrl: string) {
    super(app);
    this.pubClient = new Redis(redisUrl, { lazyConnect: true, maxRetriesPerRequest: null });
    this.subClient = this.pubClient.duplicate();
  }

  async connectToRedis(): Promise<void> {
    if (this.connected) return;
    await Promise.all([this.pubClient.connect(), this.subClient.connect()]);
    this.connected = true;
  }

  createIOServer(port: number, options?: ServerOptions): Server {
    if (!this.connected) {
      throw new Error("Redis Socket.IO adapter must connect before the HTTP server starts.");
    }
    const server = super.createIOServer(port, options) as Server;
    server.adapter(createAdapter(this.pubClient, this.subClient));
    return server;
  }

  async close(server: Server): Promise<void> {
    super.close(server);
    await Promise.allSettled([this.pubClient.quit(), this.subClient.quit()]);
    this.connected = false;
  }
}
