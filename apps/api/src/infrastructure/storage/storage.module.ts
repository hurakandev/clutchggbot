import { Global, Module } from "@nestjs/common";
import { S3Client } from "@aws-sdk/client-s3";
import { ClamAvService } from "./clamav.service.js";
import { ObjectStorageService } from "./object-storage.service.js";

export const S3_CLIENT = Symbol("S3_CLIENT");

@Global()
@Module({
  providers: [
    {
      provide: S3_CLIENT,
      useFactory: () => {
        const endpoint = process.env.S3_ENDPOINT;
        const accessKeyId = process.env.S3_ACCESS_KEY;
        const secretAccessKey = process.env.S3_SECRET_KEY;
        if (!endpoint || !accessKeyId || !secretAccessKey) {
          throw new Error("S3_ENDPOINT, S3_ACCESS_KEY and S3_SECRET_KEY are required.");
        }
        return new S3Client({
          endpoint,
          region: process.env.S3_REGION ?? "us-east-1",
          forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
          credentials: { accessKeyId, secretAccessKey },
        });
      },
    },
    ObjectStorageService,
    ClamAvService,
  ],
  exports: [S3_CLIENT, ObjectStorageService, ClamAvService],
})
export class StorageModule {}
