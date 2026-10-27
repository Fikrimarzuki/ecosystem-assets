import generated from './generated/ecosystem.json'

/**
 * Public values from ecosystem-config, baked in at build time by scripts/sync-ecosystem.mjs (a committed snapshot;
 * the browser never fetches the config). Everything here is public: the Support website, the shared public support
 * email, and the Gateway. `null` when the snapshot is missing or malformed, so the app shows no contact rather than
 * inventing one. The build guard refuses to ship in that state.
 */
export interface EcosystemLinks { supportEmail: string; supportUrl: string; gatewayUrl: string }

function https(value: unknown): value is string {
  if (typeof value !== 'string' || /\s/.test(value)) return false
  try { const url = new URL(value); return url.protocol === 'https:' && url.hostname !== '' && !url.username && !url.password } catch { return false }
}

export function parseEcosystemLinks(value: unknown): EcosystemLinks | null {
  if (typeof value !== 'object' || value === null) return null
  const { available, supportEmail, supportUrl, gatewayUrl } = value as Record<string, unknown>
  if (available !== true || typeof supportEmail !== 'string' || supportEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportEmail) || !https(supportUrl) || !https(gatewayUrl)) return null
  return { supportEmail, supportUrl, gatewayUrl }
}

export const ecosystemLinks: EcosystemLinks | null = parseEcosystemLinks(generated)
