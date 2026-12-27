import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const dbDir = resolve(import.meta.dirname, '..');
const problems: string[] = [];

const toLines = (text: string) => text.split(/\r?\n/);
const git = (...args: string[]) =>
  spawnSync('git', args, { cwd: dbDir, encoding: 'utf8' });
const resolves = (ref: string) =>
  git('rev-parse', '--verify', '--quiet', '--end-of-options', `${ref}^{commit}`)
    .status === 0;

const plan = toLines(readFileSync(join(dbDir, 'sqitch.plan'), 'utf8'));

function checkScripts() {
  const seen = new Set<string>();
  let lastTag = '';
  for (const [index, line] of plan.entries()) {
    const word = line.trim().split(/\s+/)[0] ?? '';
    if (word === '' || word.startsWith('%') || word.startsWith('#')) continue;
    if (word.startsWith('@')) {
      lastTag = word;
      continue;
    }
    const change = word.replace(/^\+/, '');
    // A reworked change keeps its earlier scripts as "name@tag".
    const names = seen.has(change) ? [change, change + lastTag] : [change];
    seen.add(change);
    for (const kind of ['deploy', 'revert', 'verify']) {
      for (const name of names) {
        if (!existsSync(join(dbDir, kind, `${name}.sql`))) {
          problems.push(
            `sqitch.plan line ${index + 1}: missing ${kind}/${name}.sql`,
          );
        }
      }
    }
  }
}

function checkGrowth() {
  const requested = process.env.PLAN_BASE_REF;
  if (requested && !resolves(requested)) {
    problems.push(`PLAN_BASE_REF "${requested}" does not resolve to a commit`);
    return;
  }
  const ref = requested || ['origin/development', 'development'].find(resolves);
  if (!ref) {
    console.log(
      'Plan growth check skipped: neither origin/development nor development exists.',
    );
    return;
  }
  const shown = git('show', `${ref}:./sqitch.plan`);
  if (shown.status !== 0) {
    console.log(`Plan growth check skipped: ${ref} has no sqitch.plan yet.`);
    return;
  }
  const base = toLines(shown.stdout);
  while (base.at(-1) === '') base.pop();
  const index = base.findIndex((line, i) => line !== plan[i]);
  if (index !== -1) {
    problems.push(
      `sqitch.plan line ${index + 1} differs from ${ref}. The plan only grows.\n` +
        `  expected: ${base[index]}\n` +
        `  found:    ${plan[index] || '(end of file)'}`,
    );
  }
}

checkScripts();
checkGrowth();

for (const problem of problems) console.error(problem);
if (problems.length > 0) process.exitCode = 1;
