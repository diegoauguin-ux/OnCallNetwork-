import { NextRequest, NextResponse } from "next/server";
import { checkAirtableAccess, writeAirtableRecord } from "@/lib/airtable";
import { listQueuedLeads, removeQueuedLead } from "@/lib/lead-queue";
import { sendAirtableAlert } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Daily (see vercel.json): 1) verifies the Airtable token, 2) replays leads that
 * failed to save, 3) emails an alert when something is wrong or still pending.
 * Vercel sends "Authorization: Bearer $CRON_SECRET" automatically.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const access = await checkAirtableAccess();
  if (!access.ok) {
    await sendAirtableAlert("Airtable token invalid or unreachable", [
      "New leads are NOT being saved to your Airtable CRM. They are still emailed to hello@ and queued for retry.",
      `Detail: ${access.detail}`,
      "Fix: create a new Airtable personal access token (data.records:read and data.records:write on the OCN base), update it in Vercel env vars (AIRTABLE_ACCESS_TOKEN / AIRTABLE_API_KEY) and redeploy. Queued leads are replayed automatically at the next run.",
    ]);
    return NextResponse.json({ success: false, airtable: access.detail }, { status: 200 });
  }

  const queued = await listQueuedLeads();
  let saved = 0;
  const failures: string[] = [];
  for (const { url, lead } of queued) {
    try {
      await writeAirtableRecord({ tableName: lead.tableName, fields: lead.fields as never, optionalFields: lead.optionalFields, skipQueue: true });
      await removeQueuedLead(url);
      saved++;
    } catch (error) {
      failures.push(`${lead.tableName} (${lead.failedAt}): ${error instanceof Error ? error.message.slice(0, 150) : "error"}`);
    }
  }

  if (failures.length) {
    await sendAirtableAlert(`${failures.length} lead(s) still not saved to Airtable`, failures);
  }
  return NextResponse.json({ success: true, queued: queued.length, saved, failed: failures.length });
}
