/**
 * Airtable API integration for OnCallNetwork
 * Env vars required: AIRTABLE_ACCESS_TOKEN (or AIRTABLE_API_KEY), AIRTABLE_BASE_ID
 */

import { enqueueLead } from "@/lib/lead-queue";

type AirtableAttachment = { url: string };
type AirtableFieldValue =
  | string
  | number
  | boolean
  | AirtableAttachment[]
  | null;
type AirtableFields = Record<string, AirtableFieldValue>;

// Neutralise spreadsheet formula injection: Airtable data gets exported to CSV/Excel,
// where a value starting with = + - @ can execute as a formula.
function sanitizeFields(fields: AirtableFields): AirtableFields {
  const out: AirtableFields = {};
  for (const [k, v] of Object.entries(fields)) {
    out[k] = typeof v === "string" && /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  }
  return out;
}

type WriteParams = {
  tableName: string;
  fields: AirtableFields;
  optionalFields?: string[];
  /** Set by the retry cron so a failed replay is not queued twice. */
  skipQueue?: boolean;
};

/**
 * Writes a record. If Airtable rejects it (bad token, outage, wrong field), the
 * lead is parked in the failed-leads queue and the error is re-thrown so the
 * calling route keeps its existing fallback (email notice).
 */
export async function writeAirtableRecord(params: WriteParams): Promise<{ id: string }> {
  try {
    return await writeOnce(params);
  } catch (error) {
    if (!params.skipQueue) {
      await enqueueLead({
        tableName: params.tableName,
        fields: params.fields,
        failedAt: new Date().toISOString(),
        error: error instanceof Error ? error.message.slice(0, 300) : "unknown error",
      });
    }
    throw error;
  }
}

/** Cheap read used by the daily cron to detect an invalid or revoked token. */
export async function checkAirtableAccess(): Promise<{ ok: boolean; detail: string }> {
  const apiKey = process.env.AIRTABLE_ACCESS_TOKEN ?? process.env.AIRTABLE_API_KEY;
  const baseId = process.env.AIRTABLE_BASE_ID;
  const table = process.env.AIRTABLE_DJ_TABLE?.trim() || "Candidate Applications";
  if (!apiKey || !baseId) return { ok: false, detail: "AIRTABLE token or AIRTABLE_BASE_ID is not set" };
  try {
    const res = await fetch(
      `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(table)}?maxRecords=1`,
      { headers: { Authorization: `Bearer ${apiKey}` } }
    );
    if (res.ok) return { ok: true, detail: "ok" };
    const body = await res.text();
    return { ok: false, detail: `${res.status} ${body.slice(0, 200)}` };
  } catch (error) {
    return { ok: false, detail: error instanceof Error ? error.message : "network error" };
  }
}

