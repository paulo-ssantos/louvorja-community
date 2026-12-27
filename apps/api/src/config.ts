import { z } from 'zod';

// Every message is fixed text, so a rejected value can never reach an error.
const portError = 'must be a whole number from 1 to 65535';
const databaseUrlError = 'must be a postgres:// or postgresql:// address';

const environment = z.object({
  DATABASE_URL: z
    .string({ error: 'is required' })
    .refine(
      (value) =>
        /^postgres(ql)?:\/\//.test(value) &&
        Boolean(URL.parse(value)?.hostname),
      {
        error: databaseUrlError,
      },
    ),
  HOST: z.string().min(1, { error: 'must not be empty' }).default('localhost'),
  PORT: z
    .string()
    .regex(/^\d+$/, { error: portError })
    .transform(Number)
    .pipe(
      z.number().min(1, { error: portError }).max(65535, { error: portError }),
    )
    .default(3001),
});

export interface Config {
  databaseUrl: string;
  /** The address to listen on. Only this computer can reach the default. */
  host: string;
  port: number;
}

export function loadConfig(env: NodeJS.ProcessEnv): Config {
  const result = environment.safeParse(env);
  if (!result.success) {
    const problems = result.error.issues.map(
      (issue) => `${issue.path.join('.')} ${issue.message}`,
    );
    throw new Error(`Invalid configuration: ${problems.join('; ')}`);
  }
  const { DATABASE_URL, HOST, PORT } = result.data;
  return { databaseUrl: DATABASE_URL, host: HOST, port: PORT };
}
