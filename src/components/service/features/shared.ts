import { getLenis } from "@/components/motion/lenis-store";
export type Img = { src: string; alt: string };
export const scrollToEnquire = () => {
  const el = document.getElementById("enquire");
  if (!el) return;
  const l = getLenis();
  if (l) l.scrollTo(el, { offset: -40, duration: 1.4 });
  else el.scrollIntoView({ behavior: "smooth" });
};
