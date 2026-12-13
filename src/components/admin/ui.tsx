import type { EnquiryStatus } from "@/lib/enquiry-schema";
import { cn } from "@/lib/utils";

export function PageTitle({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="font-display text-[2.4rem] leading-tight text-forest">{title}</h1>
        {sub && <p className="mt-1 text-olive">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

const tone: Record<EnquiryStatus, string> = {
  New: "bg-forest text-ivory",
  Contacted: "bg-champagne/30 text-charcoal",
  "Follow-up": "bg-[#e9dcc0] text-charcoal",
  "Quotation Sent": "bg-[#d9e3dc] text-forest",
  Confirmed: "bg-[#c9dccf] text-forest",
  Completed: "bg-ivory text-olive border border-line",
  Cancelled: "bg-[#efd9d3] text-[#7a2f22]",
};
export const StatusBadge = ({ s }: { s: EnquiryStatus }) => <span className={cn("inline-block whitespace-nowrap px-2 py-0.5 text-[0.72rem] font-semibold uppercase tracking-[0.08em]", tone[s])}>{s}</span>;

export const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={cn("border border-line bg-ivory p-6", className)}>{children}</div>;

export const inputCls = "w-full border border-line bg-white px-3 py-2 text-[0.95rem] focus:border-forest focus:outline-none";
export const labelCls = "mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-olive";

export const fmtDate = (iso: string) => (iso ? new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : "—");
