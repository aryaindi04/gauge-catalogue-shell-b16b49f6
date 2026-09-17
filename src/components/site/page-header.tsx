import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/reveal";

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <section className="border-b border-border bg-surface">
      <div className="container-page py-12 sm:py-16">
        {eyebrow ? (
          <Reveal direction="up">
            <p className="eyebrow">{eyebrow}</p>
          </Reveal>
        ) : null}
        <Reveal direction="up" delay={0.1}>
          <h1 className="mt-3 max-w-3xl text-3xl font-extrabold sm:text-4xl">{title}</h1>
        </Reveal>
        {description ? (
          <Reveal direction="up" delay={0.2}>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
              {description}
            </p>
          </Reveal>
        ) : null}
        {children ? (
          <Reveal direction="up" delay={0.3}>
            <div className="mt-6">{children}</div>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
