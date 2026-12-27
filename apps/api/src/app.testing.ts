import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { Test } from '@nestjs/testing';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';

/** Starts the real application for tests, without opening a port. */
export async function startApp(
  databaseUrl: string,
): Promise<NestFastifyApplication> {
  const module = await Test.createTestingModule({
    imports: [
      AppModule.register({ databaseUrl, host: 'localhost', port: 3001 }),
    ],
  }).compile();
  const app = module.createNestApplication<NestFastifyApplication>(
    new FastifyAdapter(),
  );
  configureApp(app);
  await app.init();
  await app.getHttpAdapter().getInstance().ready();
  return app;
}
