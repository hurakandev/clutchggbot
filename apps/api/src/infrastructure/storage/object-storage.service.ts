import { HeadBucketCommand, S3Client } from "@aws-sdk/client-s3";
import { Inject, Injectable, OnModuleDestroy } from "@nestjs/common";
import { S3_CLIENT } from "./storage.module.js";

@Injectable()
export class ObjectStorageService implements OnModuleDestroy {
  constructor(@Inject(S3_CLIENT) private readonly client: S3Client) {}

  async checkBucketAccess(): Promise<void> {
    const bucket = process.env.S3_BUCKET;
    if (!bucket) throw new Error("S3_BUCKET is required.");
    await this.client.send(new HeadBucketCommand({ Bucket: bucket }));
  }

  onModuleDestroy(): void {
    this.client.destroy();
  }
}
