import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";
import { join } from "path";
import { existsSync, mkdirSync } from "fs";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.enableCors({
    origin: process.env.CORS_ORIGIN?.split(",") ?? [
      "http://localhost:3000",
      "http://localhost:3001",
      "http://localhost:3002",
      "http://localhost:3003",
    ],
    credentials: true,
  });

  // Serve uploaded media locally (Phase 1). Swap to S3/CDN later.
  const mediaRoot = process.env.MEDIA_ROOT ?? "media";
  if (!existsSync(mediaRoot)) mkdirSync(mediaRoot, { recursive: true });
  const express = app.getHttpAdapter().getInstance();
  express.use(
    "/media",
    (await import("express")).static(join(process.cwd(), mediaRoot)),
  );

  const config = new DocumentBuilder()
    .setTitle("Opennora API")
    .setDescription("Opennora ecosystem REST API (v1)")
    .setVersion("1.0.0")
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("docs", app, document);

  const port = Number(process.env.PORT ?? 5000);
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`Opennora API listening on http://localhost:${port}`);
}

bootstrap();

bootstrap();
