import Image from "next/image";

interface Props {
  src: string;
  /** Live address shown in the fake address bar, e.g. https://example.com/ */
  url?: string | null;
  alt: string;
  visitLabel: string;
  newTabLabel: string;
  priority?: boolean;
}

/** A screenshot of a live website inside a calm browser window, with a link to the real site. */
export function BrowserFrame({ src, url, alt, visitLabel, newTabLabel, priority }: Props) {
  const host = url ? new URL(url).host : null;
  return (
    <figure className="overflow-hidden rounded-[26px] border border-olive/10 bg-paper shadow-[0_24px_50px_-30px_rgba(27,38,33,0.6)]">
      <div className="flex items-center gap-2 border-b border-olive/10 bg-sand-dark px-4 py-2.5">
        <span aria-hidden="true" className="flex gap-1.5">
          <i className="h-2.5 w-2.5 rounded-full bg-terra" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#e8c25c]" />
          <i className="h-2.5 w-2.5 rounded-full bg-forest" />
        </span>
        {host && (
          <span className="ml-2 min-w-0 flex-1 truncate rounded-full bg-paper px-4 py-1 text-[0.7rem] text-muted">
            {host}
          </span>
        )}
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto inline-flex min-h-8 flex-none items-center text-[0.75rem] font-bold text-forest underline underline-offset-4"
          >
            {visitLabel} ↗<span className="sr-only"> ({newTabLabel})</span>
          </a>
        )}
      </div>
      <div className="relative aspect-[16/10] w-full bg-sage-light">
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes="(min-width: 1152px) 1080px, 100vw"
          className="object-cover object-top"
        />
      </div>
    </figure>
  );
}
