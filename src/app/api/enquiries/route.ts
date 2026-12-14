import { NextResponse, type NextRequest } from "next/server";
import { enquirySchema, generateEnquiryId, type Enquiry } from "@/lib/enquiry-schema";
import { getStore, StoreUnavailableError } from "@/lib/store";
import { notifyNewEnquiry } from "@/lib/notify";
import { getService } from "@/content/services";

export const runtime = "nodejs";

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 8;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return NextResponse.json({ ok: false, error: "Too many enquiries in a short time. Please try again shortly." }, { status: 429 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Please check the highlighted fields.", issues: parsed.error.flatten().fieldErrors }, { status: 422 });
  }
  const data = parsed.data;
  if (data.company_website) return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  if (data.services.some((s) => !getService(s.slug))) return NextResponse.json({ ok: false, error: "Unknown service selected." }, { status: 422 });

  const now = new Date();
  const { company_website: _hp, ...rest } = data;
  void _hp;
  const enquiry: Enquiry = { ...rest, id: generateEnquiryId(now), createdAt: now.toISOString(), updatedAt: now.toISOString(), status: "New", consent: true, notes: [] };

  try {
    const store = getStore();
    // A repeated submission of the same enquiry (double click, retry) returns the original reference.
    if (enquiry.clientToken) {
      const existing = await store.findByClientToken(enquiry.clientToken);
      if (existing) return NextResponse.json({ ok: true, id: existing.id, duplicate: true }, { status: 200 });
    }
    try {
      await store.createEnquiry(enquiry);
    } catch (err) {
      const existing = enquiry.clientToken ? await store.findByClientToken(enquiry.clientToken).catch(() => null) : null;
      if (existing) return NextResponse.json({ ok: true, id: existing.id, duplicate: true }, { status: 200 });
      throw err;
    }
  } catch (err) {
    if (err instanceof StoreUnavailableError) {
      console.error("[enquiries]", err.message);
      return NextResponse.json({ ok: false, error: "Our enquiry system is temporarily unavailable. Please contact us directly." }, { status: 503 });
    }
    console.error("[enquiries] store error", err);
    return NextResponse.json({ ok: false, error: "We could not save your enquiry. Please try again." }, { status: 500 });
  }

  const notified = await notifyNewEnquiry(enquiry);
  return NextResponse.json({ ok: true, id: enquiry.id, notified: notified.email || notified.webhook }, { status: 201 });
}
