import "reflect-metadata";
import dotenv from "dotenv";
dotenv.config({ path: "../../.env" });
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module.js";
import { ApiExceptionFilter } from "./common/filters/api-exception.filter.js";
import { requestIdMiddleware } from "./common/middleware/request-id.middleware.js";
import { RedisIoAdapter } from "./infrastructure/realtime/redis-io.adapter.js";

async function bootstrap(): Promise<void> {
  const nodeEnv = process.env.NODE_ENV ?? "development";
  const isProduction = nodeEnv === "production";
  const port = Number(process.env.API_PORT ?? 3000);
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) throw new Error("REDIS_URL is required.");

  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  app.use(requestIdMiddleware);
  app.use(cookieParser());
  app.use((_request, response, next) => {
    response.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    next();
  });
  app.use(helmet({
    contentSecurityPolicy: isProduction ? {
      directives: {
        defaultSrc: ["'none'"],
        baseUri: ["'none'"],
        frameAncestors: ["'none'"],
        formAction: ["'none'"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
      },
    } : false,
    hsts: isProduction ? { maxAge: 31_536_000, includeSubDomains: true } : false,
    frameguard: { action: "deny" },
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  }));

  const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS ?? "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Origin is not allowed by CORS."), false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-CSRF-Token", "Idempotency-Key", "X-Request-Id"],
    exposedHeaders: ["X-Request-Id", "Retry-After"],
  });

  app.setGlobalPrefix("api/v1");
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: { enableImplicitConversion: true },
  }));
  app.useGlobalFilters(new ApiExceptionFilter());
  app.enableShutdownHooks();

  const redisAdapter = new RedisIoAdapter(app, redisUrl);
  await redisAdapter.connectToRedis();
  app.useWebSocketAdapter(redisAdapter);

  // Interactive docs are development-only until the Stage 2 RBAC guard
  // (`apidocs.view`) is implemented. Production docs are never public.
  if (!isProduction && process.env.API_DOCS_ENABLED === "true") {
    const swaggerConfig = new DocumentBuilder()
      .setTitle("CLUTCH.GG API")
      .setDescription("Internal API documentation for CLUTCH.GG v2.0.")
      .setVersion("1.0.0")
      .setOpenAPIVersion("3.1.0")
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup("api/docs", app, document, { useGlobalPrefix: false });
  }

  await app.listen(port, "0.0.0.0");
  console.log(`CLUTCH.GG API listening on http://localhost:${port}/api/v1`);
}

bootstrap().catch((error: unknown) => {
  console.error("Failed to start CLUTCH.GG API.", error);
  process.exitCode = 1;
});
