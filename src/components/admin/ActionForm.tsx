"use client";

import { useActionState } from "react";
import type { ActionState } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

type Action = (s: ActionState, fd: FormData) => Promise<ActionState>;

export function ActionForm({ action, children, className, submit = "Save", disabled, inline, confirm }: { action: Action; children: React.ReactNode; className?: string; submit?: string; disabled?: boolean; inline?: boolean; confirm?: string }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form
      action={formAction}
      className={className}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {children}
      <div className={cn("flex items-center gap-4", inline ? "" : "mt-6")}>
        <button type="submit" disabled={pending || disabled} className="inline-flex min-h-10 items-center bg-forest px-5 text-xs font-semibold uppercase tracking-[0.14em] text-ivory transition-colors hover:bg-evergreen disabled:opacity-40">
          {pending ? "Saving…" : submit}
        </button>
        <span role="status" className={cn("text-sm", state.error ? "text-[#9a3b2c]" : "text-forest")}>
          {state.error ?? state.message ?? ""}
        </span>
      </div>
    </form>
  );
}
