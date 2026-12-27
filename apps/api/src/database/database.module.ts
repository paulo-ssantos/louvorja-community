import { DynamicModule, Module, OnApplicationShutdown } from '@nestjs/common';
import { Kysely } from 'kysely';
import { createDatabase } from './database.js';

@Module({})
export class DatabaseModule implements OnApplicationShutdown {
  static register(databaseUrl: string): DynamicModule {
    return {
      module: DatabaseModule,
      global: true,
      providers: [
        { provide: Kysely, useFactory: () => createDatabase(databaseUrl) },
      ],
      exports: [Kysely],
    };
  }

  constructor(private readonly database: Kysely<unknown>) {}

  // Runs after the server has stopped, so no request is left without a pool.
  async onApplicationShutdown(): Promise<void> {
    await this.database.destroy();
  }
}
