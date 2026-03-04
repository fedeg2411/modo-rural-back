import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Verificación explícita de conexión a Supabase (PostgreSQL)
  const logger = new Logger('Bootstrap');
  const dataSource = app.get(DataSource);
  const config = app.get(ConfigService);

  try {
    const [{ now, version }]: Array<{ now: string; version: string }> =
      await dataSource.query('select now() as now, version() as version');
    const dbHost = config.get<string>('DB_HOST');
    const dbName = config.get<string>('DB_NAME');
    logger.log(
      `DB connected ✔ Supabase PostgreSQL @ ${dbHost}/${dbName} | time=${now} | ${version}`,
    );
  } catch (err: any) {
    logger.error(`DB connection failed ✖: ${err?.message ?? err}`);
  }

  // Validación global de DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // CORS: leer orígenes permitidos desde env (coma-separados), por defecto localhost:3000
  try {
    const corsRaw =
      config.get<string>('CORS_ORIGIN') || 'http://localhost:3000';
    const origins = corsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    app.enableCors({
      origin: origins,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Authorization', 'Content-Type', 'Accept'],
      credentials: true,
    });
    logger.log(`CORS enabled for: ${origins.join(',')}`);
  } catch (e) {
    logger.warn('Failed to configure CORS from env, using defaults');
    app.enableCors();
  }

  await app.listen(process.env.PORT ?? 3010);
}
bootstrap();
