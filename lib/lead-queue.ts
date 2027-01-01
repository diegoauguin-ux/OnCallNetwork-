import { put, list, del } from "@vercel/blob";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";

/**
 * Safety net for form submissions: when Airtable rejects a write (expired token,
 * outage, wrong field), the record is parked here and replayed by
 * /api/cron/airtable-sync. Payloads are AES-256-GCM encrypted (key derived from
 * CRON_SECRET) because Blob URLs are public-but-unguessable; no readable PII is stored.
 */
const PREFIX = "failed-leads/";

export type QueuedLead = {
  tableName: string;
  fields: Record<string, unknown>;
  /** Fields Airtable may not have; dropped on retry. */
  optionalFields?: string[];
  failedAt: string;
  error: string;
};

function getKey(): Buffer | null {
  // Falls back to the Blob token so leads are still queued if CRON_SECRET is missing.
  const secret = process.env.CRON_SECRET || process.env.BLOB_READ_WRITE_TOKEN;
  return secret ? createHash("sha256").update(secret).digest() : null;
}

function encrypt(lead: QueuedLead, key: Buffer): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const enc = Buffer.concat([cipher.update(JSON.stringify(lead), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), enc]).toString("base64");
}

function decrypt(payload: string, key: Buffer): QueuedLead {
  const buf = Buffer.from(payload, "base64");
  const decipher = createDecipheriv("aes-256-gcm", key, buf.subarray(0, 12));
  decipher.setAuthTag(buf.subarray(12, 28));
  const dec = Buffer.concat([decipher.update(buf.subarray(28)), decipher.final()]);
  return JSON.parse(dec.toString("utf8")) as QueuedLead;
}

/** Best-effort: never throws. Returns true when the lead was parked. */
export async function enqueueLead(lead: QueuedLead): Promise<boolean> {
  const key = getKey();
  if (!key || !process.env.BLOB_READ_WRITE_TOKEN) {
    console.error("[lead-queue] BLOB_READ_WRITE_TOKEN missing; lead NOT queued");
    return false;
  }
  try {
    await put(`${PREFIX}${Date.now()}.txt`, encrypt(lead, key), {
      access: "public",
      addRandomSuffix: true,
      contentType: "text/plain",
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    return true;
  } catch (error) {
    console.error("[lead-queue] enqueue failed", error);
    return false;
  }
}

export async function listQueuedLeads(): Promise<Array<{ url: string; lead: QueuedLead }>> {
  const key = getKey();
  if (!key) return [];
  const out: Array<{ url: string; lead: QueuedLead }> = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: PREFIX, cursor, token: process.env.BLOB_READ_WRITE_TOKEN });
    for (const blob of page.blobs) {
      try {
        const res = await fetch(blob.url);
        if (!res.ok) continue;
        out.push({ url: blob.url, lead: decrypt(await res.text(), key) });
      } catch (error) {
        console.error("[lead-queue] could not read", blob.pathname, error);
      }
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out;
}

export async function removeQueuedLead(url: string): Promise<void> {
  await del(url, { token: process.env.BLOB_READ_WRITE_TOKEN });
}