async function writeOnce(params: WriteParams): Promise<{ id: string }> {
  const apiKey =
    process.env.AIRTABLE_ACCESS_TOKEN ?? process.env.AIRTABLE_API_KEY;
  const baseId = process.env.AIRTABLE_BASE_ID;

  if (!apiKey || !baseId) {
    throw new Error(
      "Missing Airtable config: AIRTABLE_ACCESS_TOKEN and AIRTABLE_BASE_ID must be set"
    );
  }

  const url = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(
    params.tableName
  )}`;

  async function send(fields: AirtableFields) {
    return fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ records: [{ fields: sanitizeFields(fields) }], typecast: true }),
    });
  }

  let response = await send(params.fields);

  if (!response.ok && params.optionalFields && params.optionalFields.length) {
    const errorBody = await response.clone().text();
    const mentionsUnknownField = /UNKNOWN_FIELD_NAME|Unknown field name/i.test(
      errorBody
    );
    if (mentionsUnknownField) {
      const fallback: AirtableFields = { ...params.fields };
      for (const f of params.optionalFields) delete fallback[f];
      response = await send(fallback);
    }
  }

  if (!response.ok) {
    const errorBody = await response.text();
    let errorMessage = `Airtable API error: ${response.status} ${response.statusText}`;
    try {
      const parsed = JSON.parse(errorBody);
      errorMessage = parsed.error?.message ?? errorMessage;
    } catch {
      if (errorBody) errorMessage += ` — ${errorBody}`;
    }
    throw new Error(errorMessage);
  }

  const result = (await response.json()) as {
    records: Array<{ id: string }>;
  };

  if (!result.records?.[0]?.id) {
    throw new Error("Unexpected Airtable response: no record ID returned");
  }

  return { id: result.records[0].id };
}

export interface VenueRecord {
  venueName: string;
  contactPerson: string;
  email: string;
  phone: string;
  serviceType?: string;
  suburb?: string;
  positionsNeeded?: string;
  immediateNeed?: string;
  additionalNotes?: string;
  consentTimestamp?: string;
}

export async function createVenueRecord(
  data: VenueRecord
): Promise<{ id: string }> {
  const tableName = process.env.AIRTABLE_VENUES_TABLE_NAME ?? "Venues";

  const fields: AirtableFields = {
    "Venue Name": data.venueName,
    "Contact Person": data.contactPerson,
    Email: data.email,
    Phone: data.phone,
  };

  if (data.serviceType) fields["Service Type"] = data.serviceType;
  if (data.suburb) fields["Suburb"] = data.suburb;
  if (data.positionsNeeded) fields["Positions Usually Needed"] = data.positionsNeeded;
  if (data.immediateNeed) fields["Immediate Need"] = data.immediateNeed;
  if (data.additionalNotes) fields["Notes"] = data.additionalNotes;
  if (data.consentTimestamp) fields["Consent Timestamp"] = data.consentTimestamp;

  return writeAirtableRecord({
    tableName,
    fields,
    optionalFields: ["Consent Timestamp"],
  });
}

export interface WorkerRecord {
  fullName: string;
  email: string;
  phone: string;
  role: string;
  workExperience: number;
  hasRSA: string;
  suburb: string;
  availability: string;
  additionalNotes?: string;
}

export async function createWorkerRecord(
  data: WorkerRecord
): Promise<{ id: string }> {
  const tableName =
    process.env.AIRTABLE_WORKERS_TABLE_NAME ??
    process.env.AIRTABLE_CANDIDATE_TABLE ??
    process.env.AIRTABLE_CANDIDATE_APPLICATIONS_TABLE_NAME ??
    "Candidate Applications";

  const fields: AirtableFields = {
    "Full Name": data.fullName,
    Email: data.email,
    Phone: data.phone,
    Role: data.role,
    "Work Experience (years)": data.workExperience,
    "Has RSA": data.hasRSA,
    Suburb: data.suburb,
    Availability: data.availability,
  };

  if (data.additionalNotes) fields["Notes"] = data.additionalNotes;

  return writeAirtableRecord({ tableName, fields });
}

export interface CandidateApplicationRecord {
  fullName: string;
  email: string;
  phone: string;
  suburb: string;
  roleApplyingFor: string;
  yearsInAustralia: number;
  currentVenue: string;
  hasRSA: boolean;
  hasRCG: boolean;
  hasFoodSafety: boolean;
  hasFirstAid: boolean;
  availability: string;
  preferredZones: string;
  employmentType: string;
  briefIntro: string;
  registrationDate: string;
  status: string;
  cvAttachment?: AirtableAttachment[];
  rsaCertificateAttachment?: AirtableAttachment[];
}

export async function createCandidateApplicationRecord(
  record: CandidateApplicationRecord
): Promise<{ id: string }> {
  const tableName =
    process.env.AIRTABLE_CANDIDATE_APPLICATIONS_TABLE_NAME ??
    "Candidate Applications";

  const fields: AirtableFields = {
    "Full Name": record.fullName,
    "Email": record.email,
    "Phone": record.phone,
    "Primary role": record.roleApplyingFor,
    "Has RSA": record.hasRSA,
    "RCG": record.hasRCG,
    "Food Safety": record.hasFoodSafety,
    "First Aid": record.hasFirstAid,
    "Status": "New Application",
    "CV": record.cvAttachment ?? null,
    "RSA Certificate file": record.rsaCertificateAttachment ?? null,
  };
  // Optional answers are only written when the applicant provided them.
  if (record.suburb) fields["Suburb"] = record.suburb;
  if (record.yearsInAustralia) fields["Work Experience (years)"] = record.yearsInAustralia;
  if (record.currentVenue) fields["Venues"] = record.currentVenue;
  if (record.availability) fields["Availability"] = record.availability;
  if (record.preferredZones) fields["Sydney zones"] = record.preferredZones;
  if (record.employmentType) fields["Shifts preferences"] = record.employmentType;
  if (record.briefIntro) fields["Experience description"] = record.briefIntro;

  return writeAirtableRecord({
    tableName,
    fields,
  });
}

export interface DjEnquiryRecord {
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  eventType: string;
  eventDate: string;
  venueAndSuburb: string;
  startTime?: string;
  endTime?: string;
  guests?: number;
  venueHasSoundSystem: "Yes" | "No" | "Not sure";
  packageName: string;
  message?: string;
  needsPaRental: boolean;
  zoneGuess: "A" | "B" | "C" | "Check";
  sourcePage: string;
}

/**
 * DJ / event entertainment enquiries go to their OWN table. There is
 * deliberately no fallback to any other table: if AIRTABLE_DJ_TABLE is missing
 * this throws, so enquiries can never mix with candidate or venue data.
 */
export async function createDjEnquiryRecord(
  data: DjEnquiryRecord
): Promise<{ id: string }> {
  const tableName = process.env.AIRTABLE_DJ_TABLE;
  if (!tableName || !tableName.trim()) {
    throw new Error("AIRTABLE_DJ_TABLE is not set");
  }

  const fields: AirtableFields = {
    "Full name": data.fullName,
    Email: data.email,
    "Event type": data.eventType,
    "Event date": data.eventDate,
    "Venue and suburb": data.venueAndSuburb,
    "Venue has sound system": data.venueHasSoundSystem,
    Package: data.packageName,
    "Needs PA rental": data.needsPaRental,
    "Zone guess": data.zoneGuess,
    "Source page": data.sourcePage,
    Status: "New",
  };
  if (data.phone) fields["Phone"] = data.phone;
  if (data.company) fields["Company"] = data.company;
  if (data.startTime) fields["Start time"] = data.startTime;
  if (data.endTime) fields["End time"] = data.endTime;
  if (typeof data.guests === "number") fields["Guests"] = data.guests;
  if (data.message) fields["Message"] = data.message;

  return writeAirtableRecord({ tableName: tableName.trim(), fields });
}

/** Best-effort note on an existing DJ enquiry (used to record email delivery problems). */
export async function appendDjEnquiryNote(recordId: string, note: string): Promise<void> {
  const apiKey = process.env.AIRTABLE_ACCESS_TOKEN ?? process.env.AIRTABLE_API_KEY;
  const baseId = process.env.AIRTABLE_BASE_ID;
  const tableName = process.env.AIRTABLE_DJ_TABLE?.trim();
  if (!apiKey || !baseId || !tableName) return;
  try {
    await fetch(`https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableName)}/${recordId}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ fields: { Notes: note }, typecast: true }),
    });
  } catch (error) {
    console.error("[dj-enquiry] could not write note", error);
  }
}
