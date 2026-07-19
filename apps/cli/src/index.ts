#!/usr/bin/env node

import '@moguls/config/load-env';

const [command, ...args] = process.argv.slice(2);
const api = process.env.MOGULS_API_URL ?? 'http://localhost:4000';

async function requestJson(url: string, init?: RequestInit): Promise<unknown> {
  const response = await fetch(url, init);
  const text = await response.text();
  if (!response.ok) throw new Error(`${response.status}: ${text}`);
  return JSON.parse(text) as unknown;
}

async function main() {
  switch (command) {
    case 'health':
      console.log(JSON.stringify(await requestJson(`${api}/health`), null, 2));
      break;
    case 'mission:create': {
      const intent = args.join(' ').trim();
      if (!intent) throw new Error('Usage: moguls mission:create <intent>');
      const body = {
        companyId: process.env.DEFAULT_COMPANY_ID,
        intent,
        executionMode: 'shadow',
      };
      console.log(
        JSON.stringify(
          await requestJson(`${api}/v1/missions`, {
            method: 'POST',
            headers: {
              'content-type': 'application/json',
              'x-organization-id': process.env.DEFAULT_ORGANIZATION_ID ?? '',
              'x-user-id': process.env.DEFAULT_USER_ID ?? '',
            },
            body: JSON.stringify(body),
          }),
          null,
          2,
        ),
      );
      break;
    }
    default:
      console.log('MOGULS CLI\n\nCommands:\n  moguls health\n  moguls mission:create <intent>');
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
