import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Security HTTP headers (Helmet)
  app.use(helmet());

  // 2. Baca cookie httpOnly (untuk refresh token)
  app.use(cookieParser());

  // 3. CORS origin eksplisit + izinkan cookie (credentials)
  app.enableCors({
    origin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173',
    credentials: true,
  });

  // 4. Validasi DTO ketat (tolak field asing seperti "role": "admin" -> 400)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`Backend berjalan di http://localhost:${port}`);
}
await bootstrap();