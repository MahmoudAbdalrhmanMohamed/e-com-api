import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes();
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap().catch((err) => {
  Logger.error('Error starting the application', err);
  process.exit(1);
});
