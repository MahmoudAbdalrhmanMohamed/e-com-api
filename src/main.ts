import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { Logger, ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.enableCors({
    origin:
      process.env?.ALLOWED_ORIGINS?.split(',') ??
      `http://localhost:${process.env.PORT}`,

    credentials: true,
    methods: ['GET', 'POST', 'OPTIONS', 'DELETE', 'PUT', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });

  const config = new DocumentBuilder()
    .setTitle('E-commerce API')
    .setDescription(
      'API documentation for authentication and e-commerce services.',
    )
    .setVersion('1.0')
    .addTag('App', 'Service health and greeting.')
    .addTag(
      'Authentication',
      'Register, sign in, refresh tokens, and sign out.',
    )
    .addTag('Categories', 'Browse and manage product categories.')
    .addTag('Users', 'Manage user profiles, passwords, and accounts.')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description:
          'Access token. Use the token returned by login or register.',
        in: 'header',
      },
      'access-token',
    )
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description:
          'Refresh token. Use the refresh token returned by login or register.',
        in: 'header',
      },
      'refresh-token',
    )
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
      docExpansion: 'list',
      filter: true,
      displayRequestDuration: true,
    },
    customSiteTitle: 'E-commerce API Documentation',
    customCss: `
      .swagger-ui .topbar { display: none; }
      .swagger-ui .info { margin: 32px 0; }
      .swagger-ui .info .title { color: #583872; }
    `,
  });
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap().catch((err) => {
  Logger.error('Error starting the application', err);
  process.exit(1);
});
