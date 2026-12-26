import helmet from 'helmet';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { validateEnv } from '@helpdesk-ai/configuration';
import { createValidationPipe } from '@helpdesk-ai/configuration/http';
import {
  correlationMiddleware,
  Logger,
  LoggerErrorInterceptor,
} from '@helpdesk-ai/observability';
import { AppModule } from './app/app.module';
import { authServiceEnvSchema, SERVICE_NAME } from './config/env';

async function bootstrap(): Promise<void> {
  // Fail fast: configuration problems must stop the process here, before any
  // module wiring, with an error that names each offending variable.
  const env = validateEnv(authServiceEnvSchema, process.env);

  const app = await NestFactory.create<NestExpressApplication>(
    AppModule.forRoot(env),
    {
      // Hold Nest's own bootstrap logs until the pino logger takes over.
      bufferLogs: true,
    },
  );

  // One hop: the api-gateway, the only caller. It relays the browser address
  // the BFF recorded, which is what the per-IP limits must count.
  app.set('trust proxy', 1);
  app.useLogger(app.get(Logger));
  app.useGlobalInterceptors(new LoggerErrorInterceptor());
  app.use(correlationMiddleware);
  app.use(helmet());
  app.useGlobalPipes(createValidationPipe());
  // CORS is intentionally NOT enabled: only the api-gateway calls this
  // service, server to server. Browsers never reach it directly.
  app.enableShutdownHooks();

  if (env.NODE_ENV !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('auth-service')
      .setDescription('Authentication and authorization API')
      .setVersion('0.1.0')
      .addBearerAuth()
      .build();
    SwaggerModule.setup(
      'docs',
      app,
      SwaggerModule.createDocument(app, swaggerConfig),
    );
  }

  await app.listen(env.PORT);
  app
    .get(Logger)
    .log(`${SERVICE_NAME} listening on http://localhost:${env.PORT}`);
}

void bootstrap();
