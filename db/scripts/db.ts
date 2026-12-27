import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseEnv } from 'node:util';

const dbDir = resolve(import.meta.dirname, '..');
const envFile = join(dbDir, 'local.env');
const local = parseEnv(readFileSync(envFile, 'utf8'));

// local.env wins over the shell, which would otherwise override --env-file.
const env: NodeJS.ProcessEnv = {
  ...process.env,
  ...local,
  PGPASSWORD: local.POSTGRES_PASSWORD,
};
// It would point "reset" at another project's containers and volumes.
delete env.COMPOSE_PROJECT_NAME;

for (const [name, key] of [
  ['SQITCH_FULLNAME', 'user.name'],
  ['SQITCH_EMAIL', 'user.email'],
] as const) {
  const value = spawnSync('git', ['config', key], {
    cwd: dbDir,
    encoding: 'utf8',
  }).stdout?.trim();
  if (value) env[name] = value;
}

function compose(args: string[], input?: string) {
  const result = spawnSync(
    'docker',
    [
      'compose',
      '--file',
      join(dbDir, 'compose.yml'),
      '--env-file',
      envFile,
      ...args,
    ],
    {
      env,
      input,
      stdio: [input === undefined ? 'inherit' : 'pipe', 'inherit', 'inherit'],
    },
  );
  if (result.error) console.error(result.error.message);
  if (result.status !== 0) process.exit(result.status ?? 1);
}

function sqitch(args: string[]) {
  // Without this, files made by "sqitch add" would belong to root on Linux.
  const user = process.getuid
    ? ['--user', `${process.getuid()}:${process.getgid?.()}`]
    : [];
  compose(['run', '--rm', ...user, 'sqitch', ...args]);
}

function start() {
  compose(['up', '--detach', '--wait', 'db']);
  // "-e NAME" without a value keeps passwords out of process lists.
  compose(
    [
      'exec',
      '-T',
      '-e',
      'PGPASSWORD',
      '-e',
      'APP_MIGRATOR_PASSWORD',
      '-e',
      'APP_API_PASSWORD',
      'db',
      'psql',
      '--no-password',
      '--host=localhost',
      '--username=postgres',
      '--dbname=postgres',
    ],
    readFileSync(join(dbDir, 'bootstrap', 'roles.sql'), 'utf8'),
  );
  sqitch(['deploy']);
  sqitch(['verify']);
}

const [command, ...args] = process.argv.slice(2);
switch (command) {
  case 'start':
    start();
    break;
  case 'stop':
    compose(['stop']);
    break;
  case 'reset':
    compose(['down', '--volumes', '--remove-orphans']);
    start();
    break;
  case 'sqitch':
    sqitch(args);
    break;
  default:
    console.error(
      'Usage: node db/scripts/db.ts start|stop|reset|sqitch <args>',
    );
    process.exitCode = 1;
}
