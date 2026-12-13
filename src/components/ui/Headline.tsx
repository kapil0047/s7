import { Fragment, type ElementType } from "react";
import { cn } from "@/lib/utils";

/** Renders copy with intentional line breaks (\n) and *italic accents*, wrapped for line-reveal animation. */
export function richText(text: string) {
  return text.split(/(\*[^*]+\*)/g).map((part, i) =>
    part.startsWith("*") && part.endsWith("*") ? (
      <em key={i} className="italic">
        {part.slice(1, -1)}
      </em>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

export function Headline({ text, as: Tag = "h2", className, animate = true }: { text: string; as?: ElementType; className?: string; animate?: boolean }) {
  const lines = text.split("\n");
  return (
    <Tag className={cn(className)} data-lines={animate ? "" : undefined}>
      {lines.map((line, i) => (
        <span key={i} className="reveal-line">
          <span>{richText(line)}</span>
        </span>
      ))}
    </Tag>
  );
}

export function Label({ children, className, index }: { children: React.ReactNode; className?: string; index?: string }) {
  return (
    <p className={cn("t-label flex items-center gap-4", className)} data-reveal="fade">
      {index && <span className="text-champagne">{index}</span>}
      {index && <span aria-hidden className="h-px w-8 bg-current opacity-40" />}
      <span>{children}</span>
    </p>
  );
}
