import { motion, useReducedMotion } from "framer-motion";
import { thumbSrcSet } from "@/lib/utils";

interface CourseCardProps {
  image: string;
  title: string;
  level: string;
  completed: number;
  total: number;
  progress: number;
}

const LEVEL_SOFT: Record<string, string> = {
  Beginner: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  Intermediate: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  Advanced: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
};

const CourseCard = ({ image, title, level, completed, total, progress }: CourseCardProps) => {
  const softBadge = LEVEL_SOFT[level] || "bg-primary/15 text-primary";
  const reduce = useReducedMotion();

  return (
    <motion.div
      whileHover={reduce ? undefined : { y: -4 }}
      whileTap={reduce ? undefined : { scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 28 }}
      className="group bg-card rounded-2xl border border-border/80 overflow-hidden shadow-premium hover:shadow-premium-lg transition-shadow"
    >
      <div className="relative h-40 overflow-hidden">
        {image ? (
          <motion.img
            {...thumbSrcSet(image)}
            alt={title}
            loading="lazy"
            decoding="async"
            width={480}
            height={360}
            className="w-full h-full object-cover"
            whileHover={reduce ? undefined : { scale: 1.06 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/20 via-accent to-muted flex items-center justify-center">
            <span className="font-display text-4xl font-semibold text-primary/40">{title.charAt(0)}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />
        <span className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider backdrop-blur-md ${softBadge}`}>
          {level}
        </span>
      </div>
      <div className="p-4">
        <h4 className="font-display font-semibold text-[15px] text-card-foreground leading-snug tracking-tight">
          {title}
        </h4>
        <p className="text-xs text-muted-foreground mt-1.5">
          {completed} / {total} Lessons completed
        </p>
        <div className="mt-3.5">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="font-medium text-muted-foreground">Progress</span>
            <span className="font-semibold text-card-foreground">{progress}%</span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary to-primary-glow rounded-full"
              initial={{ width: reduce ? `${progress}%` : 0 }}
              animate={{ width: `${progress}%` }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 80, damping: 20, delay: 0.15 }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CourseCard;
