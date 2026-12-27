import { INestApplication, ShutdownSignal } from '@nestjs/common';

export function configureApp(app: INestApplication): void {
  // Health checks are not part of the public contract, so they stay outside the prefix.
  app.setGlobalPrefix('api/v1', { exclude: ['health/live', 'health/ready'] });
  app.enableShutdownHooks([ShutdownSignal.SIGINT, ShutdownSignal.SIGTERM]);
}
