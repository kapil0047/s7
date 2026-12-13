import Image from "next/image";
import { images, type ImageKey } from "@/content/images";
import { cn } from "@/lib/utils";

type Props = {
  k: ImageKey;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  preload?: boolean;
  alt?: string;
  parallax?: number;
  mask?: boolean;
  quality?: number;
  position?: string;
};

/** Fill-mode image inside a positioned frame. Square corners, optional scroll parallax / mask reveal. */
export function Photo({ k, sizes = "100vw", className, imgClassName, preload, alt, parallax, mask, quality, position }: Props) {
  const a = images[k];
  return (
    <div className={cn(/(^|\s)(absolute|fixed|sticky)(\s|$)/.test(className ?? "") ? "" : "relative", "overflow-hidden bg-sand", className)} data-mask={mask ? "" : undefined}>
      <div className="absolute inset-0" data-parallax={parallax ?? undefined} style={parallax ? { top: "-8%", bottom: "-8%" } : undefined}>
        <Image
          src={a.src}
          alt={alt ?? a.alt}
          fill
          sizes={sizes}
          preload={preload}
          fetchPriority={preload ? "high" : undefined}
          quality={quality ?? 75}
          className={cn("object-cover", imgClassName)}
          style={position ? { objectPosition: position } : undefined}
        />
      </div>
    </div>
  );
}
