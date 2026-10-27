// EA6 owner approval helper. Moves curated proposals from catalog/proposals.json into the
// publication authority (catalog/publications.json) only when the owner explicitly asserts
// verified rights. It re-hashes every preview, refuses changed bytes, never adds downloads,
// and reverts both files if catalog validation reports any error.
//
//   pnpm catalog:approve <projectId/slug>... --by "<owner>" --rights-verified [--on YYYY-MM-DD]
//                       [--third-party-cleared] [--dry-run]
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateCatalog, normalizePath } from './lib/catalog.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = name => args.includes(name);
const option = name => { const index = args.indexOf(name); return index >= 0 ? args[index + 1] : undefined; };
const ids = args.filter((value, index) => !value.startsWith('--') && !['--by', '--on'].includes(args[index - 1]));
const today = new Date(); const pad = n => String(n).padStart(2, '0');
const approvedBy = option('--by')?.trim();
const approvedOn = option('--on') || `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

function fail(message) { console.error(`approve-showcase: ${message}`); process.exit(1); }
if (!ids.length) fail('name at least one proposal, e.g. cv/icon');
if (!approvedBy) fail('--by "<owner>" is required');
if (!flag('--rights-verified')) fail('--rights-verified is required: confirm you have checked ownership, provenance and licence for every preview');
if (!/^\d{4}-\d{2}-\d{2}$/.test(approvedOn)) fail('--on must be YYYY-MM-DD');

const proposalsPath = join(root, 'catalog/proposals.json');
const publicationsPath = join(root, 'catalog/publications.json');
const proposalsText = readFileSync(proposalsPath, 'utf8');
const publicationsText = readFileSync(publicationsPath, 'utf8');
const proposals = JSON.parse(proposalsText);
const publications = JSON.parse(publicationsText);
publications.showcases ??= [];

const existing = new Set(publications.showcases.map(entry => `${entry.projectId}/${entry.slug}`));
const approving = new Set(ids);
const approval = (sha256) => ({ sha256, rightsStatus: 'verified', approvedBy, approvedOn });

for (const id of ids) {
  const proposal = proposals.proposals.find(item => `${item.projectId}/${item.slug}` === id);
  if (!proposal) fail(`no proposal named ${id}`);
  if (existing.has(id)) fail(`${id} is already in publications.json`);
  if (/^BLOCKED/.test(proposal.curation?.rights || '') && !flag('--third-party-cleared')) fail(`${id} is blocked pending third-party rights (${proposal.curation.rights}). Pass --third-party-cleared only after confirming them.`);
  const media = proposal.media.map(item => {
    const bytes = readFileSync(join(root, normalizePath(item.assetId.slice('file:'.length))));
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    if (sha256 !== item.sha256 || bytes.length !== item.bytes) fail(`${id}: ${item.key} changed since it was proposed; review the new bytes and update the proposal`);
    return { key: item.key, assetId: item.assetId, ...(item.caption && { caption: item.caption }), approval: approval(sha256) };
  });
  const related = (proposal.relatedShowcaseIds || []).filter(other => existing.has(other) || approving.has(other));
  const { curation, media: _media, relatedShowcaseIds: _related, downloads: _downloads, ...entry } = proposal;
  publications.showcases.push({ ...entry, showcaseApproval: { approvedBy, approvedOn }, media, ...(related.length && { relatedShowcaseIds: related }), downloads: [] });
  if (curation?.cautions?.length) console.warn(`${id} cautions:\n  - ${curation.cautions.join('\n  - ')}`);
}
proposals.proposals = proposals.proposals.filter(item => !approving.has(`${item.projectId}/${item.slug}`));

const result = generateCatalog(root, { publications });
const errors = result.validation.issues.filter(item => item.severity === 'error');
if (errors.length) fail(`catalog validation failed; nothing was written:\n${errors.map(item => `  ${item.code} ${item.path}: ${item.message}`).join('\n')}`);
if (flag('--dry-run')) { console.log(`Dry run: ${ids.length} showcase(s) would publish (${result.publicCatalog.showcases.length} public in total). Nothing written.`); process.exit(0); }
writeFileSync(publicationsPath, JSON.stringify(publications, null, 2) + '\n');
writeFileSync(proposalsPath, JSON.stringify(proposals, null, 2) + '\n');
console.log(`Approved ${ids.join(', ')} as showcase-only entries (no downloads). Public showcases: ${result.publicCatalog.showcases.length}. Review catalog-output after pnpm catalog:build.`);
