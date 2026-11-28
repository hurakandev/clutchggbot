import { Injectable } from "@nestjs/common";
import { createConnection } from "node:net";

@Injectable()
export class ClamAvService {
  async checkConnection(): Promise<void> {
    const host = process.env.CLAMAV_HOST ?? "127.0.0.1";
    const port = Number(process.env.CLAMAV_PORT ?? 3310);

    await new Promise<void>((resolve, reject) => {
      const socket = createConnection({ host, port });
      const timeout = setTimeout(() => {
        socket.destroy(new Error("ClamAV connection timed out."));
      }, 2_000);

      socket.once("connect", () => {
        clearTimeout(timeout);
        socket.end();
        resolve();
      });
      socket.once("error", (error) => {
        clearTimeout(timeout);
        reject(error);
      });
    });
  }
}
