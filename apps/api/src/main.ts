import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { IoAdapter } from "@nestjs/platform-socket.io";
import { AppModule } from "./app.module";
import { initGraphConstraints } from "@higgs/graph";
import { seedBenchmarks } from "./benchmark/benchmark.seed";

import { json, urlencoded } from "express";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ["error", "warn", "log", "debug"],
  });

  // ─── Body Limits ──────────────────────────────────────────────────────────
  app.use(json({ limit: "50mb" }));
  app.use(urlencoded({ limit: "50mb", extended: true }));

  // ─── CORS ─────────────────────────────────────────────────────────────────
  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  });


  // ─── Global Prefix ────────────────────────────────────────────────────────
  app.setGlobalPrefix("api/v1");

  // ─── Validation ───────────────────────────────────────────────────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    })
  );

  // ─── WebSocket Adapter ────────────────────────────────────────────────────
  app.useWebSocketAdapter(new IoAdapter(app));

  // ─── Swagger (OpenAPI) ────────────────────────────────────────────────────
  if (process.env.NODE_ENV !== "production") {
    const config = new DocumentBuilder()
      .setTitle("HIGGS API")
      .setDescription("Project HIGGS — AI Capability Intelligence Platform API")
      .setVersion("1.0")
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup("api/docs", app, document);
    console.log(`📚 API Docs: http://localhost:3001/api/docs`);
  }

  // ─── Neo4j: Constraints & Indexes ─────────────────────────────────────────
  await initGraphConstraints();

  // ─── Seed: Industry Benchmarks (idempotent) ────────────────────────────────
  await seedBenchmarks();

  // ─── Start ────────────────────────────────────────────────────────────────
  const port = process.env.PORT ?? 3001;
  await app.listen(port);
  console.log(`🚀 HIGGS API running on http://localhost:${port}/api/v1`);
}

bootstrap();
