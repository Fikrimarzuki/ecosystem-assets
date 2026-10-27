import type { PublicShowcase } from './catalog'
import { ecosystemLinks } from './ecosystem'

/** The shared public support address from ecosystem-config (build-time snapshot); null when unavailable. */
export const publicContactEmail: string | null = ecosystemLinks?.supportEmail ?? null

export function requestAssetHref(showcase: PublicShowcase, email = publicContactEmail): string | null {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null
  const subject = `Asset request: ${showcase.title}`
  const body = `Hello,\n\nI would like to request access to the public showcase "${showcase.title}" (${showcase.id}).\n\nIntended use:\n\nThank you.`
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
