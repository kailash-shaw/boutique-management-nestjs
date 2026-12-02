import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { TypeOrmExceptionFilter } from './common/filters/typeorm-exception/typeorm-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Register the exception filter globally
  app.useGlobalFilters(new TypeOrmExceptionFilter());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://localhost:3001',
      'http://boutique.vidyatechlabs.in',
      'https://boutique.vidyatechlabs.in',
      'http://stgboutique.vidyatechlabs.in',
      'https://stgboutique.vidyatechlabs.in',
      'http://boutique-erp.vidyatechlabs.in',
      'https://boutique-erp.vidyatechlabs.in',
    ],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  });
  await app.listen(process.env.API_PORT);
}

bootstrap();
