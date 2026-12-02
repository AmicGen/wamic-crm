import crypto from 'node:crypto'

/**
 * Verify the HMAC-SHA256 signature Meta attaches to webhook POSTs.
 *
 * Meta signs the raw request body with your App Secret and sends the
 * result in the `x-hub-signature-256: sha256=<hex>` header. Without
 * verification, anyone who knows our webhook URL can POST fabricated
 * status updates and drift broadcast counts arbitrarily.
 *
 * Reference:
 *   https://developers.facebook.com/docs/graph-api/webhooks/getting-started#verify-payloads
 *
 * Contract:
 *   `META_APP_SECRET` is **required**. If it's missing we fail closed —
 *   every request is rejected until the operator configures the
 *   secret. A previous version fell open with a warning log, which is
 *   unsafe for a public template: anyone who forgets the env var would
 *   be running a fully spoofable webhook.
 *
 *   It may hold **several** secrets separated by commas (issue #500).
 *   Each Meta App signs with its own secret, so one deployment that
 *   receives webhooks from WABAs living under different Meta Apps needs
 *   to accept any of them. A request is valid when its signature
 *   matches ANY configured secret; each candidate is compared in
 *   constant time. See docs/multi-waba.md.
 */

/**
 * Split `META_APP_SECRET` into its candidate secrets: comma-separated,
 * whitespace trimmed, empties dropped. Exported for tests and for
 * anything else that wants to know how many apps are configured.
 */
export function parseAppSecrets(raw: string | undefined): string[] {
  if (!raw) return []
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
}

function signatureMatches(rawBody: string, signatureHeader: string, secret: string): boolean {
  const expected =
    'sha256=' +
    crypto.createHmac('sha256', secret).update(rawBody).digest('hex')

  const a = Buffer.from(signatureHeader)
  const b = Buffer.from(expected)
  // Bail if lengths differ — timingSafeEqual throws otherwise.
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

export function verifyMetaWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
): boolean {
  return verifyMetaWebhookSignatureWithSecrets(rawBody, signatureHeader, [])
}

/**
 * Verify X-Hub-Signature-256 against the platform `META_APP_SECRET` env var(s)
 * plus any workspace-specific `extraSecrets` decrypted from `whatsapp_config`.
 * Always fails closed when no candidate secrets are available.
 */
export function verifyMetaWebhookSignatureWithSecrets(
  rawBody: string,
  signatureHeader: string | null,
  extraSecrets: string[],
): boolean {
  const secrets = [
    ...parseAppSecrets(process.env.META_APP_SECRET),
    ...extraSecrets.map((s) => s.trim()).filter((s) => s.length > 0),
  ]
  if (secrets.length === 0) {
    console.error(
      '[webhook] META_APP_SECRET is not set and no workspace app_secret matched — rejecting request.',
    )
    return false
  }

  if (!signatureHeader) return false
  if (!signatureHeader.startsWith('sha256=')) return false

  let ok = false
  for (const secret of secrets) {
    if (signatureMatches(rawBody, signatureHeader, secret)) ok = true
  }
  return ok
}

/**
 * Extract `phone_number_id` and `waba_id` candidates from a raw Meta webhook
 * payload so the webhook handler can look up workspace-level `app_secret` rows
 * without trusting unverified fields for anything other than secret lookup.
 */
export function extractMetaRoutingIds(rawBody: string): {
  phoneNumberIds: string[]
  wabaIds: string[]
} {
  const phoneSet = new Set<string>()
  const wabaSet = new Set<string>()
  try {
    const parsed = JSON.parse(rawBody) as {
      entry?: Array<{
        id?: unknown
        changes?: Array<{
          value?: { metadata?: { phone_number_id?: unknown } }
        }>
      }>
    }
    if (!Array.isArray(parsed?.entry)) {
      return { phoneNumberIds: [], wabaIds: [] }
    }
    for (const entry of parsed.entry) {
      if (typeof entry?.id === 'string' && /^\d+$/.test(entry.id)) {
        wabaSet.add(entry.id)
      }
      if (Array.isArray(entry?.changes)) {
        for (const change of entry.changes) {
          const pid = change?.value?.metadata?.phone_number_id
          if (typeof pid === 'string' && /^\d+$/.test(pid)) {
            phoneSet.add(pid)
          }
        }
      }
    }
  } catch {
    // Malformed JSON is rejected later; return empty routing sets.
  }
  return {
    phoneNumberIds: Array.from(phoneSet),
    wabaIds: Array.from(wabaSet),
  }
}

export function verifyTokenMatches(stored: string, presented: string): boolean {
  const a = crypto.createHash('sha256').update(stored).digest()
  const b = crypto.createHash('sha256').update(presented).digest()
  return crypto.timingSafeEqual(a, b)
}
