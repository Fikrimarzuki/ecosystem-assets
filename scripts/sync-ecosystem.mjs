// Build-time consumer of ecosystem-config (contract: ecosystem-config/docs/consumers/integration.md).
// Only three PUBLIC values reach the app: the shared Support email (contact.supportEmail), the Support website
// URL (contact.supportUrl) and the resolved Gateway URL. The registry itself never ships to visitors, and the
// browser never fetches the config.
//
// The output (apps/web/src/generated/ecosystem.json) is a COMMITTED snapshot, so `vite build` needs no network step
// and no sibling repository. `pnpm sync` refreshes it from the canonical config; review and commit any diff.
// `assertEcosystemSnapshot` guards `web:dev` and `web:build`: a production site without a contact address is a
// failed build, never a silently disabled button or an invented address.
//
//   pnpm sync                        fetch the canonical config
//   pnpm sync --from <path>          read a local checkout's dist/ecosystem.json (for example
//                                    ../ecosystem-config/dist/ecosystem.json) before it is published
// A failed refresh never deletes or overwrites a valid committed snapshot.
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const CONFIG_URL = 'https://raw.githubusercontent.com/Fikrimarzuki/ecosystem-config/main/dist/ecosystem.json';
export const OUTPUT = fileURLToPath(new URL('../apps/web/src/generated/ecosystem.json', import.meta.url));
const HOST = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function isHttps(value) {
  try {
    const url = new URL(value);
    return typeof value === 'string' && url.protocol === 'https:' && url.hostname !== '' && !url.username && !url.password && !/\s/.test(value);
  } catch { return false; }
}
const isEmail = value => typeof value === 'string' && value.length <= 254 && EMAIL.test(value);

/** The public https URL of a project's main deployment (`url`, or `subdomain` on the primary domain). */
function deploymentUrl(config, id) {
  const project = config.projects?.[id];
  if (!object(project) || project.listing !== 'public' || project.status !== 'active') throw new Error(`projects.${id} must be public and active`);
  const deployment = project.deployments?.main;
  if (!object(deployment) || Object.hasOwn(deployment, 'url') === Object.hasOwn(deployment, 'subdomain')) throw new Error(`projects.${id}.deployments.main needs exactly one of url or subdomain`);
  if (Object.hasOwn(deployment, 'url')) {
    if (!isHttps(deployment.url)) throw new Error(`Invalid projects.${id}.deployments.main.url`);
    return deployment.url;
  }
  const domain = config.domains?.primary, { subdomain } = deployment;
  if (typeof domain !== 'string' || !domain.includes('.') || !HOST.test(domain)) throw new Error('Invalid domains.primary');
  if (subdomain !== null && (typeof subdomain !== 'string' || !HOST.test(subdomain))) throw new Error(`Invalid projects.${id}.deployments.main.subdomain`);
  return `https://${subdomain === null ? domain : `${subdomain}.${domain}`}`;
}

/** Validate only the fields used and ignore everything else (the schema grows additively). */
export function ecosystemSnapshot(config) {
  if (!object(config) || config.version !== 1) throw new Error('Unsupported ecosystem config version; expected 1');
  const { contact } = config;
  if (!object(contact) || !isEmail(contact.supportEmail)) throw new Error('Missing or invalid contact.supportEmail');
  if (!isHttps(contact.supportUrl)) throw new Error('Missing or invalid contact.supportUrl; expected an absolute HTTPS URL');
  return { available: true, supportEmail: contact.supportEmail, supportUrl: contact.supportUrl, gatewayUrl: deploymentUrl(config, 'gateway') };
}

export function isValidSnapshot(value) {
  return object(value) && value.available === true && isEmail(value.supportEmail) && isHttps(value.supportUrl) && isHttps(value.gatewayUrl);
}

/** Build guard: throws unless the committed snapshot exists and is complete. */
export async function assertEcosystemSnapshot(path = OUTPUT) {
  let value;
  try { value = JSON.parse(await readFile(path, 'utf8')); }
  catch { throw new Error(`Missing or unreadable ${path}. It is a committed snapshot of ecosystem-config: run \`pnpm sync\` and commit the file.`); }
  if (!isValidSnapshot(value)) throw new Error(`${path} has no valid public contact (malformed or unavailable). Run \`pnpm sync\` and commit the result; do not ship a build without it.`);
  return value;
}

async function writeAtomic(output, value) {
  const temporary = `${output}.${randomUUID()}.tmp`;
  try {
    await mkdir(dirname(output), { recursive: true });
    await writeFile(temporary, JSON.stringify(value, null, 2) + '\n');
    await rename(temporary, output);
  } finally { await rm(temporary, { force: true }); }
}

export async function syncEcosystem({ from, output = OUTPUT, fetchConfig = fetch } = {}) {
  let config;
  if (from) config = JSON.parse(await readFile(resolve(from), 'utf8'));
  else {
    const response = await fetchConfig(CONFIG_URL, { signal: AbortSignal.timeout(15000), cache: 'no-store' });
    if (!response.ok) throw new Error(`Config fetch failed: HTTP ${response.status}`);
    config = await response.json();
  }
  const snapshot = ecosystemSnapshot(config);
  await writeAtomic(output, snapshot);
  return snapshot;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const args = process.argv.slice(2);
    const mode = args[0];
    if (mode === '--check') await assertEcosystemSnapshot();
    else {
      if (args.length && !(mode === '--from' && args.length === 2)) throw new Error('Usage: sync-ecosystem.mjs [--from <path to ecosystem.json> | --check]');
      const snapshot = await syncEcosystem({ from: args[1] });
      console.log(`Ecosystem snapshot refreshed: support ${snapshot.supportUrl}, contact ${snapshot.supportEmail}`);
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
