#!/usr/bin/env node
// Connects this repository's shared skills to your AI agent. See docs/agents/tooling.md.
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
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

// OpenCode reads .agents/skills by itself, but any skill folder listed in a person's own settings is
// loaded later and wins. Listing the shared folder in the project settings puts it last.
function configureOpenCode() {
  const folder = join(root, '.opencode');
  const file = join(folder, 'opencode.json');
  const addByHand = (name) => {
    console.log(`  ${name} was not changed. Add this folder to its "skills" list yourself:\n  ${source}`);
    return false;
  };
  if (existsSync(`${file}c`)) return addByHand('.opencode/opencode.jsonc');

  let config = { $schema: 'https://opencode.ai/config.json' };
  if (existsSync(file)) {
    try {
      config = JSON.parse(readFileSync(file, 'utf8'));
    } catch {
      return addByHand('.opencode/opencode.json');
    }
  }
  config.skills ??= [];
  // Older settings use { "paths": [...] } instead of a list.
  const list = Array.isArray(config.skills) ? config.skills : config.skills.paths;
  if (!Array.isArray(list)) return addByHand('.opencode/opencode.json');
  if (list.includes(source)) {
    console.log('  .opencode/opencode.json already lists the shared skills');
    return true;
  }
  list.push(source);
  mkdirSync(folder, { recursive: true });
  writeFileSync(file, `${JSON.stringify(config, null, 2)}\n`);
  console.log('  .opencode/opencode.json now lists the shared skills');
  return true;
}

// Antigravity reads AGENTS.md and .agents/skills by itself, so there is nothing to install.
// Its command line prefers two personal folders, so report skills there that hide a shared one.
function checkAntigravity() {
  console.log('  Nothing to install: Antigravity reads AGENTS.md and .agents/skills by itself');
  for (const folder of ['.gemini/skills', '.gemini/antigravity-cli/skills']) {
    const hidden = skills.filter((name) => existsSync(join(homedir(), folder, name)));
    if (hidden.length > 0) console.log(`  The command line will use your copy in ~/${folder} instead of: ${hidden.join(', ')}`);
  }
  return true;
}

const agents = {
  claude: { about: 'links the skills into .claude/skills', setup: () => linkSkills('.claude') },
  hermes: { about: 'tells Hermes to trust this repository, so it reads .agents/skills', setup: trustInHermes },
  opencode: { about: 'lists the skills in .opencode/opencode.json, so they win over personal copies', setup: configureOpenCode },
  antigravity: { about: 'checks that no personal skill hides a shared one', setup: checkAntigravity },
};

const chosen = process.argv.slice(2);
const unknown = chosen.filter((name) => !Object.hasOwn(agents, name));

if (chosen.length === 0 || unknown.length > 0) {
  if (unknown.length > 0) console.error(`Unknown agent: ${unknown.join(', ')}\n`);
  console.log('Usage: node .agents/setup.mjs <agent> [<agent> ...]\n');
  for (const [name, { about }] of Object.entries(agents)) console.log(`  ${name.padEnd(13)}${about}`);
  process.exit(unknown.length > 0 ? 1 : 0);
}

let failed = false;
for (const name of chosen) {
  console.log(`${name}:`);
  if (!agents[name].setup()) failed = true;
}
process.exit(failed ? 1 : 0);
