import { motion, useReducedMotion } from "framer-motion";
import { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  width?: "fit-content" | "100%";
  className?: string;
  delay?: number;
  direction?: "up" | "down" | "left" | "right" | "none";
}

export function Reveal({
  children,
  width = "100%",
  className = "",
  delay = 0,
  direction = "up",
}: RevealProps) {
  const shouldReduceMotion = useReducedMotion();

  let y = 0;
  let x = 0;

  if (direction === "up") y = 30;
  else if (direction === "down") y = -30;
  else if (direction === "left") x = 30;
  else if (direction === "right") x = -30;

  return (
    <div style={{ width }} className={className}>
      <motion.div
        className={className?.includes("h-full") ? "h-full" : undefined}
        variants={{
          hidden: { opacity: 0, y: shouldReduceMotion ? 0 : y, x: shouldReduceMotion ? 0 : x },
          visible: { opacity: 1, y: 0, x: 0 },
        }}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5, delay: delay, ease: [0.25, 1, 0.5, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
}
