import { spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { createServer } from 'node:net';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const entry = fileURLToPath(
  new URL('../.output/server/index.mjs', import.meta.url),
);

let server: ChildProcess | undefined;
let origin: string;

async function freePort(): Promise<number> {
  const probe = createServer();
  probe.listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const address = probe.address();
  probe.close();
  await once(probe, 'close');
  if (address === null || typeof address === 'string') {
    throw new Error('Could not find a free port');
  }
  return address.port;
}

beforeAll(async () => {
  if (!existsSync(entry)) {
    throw new Error(
      'The site is not built. Run `pnpm --filter @lja-community/web build` first.',
    );
  }
  const port = await freePort();
  origin = `http://127.0.0.1:${port}`;
  server = spawn(process.execPath, [entry], {
    env: { ...process.env, NITRO_HOST: '127.0.0.1', NITRO_PORT: String(port) },
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (server.exitCode !== null) break;
    try {
      await fetch(origin);
      return;
    } catch {
      await sleep(100);
    }
  }
  throw new Error('The built site did not start');
});

afterAll(async () => {
  if (server && server.exitCode === null && server.signalCode === null) {
    server.kill();
    await once(server, 'exit');
  }
});

// Plain HTML without scripts is what a visitor without JavaScript gets.
async function open(path: string, headers: Record<string, string> = {}) {
  const response = await fetch(new URL(path, origin), {
    redirect: 'manual',
    headers: { accept: 'text/html', ...headers },
  });
  const html = (await response.text()).replace(
    /<script\b[\s\S]*?<\/script>/g,
    '',
  );
  return {
    status: response.status,
    location: response.headers.get('location'),
    lang: /<html\b[^>]*\slang="([^"]*)"/.exec(html)?.[1],
    links: [...html.matchAll(/<a\b[^>]*>/g)].map(([tag]) => ({
      href: /\shref="([^"]*)"/.exec(tag)?.[1],
      hreflang: /\shreflang="([^"]*)"/.exec(tag)?.[1],
      lang: /\slang="([^"]*)"/.exec(tag)?.[1],
    })),
    html,
  };
}

const portuguese = 'Site em construção.';
const spanish = 'Sitio en construcción.';

describe('each language has its own address', () => {
  it('serves the home page in Brazilian Portuguese at /', async () => {
    const page = await open('/');

    expect(page.status).toBe(200);
    expect(page.lang).toBe('pt-BR');
    expect(page.html).toContain(portuguese);
    expect(page.html).not.toContain(spanish);
  });

  it('serves the home page in Spanish at /es', async () => {
    const page = await open('/es');

    expect(page.status).toBe(200);
    expect(page.lang).toBe('es');
    expect(page.html).toContain(spanish);
    expect(page.html).not.toContain(portuguese);
  });
});

describe('the address decides the language', () => {
  it('shows / in Portuguese to a Spanish browser, without a redirect', async () => {
    const page = await open('/', { 'accept-language': 'es-AR,es;q=0.9' });

    expect(page.status).toBe(200);
    expect(page.location).toBeNull();
    expect(page.lang).toBe('pt-BR');
    expect(page.html).toContain(portuguese);
  });
});

describe('visitors can switch language', () => {
  it.each([
    { from: '/', to: '/es', language: 'es', text: spanish },
    { from: '/es', to: '/', language: 'pt-BR', text: portuguese },
  ])('links $from to $to', async ({ from, to, language, text }) => {
    const { links } = await open(from);
    const link = links.find(({ hreflang }) => hreflang === language);

    expect(link).toEqual({ href: to, hreflang: language, lang: language });

    const target = await open(link?.href ?? '');

    expect(target.status).toBe(200);
    expect(target.html).toContain(text);
  });
});

describe('pages are readable without JavaScript', () => {
  it('sends the Spanish text, language and working links at /es', async () => {
    const page = await open('/es');

    expect(page.lang).toBe('es');
    expect(page.html).toContain('Este será un espacio');
    expect(page.html).toContain(spanish);
    expect(page.links.length).toBeGreaterThan(0);
    for (const { href } of page.links) {
      expect(href).toBeTruthy();
      expect((await open(href ?? '')).status).toBe(200);
    }
  });
});

describe('missing pages answer in the address language', () => {
  it.each([
    {
      path: '/es/no-existe',
      language: 'es',
      message: 'No existe ninguna página en esta dirección.',
      other: { href: '/', hreflang: 'pt-BR', lang: 'pt-BR' },
    },
    {
      path: '/nao-existe',
      language: 'pt-BR',
      message: 'Não existe nenhuma página neste endereço.',
      other: { href: '/es', hreflang: 'es', lang: 'es' },
    },
  ])(
    'answers $path with 404 in $language',
    async ({ path, language, message, other }) => {
      const page = await open(path);

      expect(page.status).toBe(404);
      expect(page.lang).toBe(language);
      expect(page.html).toContain(message);
      expect(page.links).toEqual([other]);
    },
  );
});
