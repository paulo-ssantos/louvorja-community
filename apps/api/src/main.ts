import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import { Config, loadConfig } from './config.js';

async function main(): Promise<void> {
  let config: Config;
  try {
    config = loadConfig(process.env);
  } catch (error) {
    // The message alone: an uncaught error is printed with everything attached to it.
    console.error(
      error instanceof Error ? error.message : 'Invalid configuration',
    );
    process.exitCode = 1;
    return;
  }

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule.register(config),
    new FastifyAdapter(),
  );
  configureApp(app);
  await app.listen(config.port, config.host);
}

await main();
