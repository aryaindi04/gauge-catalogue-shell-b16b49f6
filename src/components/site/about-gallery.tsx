import * as React from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AboutGalleryItem } from "@/data/about-gallery";

const AUTOPLAY_MS = 5000;

function Frame({
  item,
  aspect,
  eyebrow,
  hideCard,
}: {
  item: AboutGalleryItem;
  aspect: string;
  eyebrow?: string;
  hideCard?: boolean;
}) {
  return (
    <figure
      className={`relative flex ${aspect} w-full flex-col justify-end overflow-hidden rounded-lg border border-border bg-muted/40`}
    >
      {item.image ? (
        <img
          src={item.image}
          alt={`${item.label} — ${item.note}`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <span className="absolute inset-0 grid place-items-center" aria-hidden="true">
          <ImageIcon className="h-8 w-8 text-muted-foreground/50" />
        </span>
      )}
      {!hideCard && (
        <figcaption className="relative z-10 m-2 sm:m-3 rounded-md border border-border/60 bg-background/85 px-3 py-2 sm:px-4 sm:py-3 backdrop-blur-sm">
          {eyebrow ? (
            <span className="block text-[11px] uppercase tracking-wide text-muted-foreground">
              {eyebrow}
            </span>
          ) : null}
          <span className="block text-xs sm:text-sm font-bold">{item.label}</span>
          <span className="block text-[10px] sm:text-xs text-muted-foreground">{item.note}</span>
        </figcaption>
      )}
    </figure>
  );
}

export function AboutGallery({ items }: { items: AboutGalleryItem[] }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start" });
  const [selected, setSelected] = React.useState(0);
  const [timerKey, setTimerKey] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);

  React.useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap());
    onSelect();
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  const timeRemainingRef = React.useRef(AUTOPLAY_MS);
  const lastTickRef = React.useRef(Date.now());

  React.useEffect(() => {
    if (!emblaApi) return;

    let timeout: number;

    if (isPaused) {
      const elapsed = Date.now() - lastTickRef.current;
      timeRemainingRef.current = Math.max(0, timeRemainingRef.current - elapsed);
    } else {
      lastTickRef.current = Date.now();
      const tick = () => {
        emblaApi.scrollNext();
        timeRemainingRef.current = AUTOPLAY_MS;
        lastTickRef.current = Date.now();
        timeout = window.setTimeout(tick, AUTOPLAY_MS);
      };
      timeout = window.setTimeout(tick, timeRemainingRef.current);
    }

    return () => window.clearTimeout(timeout);
  }, [emblaApi, isPaused, timerKey]);

  const goTo = (action: () => void) => {
    action();
    timeRemainingRef.current = AUTOPLAY_MS;
    setTimerKey((k) => k + 1);
  };

  if (items.length === 0) return null;

  return (
    <section aria-label="Gauge16 gallery" className="container-page overflow-hidden pt-10">
      <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <div
            className="relative"
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setIsPaused(true);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") setIsPaused(false);
            }}
            onPointerDown={() => setIsPaused(true)}
            onPointerUp={(e) => {
              if (e.pointerType !== "mouse") {
                timeRemainingRef.current = AUTOPLAY_MS;
              }
              setIsPaused(false);
            }}
            onPointerCancel={(e) => {
              if (e.pointerType !== "mouse") {
                timeRemainingRef.current = AUTOPLAY_MS;
              }
              setIsPaused(false);
            }}
          >
            <div className="overflow-hidden" ref={emblaRef}>
              <div className="flex touch-pan-y">
                {items.map((item, index) => (
                  <div key={item.id} className="min-w-0 shrink-0 grow-0 basis-full pr-0">
                    <Frame
                      item={item}
                      aspect="h-[220px] sm:h-[280px] lg:h-[340px]"
                      hideCard={index === 0}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="pointer-events-none absolute inset-y-0 left-0 right-0 flex items-center justify-between px-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Previous image"
                onClick={() => goTo(() => emblaApi?.scrollPrev())}
                className="pointer-events-auto h-9 w-9 rounded-full bg-background/90"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Next image"
                onClick={() => goTo(() => emblaApi?.scrollNext())}
                className="pointer-events-auto h-9 w-9 rounded-full bg-background/90"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            {items.map((item, index) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Show ${item.label}`}
                aria-current={index === selected}
                onClick={() => goTo(() => emblaApi?.scrollTo(index))}
                className={`h-1.5 rounded-full transition-all ${
                  index === selected ? "w-7 bg-foreground" : "w-3 bg-border"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="hidden lg:block" aria-hidden="true">
          <Frame
            item={items[(selected + 1) % items.length]!}
            aspect="h-[340px]"
            eyebrow="Up next"
          />
        </div>
      </div>
    </section>
  );
}
