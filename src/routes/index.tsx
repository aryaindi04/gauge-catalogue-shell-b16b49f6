import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { ArrowRight, Star, ChevronLeft, ChevronRight } from "lucide-react";
import heroImage from "@/assets/hero-hotelware.jpg";
import { ProductCard } from "@/components/site/product-card";
import { ReelCard } from "@/components/site/reel-card";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  type CarouselApi,
} from "@/components/ui/carousel";
import {
  fetchActiveCategories,
  fetchActiveProducts,
  fetchAllTestimonials,
} from "@/data/catalogue-db";
import { activeReels, activeCategories, activeProducts } from "@/data/catalogue";
import { useSiteSettings } from "@/lib/site-settings-context";
import type { Category, Product, Testimonial } from "@/lib/types";
import { Reveal } from "@/components/ui/reveal";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Velora Hospitality — Hotel & Restaurant Supplies (B2B)" },
      {
        name: "description",
        content:
          "Browse hotelware for hotels, resorts, restaurants and caterers: tableware, buffet equipment, linen and guest amenities. Request a quote for your requirement.",
      },
      { property: "og:title", content: "Velora Hospitality — Hotel & Restaurant Supplies" },
      {
        property: "og:description",
        content:
          "B2B hospitality supplies: tableware, buffet equipment, linen and guest amenities. Request a quote.",
      },
    ],
  }),
  component: HomePage,
});

