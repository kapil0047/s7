import { Button } from "@/components/ui/ArrowLink";
import { Photo } from "@/components/ui/Photo";

export default function NotFound() {
  return (
    <section className="grid min-h-[100svh] bg-forest pt-[84px] text-ivory lg:grid-cols-2">
      <div className="flex flex-col justify-center px-[var(--pad-x)] py-20">
        <p className="t-label text-champagne">404</p>
        <h1 className="t-page mt-5">This path <em className="text-champagne-soft">leads elsewhere.</em></h1>
        <p className="mt-6 max-w-md text-ivory/75">The page you were looking for has moved or no longer exists.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button href="/" variant="ivory">Return Home</Button>
          <Button href="/services" variant="ghost-light" arrow={false}>All Services</Button>
        </div>
      </div>
      <div className="relative hidden lg:block"><Photo k="palace-door" sizes="50vw" className="absolute inset-0" /></div>
    </section>
  );
}
