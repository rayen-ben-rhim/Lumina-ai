import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from "framer-motion";

const spring = { type: "spring" as const, stiffness: 380, damping: 28 };
const softSpring = { type: "spring" as const, stiffness: 260, damping: 24 };

export function FadeUp({
  children,
  delay = 0,
  className,
  ...props
}: { children: ReactNode; delay?: number; className?: string } & HTMLMotionProps<"div">) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18, filter: "blur(4px)" }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={reduce ? { duration: 0.15, delay } : { ...softSpring, delay }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({
  children,
  className,
  stagger = 0.07,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: reduce ? 0 : stagger,
            delayChildren: reduce ? 0 : delay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      variants={{
        hidden: reduce ? { opacity: 0 } : { opacity: 0, y: 16, filter: "blur(3px)" },
        show: {
          opacity: 1,
          ...(reduce ? {} : { y: 0, filter: "blur(0px)" }),
          transition: reduce ? { duration: 0.15 } : softSpring,
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function PageTransition({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
      transition={reduce ? { duration: 0.15 } : softSpring}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedNumber({
  value,
  suffix = "",
  className,
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const springVal = useSpring(0, { stiffness: 100, damping: 20 });
  const display = useTransform(springVal, (v) => Math.round(v));
  const [text, setText] = useState(reduce ? String(value) : "0");

  useEffect(() => {
    if (reduce) {
      setText(String(value));
      return;
    }
    if (inView) springVal.set(value);
  }, [inView, value, springVal, reduce]);

  useEffect(() => {
    if (reduce) return;
    const unsub = display.on("change", (v) => setText(String(v)));
    return unsub;
  }, [display, reduce]);

  return (
    <span ref={ref} className={className}>
      {text}
      {suffix}
    </span>
  );
}

export function MotionButton({
  children,
  className,
  onClick,
  disabled,
  type = "button",
  "aria-label": ariaLabel,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  "aria-label"?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      whileHover={disabled || reduce ? undefined : { scale: 1.02 }}
      whileTap={disabled || reduce ? undefined : { scale: 0.97 }}
      transition={spring}
      className={className}
    >
      {children}
    </motion.button>
  );
}

export { motion, spring, softSpring, useReducedMotion };
