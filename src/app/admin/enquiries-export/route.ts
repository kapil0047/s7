import { NextResponse, type NextRequest } from "next/server";
import { getAdmin } from "@/lib/auth";
import { getStore } from "@/lib/store";
import type { EnquiryStatus } from "@/lib/enquiry-schema";
import { getService } from "@/content/services";

export const dynamic = "force-dynamic";

const cell = (v: unknown) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // neutralise spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(req: NextRequest) {
  if (!(await getAdmin())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const p = req.nextUrl.searchParams;
  const list = await getStore().listEnquiries({ q: p.get("q") ?? "", status: (p.get("status") as EnquiryStatus) || "", service: p.get("service") ?? "", from: p.get("from") ?? "", to: p.get("to") ?? "", hasDates: p.get("hasDates") === "1" });
  const head = ["Reference", "Received", "Status", "Name", "Mobile", "Email", "Preferred contact", "Services", "Sub-services", "Destination", "Date from", "Date to", "Time slot", "Adults", "Children", "Budget", "Requirements", "Source page", "Source"];
  const rows = list.map((e) => [
    e.id, e.createdAt, e.status, e.name, e.phone, e.email, e.contactMethod,
    e.services.map((s) => getService(s.slug)?.name ?? s.slug).join("; "),
    e.services.flatMap((s) => s.subServices).join("; "),
    e.destination, e.dateFrom, e.dateTo, e.timeSlot, e.adults, e.children, e.budget,
    [e.requirements, ...e.services.map((s) => s.notes)].filter(Boolean).join(" | "), e.sourcePage, e.source ?? "Website",
  ]);
  const csv = "\uFEFF" + [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
  return new NextResponse(csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="s7-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" },
  });
}
