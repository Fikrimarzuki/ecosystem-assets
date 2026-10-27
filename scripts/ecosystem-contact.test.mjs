import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { assertEcosystemSnapshot, ecosystemSnapshot, isValidSnapshot, OUTPUT, syncEcosystem } from './sync-ecosystem.mjs';

const config = () => ({
  version: 1, domains: { primary: 'example.test' },
  contact: { supportEmail: 'inbox@example.test', supportUrl: 'https://support.example.test/' },
  projects: { gateway: { listing: 'public', status: 'active', deployments: { main: { subdomain: null } } } },
});

test('the snapshot carries only the three public values', () => {
  assert.deepEqual(ecosystemSnapshot(config()), { available: true, supportEmail: 'inbox@example.test', supportUrl: 'https://support.example.test/', gatewayUrl: 'https://example.test' });
});

test('missing or invalid contact fails instead of inventing an address', () => {
  const missing = config(); delete missing.contact;
  assert.throws(() => ecosystemSnapshot(missing), /contact\.supportEmail/);
  const badEmail = config(); badEmail.contact.supportEmail = 'not an email';
  assert.throws(() => ecosystemSnapshot(badEmail), /contact\.supportEmail/);
  const http = config(); http.contact.supportUrl = 'http://support.example.test/';
  assert.throws(() => ecosystemSnapshot(http), /contact\.supportUrl/);
  assert.throws(() => ecosystemSnapshot({ ...config(), version: 2 }), /version/);
});

test('unknown config fields, such as secrets placed in the wrong spot, never reach the snapshot', () => {
  const noisy = config(); noisy.contact.resendApiKey = 're_secret'; noisy.projects.gateway.token = 'x';
  assert.ok(!JSON.stringify(ecosystemSnapshot(noisy)).includes('re_secret'));
});

test('a failed refresh keeps the committed snapshot and writes nothing new', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'ea-sync-'));
  try {
    const output = join(dir, 'ecosystem.json'), source = join(dir, 'config.json');
    writeFileSync(source, JSON.stringify(config()));
    await syncEcosystem({ from: source, output });
    const good = readFileSync(output, 'utf8');
    const broken = config(); delete broken.contact; writeFileSync(source, JSON.stringify(broken));
    await assert.rejects(syncEcosystem({ from: source, output }), /contact/);
    assert.equal(readFileSync(output, 'utf8'), good);
    await assertEcosystemSnapshot(output);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the committed snapshot is valid and the guard rejects an unavailable one', async () => {
  assert.ok(isValidSnapshot(JSON.parse(readFileSync(OUTPUT, 'utf8'))));
  assert.equal(isValidSnapshot({ available: false }), false);
  const dir = mkdtempSync(join(tmpdir(), 'ea-sync-'));
  try {
    const path = join(dir, 'ecosystem.json'); writeFileSync(path, '{"available":false}');
    await assert.rejects(assertEcosystemSnapshot(path), /no valid public contact/);
    await assert.rejects(assertEcosystemSnapshot(join(dir, 'absent.json')), /Missing or unreadable/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
