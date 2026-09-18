import { ExternalLink, Play } from "lucide-react";
import type { InstagramReel } from "@/lib/types";

export function ReelCard({ reel }: { reel: InstagramReel }) {
  return (
    <article
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-card transition-colors hover:border-accent"
    >
      <div className="relative aspect-[9/16] overflow-hidden bg-muted">
        <img
          src={reel.thumbnail}
          alt={reel.caption ?? "Instagram reel placeholder"}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div
          className="absolute inset-0 grid place-items-center bg-foreground/25 pointer-events-none"
        >
          <a
            href={reel.url}
            target="_blank"
            rel="noreferrer noopener"
            className="group/btn grid h-12 w-12 place-items-center rounded-full bg-white hover:bg-[#FFC300] hover:scale-[1.05] transition-all duration-200 ease-out pointer-events-auto"
            aria-label="Play Reel on Instagram"
          >
            <Play className="h-5 w-5 text-[#000814]" />
          </a>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        {reel.caption ? (
          <p className="text-sm leading-snug text-muted-foreground">{reel.caption}</p>
        ) : null}
        <a
          href={reel.url}
          target="_blank"
          rel="noreferrer noopener"
          className="mt-auto inline-flex w-fit items-center gap-1.5 text-sm font-semibold group-hover:underline"
        >
          Watch on Instagram
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
