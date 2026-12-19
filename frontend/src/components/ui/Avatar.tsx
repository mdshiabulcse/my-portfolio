import Image from "next/image";
import { initials } from "@/lib/format";

interface Props {
  name: string;
  url: string | null;
  className?: string;
  size: number;
  priority?: boolean;
}

/** Blob-shaped portrait; falls back to initials on a sage→forest gradient. */
export function Avatar({ name, url, className = "", size, priority }: Props) {
  return (
    <div
      className={`blob flex flex-none items-center justify-center overflow-hidden border-[5px] border-sand bg-gradient-to-br from-sage to-forest font-heading font-bold text-sand ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {url ? (
        <Image src={url} alt={name} width={size * 2} height={size * 2} priority={priority} className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden="true">{initials(name)}</span>
      )}
    </div>
  );
}
