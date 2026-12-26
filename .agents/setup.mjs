#!/usr/bin/env node
// Connects this repository's shared skills to your AI agent. See docs/agents/tooling.md.
import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, readdirSync, readlinkSync, symlinkSync, unlinkSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, '.agents', 'skills');
const skills = readdirSync(source, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(join(source, entry.name, 'SKILL.md')))
  .map((entry) => entry.name);

const statOrNull = (path) => lstatSync(path, { throwIfNoEntry: false }) ?? null;

function linkSkills(folder) {
  const target = join(root, folder, 'skills');
  mkdirSync(target, { recursive: true });
  let added = 0;
  let kept = 0;
  let removed = 0;
  const skipped = [];

  for (const name of readdirSync(target)) {
    const path = join(target, name);
    if (!statOrNull(path)?.isSymbolicLink()) continue;
    const destination = resolve(target, readlinkSync(path));
    const isOurs = destination.startsWith(source + sep);
    if (isOurs && !existsSync(destination)) {
      unlinkSync(path);
      removed += 1;
    }
  }

  for (const name of skills) {
    const path = join(target, name);
    const wanted = join(source, name);
    const stat = statOrNull(path);
    if (!stat) {
      // Junctions work on Windows without administrator rights, but need absolute paths.
      if (process.platform === 'win32') symlinkSync(wanted, path, 'junction');
      else symlinkSync(relative(target, wanted), path);
      added += 1;
    } else if (stat.isSymbolicLink() && resolve(target, readlinkSync(path)) === wanted) {
      kept += 1;
    } else {
      skipped.push(name);
    }
  }

  console.log(`  ${added} linked, ${kept} already linked, ${removed} old links removed`);
  if (skipped.length > 0) {
    console.log(`  Not replaced, because you have your own version in ${folder}/skills: ${skipped.join(', ')}`);
  }
  return true;
}

function trustInHermes() {
  const result = spawnSync('hermes', ['skills', 'trust', root], { stdio: 'inherit' });
  if (result.error) {
    console.log('  Hermes was not found. Install it, then run this again.');
    return false;
  }
  return result.status === 0;
}

const agents = {
  claude: { about: 'links the skills into .claude/skills', setup: () => linkSkills('.claude') },
  hermes: { about: 'tells Hermes to trust this repository, so it reads .agents/skills', setup: trustInHermes },
};

const chosen = process.argv.slice(2);
const unknown = chosen.filter((name) => !Object.hasOwn(agents, name));

if (chosen.length === 0 || unknown.length > 0) {
  if (unknown.length > 0) console.error(`Unknown agent: ${unknown.join(', ')}\n`);
  console.log('Usage: node .agents/setup.mjs <agent> [<agent> ...]\n');
  for (const [name, { about }] of Object.entries(agents)) console.log(`  ${name.padEnd(8)}${about}`);
  process.exit(unknown.length > 0 ? 1 : 0);
}

let failed = false;
for (const name of chosen) {
  console.log(`${name}:`);
  if (!agents[name].setup()) failed = true;
}
process.exit(failed ? 1 : 0);