function StarRating({ rating }: { rating?: number }) {
  const stars = Math.max(0, Math.min(5, Math.round(rating ?? 0)));
  return (
    <div className="flex gap-0.5" aria-label={`${stars} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${i < stars ? "fill-accent text-accent" : "fill-none text-border"}`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

function TestimonialCarousel({ testimonials }: { testimonials: Testimonial[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [slideCount, setSlideCount] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const timeRemainingRef = useRef(4000);
  const lastTickRef = useRef(Date.now());

  const onSelect = useCallback(() => {
    if (!api) return;
    setCurrentIndex(api.selectedScrollSnap());
    setSlideCount(api.scrollSnapList().length);
  }, [api]);

  useEffect(() => {
    if (!api) return;
    onSelect();
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api, onSelect]);

  useEffect(() => {
    if (!api) return;

    let timeout: ReturnType<typeof setTimeout>;

    if (isHovered) {
      const elapsed = Date.now() - lastTickRef.current;
      timeRemainingRef.current = Math.max(0, timeRemainingRef.current - elapsed);
    } else {
      lastTickRef.current = Date.now();
      const tick = () => {
        api.scrollNext();
        timeRemainingRef.current = 4000;
        lastTickRef.current = Date.now();
        timeout = setTimeout(tick, 4000);
      };
      timeout = setTimeout(tick, timeRemainingRef.current);
    }

    return () => clearTimeout(timeout);
  }, [api, isHovered]);

  return (
    <div
      className="relative w-full"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setIsHovered(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setIsHovered(false);
      }}
      onPointerDown={() => setIsHovered(true)}
      onPointerUp={() => setIsHovered(false)}
      onPointerCancel={() => setIsHovered(false)}
    >
      <Carousel setApi={setApi} opts={{ align: "start", loop: true }} className="w-full">
        <CarouselContent className="-ml-4 md:-ml-6">
          {testimonials.map((t) => {
            const text = t.testimonial;
            const name = t.customerName;
            const role = t.businessName;

            return (
              <CarouselItem key={t.id} className="pl-4 md:pl-6 basis-full">
                <Reveal direction="up" delay={0.4} className="h-full">
                  <div className="mx-auto flex h-full w-full max-w-[440px] flex-col rounded-[20px] bg-[#F7F7F5] p-6 sm:p-8">
                    <div className="mb-5">
                      <svg
                        width="36"
                        height="26"
                        viewBox="0 0 44 32"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M19 0H6L0 16v16h19V16H8l4-16zm25 0H31l-6 16v16h19V16H33l4-16z"
                          fill="#FFC300"
                        />
                      </svg>
                    </div>

                    <hr className="mb-6 border-t border-dashed border-gray-300" />

                    <p className="flex-1 text-[17px] sm:text-[19px] font-medium text-black leading-relaxed mb-8">
                      &ldquo;{text}&rdquo;
                    </p>

                    <footer className="mt-auto flex flex-row items-center sm:items-end justify-between gap-4">
                      <div className="min-w-0 pr-2">
                        <p className="text-base font-bold text-black">{name}</p>
                        {role && <p className="mt-1 text-xs text-gray-500">{role}</p>}
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <CarouselPrevious className="static translate-x-0 translate-y-0 h-11 w-11 border border-gray-300 bg-transparent hover:bg-gray-200 hover:text-black text-black shadow-none transition-colors" />
                        <CarouselNext className="static translate-x-0 translate-y-0 h-11 w-11 border border-gray-300 bg-transparent hover:bg-gray-200 hover:text-black text-black shadow-none transition-colors" />
                      </div>
                    </footer>
                  </div>
                </Reveal>
              </CarouselItem>
            );
          })}
        </CarouselContent>
      </Carousel>

      {/* Pagination dots (optional, keeping it if slideCount > 1) */}
      {slideCount > 1 && (
        <div className="mt-8 flex justify-center gap-2" aria-label="Carousel pagination">
          {Array.from({ length: slideCount }, (_, i) => (
            <button
              key={i}
              type="button"
              className={`h-2 rounded-full transition-all duration-300 ${
                i === currentIndex ? "w-6 bg-black" : "w-2 bg-gray-200 hover:bg-gray-300"
              }`}
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => api?.scrollTo(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function HeroCategoryCarousel({ categories }: { categories: Category[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const timeRemainingRef = useRef(3200);
  const lastTickRef = useRef(Date.now());

  const displayCategories = useMemo(() => {
    if (categories.length === 0) return [];
    let arr = [...categories];
    // Ensure enough duplicated items for a seamless infinite loop
    while (arr.length < 15) {
      arr = [...arr, ...categories];
    }
    return arr;
  }, [categories]);

  useEffect(() => {
    if (displayCategories.length === 0) return;

    let timeout: ReturnType<typeof setTimeout>;

    if (isHovered) {
      const elapsed = Date.now() - lastTickRef.current;
      timeRemainingRef.current = Math.max(0, timeRemainingRef.current - elapsed);
    } else {
      lastTickRef.current = Date.now();
      const tick = () => {
        setActiveIndex((prev) => prev + 1);
        timeRemainingRef.current = 3200;
        lastTickRef.current = Date.now();
        timeout = setTimeout(tick, 3200);
      };
      timeout = setTimeout(tick, timeRemainingRef.current);
    }

    return () => clearTimeout(timeout);
  }, [displayCategories.length, isHovered]);

  const N = displayCategories.length;

  const getCardStyle = (index: number) => {
    if (N === 0) return {};
    let distance = (index - activeIndex) % N;
    if (distance < -Math.floor(N / 2)) distance += N;
    if (distance > Math.floor(N / 2)) distance -= N;

    const absDistance = Math.abs(distance);
    const isActive = distance === 0;
    const sign = Math.sign(distance);

    // Elegant, separated 3-card layout (scaled down)
    const translateX = isActive ? 0 : sign * (95 + (absDistance - 1) * 80);
    const scale = isActive ? 1 : absDistance === 1 ? 0.75 : 0.5;
    const rotateY = isActive ? 0 : sign * 10; // Slight outward tilt

    // Only center and immediate side cards prominent
    const opacity = absDistance === 0 ? 1 : absDistance === 1 ? 0.6 : absDistance === 2 ? 0.1 : 0;
    const display = absDistance > 2 ? "none" : "block";

    return {
      transform: `translateX(calc(-50% + ${translateX}%)) scale(${scale}) rotateY(${rotateY}deg)`,
      opacity,
      display,
      zIndex: 50 - absDistance,
      transition: "all 0.8s cubic-bezier(0.25, 0.8, 0.25, 1)",
    };
  };

  const nextSlide = () => setActiveIndex((prev) => prev + 1);
  const prevSlide = () => setActiveIndex((prev) => prev - 1);

  if (categories.length === 0) return null;

  return (
    <div className="relative w-full mt-10 lg:mt-0 lg:pb-0">
      <div
        className="w-full"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
        }}
      >
        <div
          className="relative w-full h-[280px] md:h-[320px] lg:h-[420px] mx-auto max-w-[1400px]"
          style={{ perspective: "1200px" }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div
            className="absolute inset-0 flex justify-center items-center"
            style={{ transformStyle: "preserve-3d" }}
          >
            {displayCategories.map((category, index) => {
              let distance = (index - activeIndex) % N;
              if (distance < -Math.floor(N / 2)) distance += N;
              if (distance > Math.floor(N / 2)) distance -= N;
              const isActive = distance === 0;

              return (
                <div
                  key={`${category.id}-${index}`}
                  className={`absolute top-1/2 -translate-y-1/2 left-1/2 w-[220px] md:w-[240px] lg:w-[320px] h-[280px] md:h-[288px] lg:h-[384px] will-change-transform ${!isActive ? "cursor-pointer" : ""}`}
                  style={{
                    ...getCardStyle(index),
                    transformOrigin: "center center",
                  }}
                  onClick={() => {
                    if (!isActive) {
                      setActiveIndex((prev) => prev + distance);
                    }
                  }}
                >
                  {/* The Card */}
                  <div
                    className={`w-full h-full rounded-[16px] lg:rounded-[24px] bg-white overflow-hidden transition-all duration-700 flex flex-col ${isActive ? "shadow-[0_20px_50px_-12px_rgba(0,0,0,0.15)] ring-1 ring-black/5" : "shadow-lg opacity-80"}`}
                  >
                    {isActive ? (
                      <Link
                        to="/products"
                        search={{ category: category.slug }}
                        className="block w-full h-full relative group"
                      >
                        <div className="absolute inset-x-0 top-0 bottom-[96px] md:bottom-[72px] lg:bottom-[88px] overflow-hidden bg-[#f9f9f9]">
                          <img
                            src={category.image}
                            alt={category.name}
                            fetchPriority="high"
                            loading="eager"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                          <div className="absolute bottom-0 left-0 right-0 h-[25%] bg-gradient-to-t from-white to-transparent pointer-events-none" />
                        </div>
                        <div className="absolute bottom-0 inset-x-0 h-[96px] md:h-[72px] lg:h-[88px] px-4 lg:px-5 flex flex-col md:flex-row justify-center md:justify-between items-start md:items-center gap-1.5 md:gap-0 bg-white">
                          <h3 className="text-[18px] lg:text-[22px] font-extrabold text-[#000814] w-full text-left leading-tight md:truncate md:pr-3">
                            {category.name}
                          </h3>
                          <div className="group/btn shrink-0 px-4 py-2 lg:py-2.5 rounded-full bg-[#000814] text-white flex items-center gap-1.5 text-[12px] lg:text-[14px] font-bold shadow-md transition-all duration-200 ease-out hover:bg-[#FFC300] hover:text-[#000814] hover:-translate-y-0.5 hover:shadow-lg">
                            Explore{" "}
                            <ArrowRight className="w-3.5 h-3.5 lg:w-4 lg:h-4 transition-transform duration-200 ease-out group-hover/btn:translate-x-1" />
                          </div>
                        </div>
                      </Link>
                    ) : (
                      <div className="block w-full h-full relative group">
                        <div className="absolute inset-x-0 top-0 bottom-[96px] md:bottom-[72px] lg:bottom-[88px] overflow-hidden bg-[#f9f9f9]">
                          <img
                            src={category.image}
                            alt={category.name}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute bottom-0 left-0 right-0 h-[25%] bg-gradient-to-t from-white to-transparent pointer-events-none" />
                        </div>
                        <div className="absolute bottom-0 inset-x-0 h-[96px] md:h-[72px] lg:h-[88px] px-4 lg:px-5 flex flex-col md:flex-row justify-center md:justify-between items-start md:items-center gap-1.5 md:gap-0 bg-white">
                          <h3 className="text-[18px] lg:text-[22px] font-extrabold text-[#000814] w-full text-left leading-tight md:truncate md:pr-3">
                            {category.name}
                          </h3>
                          <div className="group/btn shrink-0 px-4 py-2 lg:py-2.5 rounded-full bg-[#000814] text-white flex items-center gap-1.5 text-[12px] lg:text-[14px] font-bold shadow-md transition-all duration-200 ease-out hover:bg-[#FFC300] hover:text-[#000814] hover:-translate-y-0.5 hover:shadow-lg">
                            Explore{" "}
                            <ArrowRight className="w-3.5 h-3.5 lg:w-4 lg:h-4 transition-transform duration-200 ease-out group-hover/btn:translate-x-1" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      <div
        className="absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-full max-w-[280px] md:max-w-[320px] lg:max-w-[520px] flex justify-between z-[60] pointer-events-none px-2"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <button
          onClick={prevSlide}
          className="pointer-events-auto w-10 h-10 md:w-12 md:h-12 rounded-full bg-white shadow-lg flex items-center justify-center text-black hover:bg-gray-50 transition-colors border border-gray-100 -ml-4 md:-ml-8"
          aria-label="Previous category"
        >
          <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
        </button>
        <button
          onClick={nextSlide}
          className="pointer-events-auto w-10 h-10 md:w-12 md:h-12 rounded-full bg-white shadow-lg flex items-center justify-center text-black hover:bg-gray-50 transition-colors border border-gray-100 -mr-4 md:-mr-8"
          aria-label="Next category"
        >
          <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
        </button>
      </div>
    </div>
  );
}

function HomePage() {
  const siteSettings = useSiteSettings();
  const { homepage } = siteSettings;
  const [categories, setCategories] = useState<Category[]>(activeCategories());
  const [recentProducts, setRecentProducts] = useState<Product[]>(activeProducts().slice(0, 4));
  const [featuredTestimonials, setFeaturedTestimonials] = useState<Testimonial[]>([]);
  const reels = activeReels();

  // Build a category-name lookup for ProductCard
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  useEffect(() => {
    let mounted = true;
    Promise.all([fetchActiveCategories(), fetchActiveProducts(), fetchAllTestimonials()]).then(
      ([cats, prods, tests]) => {
        if (mounted) {
          setCategories(cats);
          setRecentProducts(prods.slice(0, 4));
          setFeaturedTestimonials(tests);
        }
      },
    );
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <>
      <section
        className="relative isolate border-b border-border overflow-hidden"
        style={{ background: "linear-gradient(105deg, #ffffff 20%, #fff2b3 60%, #ffe680 100%)" }}
      >
        <div className="mx-auto flex w-full max-w-[1600px] flex-col lg:flex-row items-center justify-between px-6 pt-8 pb-14 md:px-[32px] lg:px-[56px] md:pb-[50px] md:pt-[30px] lg:pb-[70px] lg:pt-[40px] gap-8 lg:gap-12">
          <div className="w-full lg:w-[45%] max-w-[640px] text-left flex flex-col justify-center z-10 shrink-0">
            <Reveal direction="up">
              <p className="eyebrow">{homepage.heroEyebrow}</p>
            </Reveal>
            <Reveal direction="up" delay={0.1}>
              <h1
                className="mt-4 font-extrabold text-[#000814]"
                style={{
                  fontSize: "clamp(36px, 5vw, 52px)",
                  lineHeight: 1.04,
                  letterSpacing: "-0.02em",
                }}
              >
                {homepage.heroTitle}
              </h1>
            </Reveal>
            <Reveal direction="up" delay={0.2}>
              <p className="mb-8 mt-5 max-w-[480px] text-[17px] text-muted-foreground">
                {homepage.heroSubtitle}
              </p>
            </Reveal>
            <Reveal direction="up" delay={0.3}>
              <div className="flex flex-row flex-nowrap justify-start gap-2.5 md:gap-[14px]">
                <Button
                  asChild
                  className="bg-[#000814] text-white border border-[#000814] hover:bg-[#FFC300] hover:text-[#000814] transition-colors duration-200 ease-out h-auto rounded-[10px] px-3.5 py-3 md:px-[26px] md:py-[15px] text-[13px] md:text-base group whitespace-nowrap"
                >
                  <Link to="/products" className="flex items-center">
                    Browse products
                    <ArrowRight
                      className="ml-1.5 h-3.5 w-3.5 md:ml-2 md:h-4 md:w-4 transition-transform duration-200 ease-out group-hover:translate-x-1 shrink-0"
                      aria-hidden="true"
                    />
                  </Link>
                </Button>
                <Button
                  asChild
                  className="bg-[#FFC300] text-[#000814] border border-[#000814] hover:bg-[#000814] hover:text-[#FFFFFF] transition-colors duration-200 ease-out h-auto rounded-[10px] px-3.5 py-3 md:px-[26px] md:py-[15px] text-[13px] md:text-base whitespace-nowrap"
                >
                  <Link to="/request-a-quote">Request a quote</Link>
                </Button>
              </div>
            </Reveal>
          </div>

          {categories.length > 0 && (
            <Reveal direction="up" delay={0} className="w-full lg:w-[55%] relative">
              <div className="flex justify-center lg:justify-end w-full">
                <HeroCategoryCarousel categories={categories} />
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {featuredTestimonials.length > 0 ? (
        <section className="border-b border-border py-12 lg:py-16 bg-white">
          <div className="container-page grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="flex flex-col items-start max-w-xl">
              <Reveal direction="up">
                <p className="uppercase tracking-widest text-sm font-bold text-black mb-4">
                  Testimonials
                </p>
              </Reveal>
              <Reveal direction="up" delay={0.1}>
                <h2 className="text-2xl sm:text-4xl md:text-[40px] font-extrabold text-black leading-[1.1] mb-4 tracking-tight">
                  What our
                  <br className="hidden md:block" /> clients say
                </h2>
              </Reveal>
              <Reveal direction="up" delay={0.2}>
                <p className="text-lg text-gray-500 mb-8">
                  Trusted by hotels, restaurants and cafés across India.
                </p>
              </Reveal>
              <Reveal direction="up" delay={0.3}>
                <Button
                  asChild
                  size="lg"
                  className="bg-[#FFC300] text-[#000814] border border-[#000814] hover:bg-[#000814] hover:text-[#FFFFFF] transition-colors duration-200 ease-out rounded-full font-semibold px-8 h-12 shadow-none group"
                >
                  <Link to="/request-a-quote">
                    Request a Quote
                    <ArrowRight
                      className="ml-2 h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </Button>
              </Reveal>
            </div>
            <div className="w-full">
              <TestimonialCarousel testimonials={featuredTestimonials} />
            </div>
          </div>
        </section>
      ) : null}

      <section className="border-b border-border bg-surface py-14">
        <div className="container-page max-w-3xl">
          <Reveal direction="up">
            <p className="eyebrow">About Velora</p>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-4xl md:text-[40px]">
              A supply partner for hospitality operations
            </h2>
          </Reveal>
          <Reveal direction="up" delay={0.1}>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {homepage.aboutSummary}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              We supply tableware and crockery, buffet and service equipment, linen and towels, and
              guest amenities to hotels, resorts, restaurants, banquet venues and catering
              businesses.
            </p>
          </Reveal>
          <Reveal direction="up" delay={0.2}>
            <Button asChild variant="outline" className="mt-7">
              <Link to="/about">Learn More About Velora</Link>
            </Button>
          </Reveal>
        </div>
      </section>

      {recentProducts.length > 0 ? (
        <section className="container-page py-14">
          <Reveal direction="up">
            <div className="flex flex-col">
              <p className="eyebrow">Our collection</p>
              <div className="mt-2 flex items-center justify-between gap-4">
                <h2 className="min-w-0 text-2xl font-extrabold sm:text-4xl md:text-[40px]">
                  Explore our products
                </h2>
                <Link
                  to="/products"
                  className="shrink-0 text-sm md:text-base font-semibold hover:underline"
                >
                  View all
                </Link>
              </div>
            </div>
          </Reveal>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recentProducts.map((product, index) => (
              <Reveal key={product.id} direction="up" delay={0.1 + index * 0.1}>
                <ProductCard
                  product={product}
                  categoryName={categoryMap.get(product.categoryId)}
                  priority={true}
                />
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {reels.length > 0 ? (
        <section className="border-y border-border bg-surface py-14">
          <div className="container-page">
            <Reveal direction="up">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
                <div className="min-w-0">
                  <p className="eyebrow">Instagram</p>
                  <h2 className="mt-2 text-2xl font-extrabold sm:text-4xl md:text-[40px]">
                    Latest Reels
                  </h2>
                </div>
                {siteSettings.instagram ? (
                  <a
                    href={siteSettings.instagram}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="shrink-0 text-sm font-semibold hover:underline"
                  >
                    Follow us
                  </a>
                ) : null}
              </div>
            </Reveal>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {reels.map((reel, index) => (
                <Reveal key={reel.id} direction="up" delay={0.1 + index * 0.1}>
                  <ReelCard reel={reel} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="container-page py-16">
        <div className="rounded-lg border border-border bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12">
          <Reveal direction="up">
            <h2 className="text-2xl font-extrabold sm:text-4xl md:text-[40px]">
              Tell us what your property needs
            </h2>
          </Reveal>
          <Reveal direction="up" delay={0.1}>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed opacity-90">
              Send your requirement with quantities and we'll come back with available options and a
              quotation.
            </p>
          </Reveal>
          <Reveal direction="up" delay={0.2}>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button
                asChild
                size="lg"
                className="bg-[#FFC300] text-[#000814] border border-[#000814] hover:bg-[#000814] hover:text-[#FFFFFF] transition-colors duration-200 ease-out"
              >
                <Link to="/request-a-quote">Request a quote</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-primary-foreground/50 bg-transparent text-primary-foreground hover:bg-primary-foreground hover:text-primary"
              >
                <Link to="/contact">Contact us</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
