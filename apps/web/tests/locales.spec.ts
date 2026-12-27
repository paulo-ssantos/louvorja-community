import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';

function nestedKeys(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    nestedKeys(child, prefix ? `${prefix}.${key}` : key),
  );
}

async function localeKeys(locale: string): Promise<string[]> {
  const file = new URL(`../i18n/locales/${locale}.json`, import.meta.url);
  const messages: unknown = JSON.parse(await readFile(file, 'utf8'));
  return nestedKeys(messages);
}

it('has the same keys in both languages', async () => {
  const portuguese = await localeKeys('pt-BR');
  const spanish = await localeKeys('es');

  expect({
    missingInSpanish: portuguese.filter((key) => !spanish.includes(key)),
    missingInPortuguese: spanish.filter((key) => !portuguese.includes(key)),
  }).toEqual({ missingInSpanish: [], missingInPortuguese: [] });
});
