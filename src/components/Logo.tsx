import { cn } from "@/lib/utils";

/**
 * Bespoke Lumina mark: an "L" monogram drawn as a single light beam
 * with a spark at its origin, set in an ink squircle.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("w-9 h-9", className)}
      aria-hidden
    >
      <rect width="36" height="36" rx="11" fill="#7c6ce5" />
      <path
        d="M13 10v12.4c0 2.1 1.4 3.6 3.6 3.6H26"
        stroke="white"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M24.4 7.2l1.15 2.85L28.4 11.2l-2.85 1.15L24.4 15.2l-1.15-2.85L20.4 11.2l2.85-1.15z"
        fill="white"
        fillOpacity="0.92"
      />
    </svg>
  );
}

export function Logo({
  className,
  markClassName,
  onClick,
}: {
  className?: string;
  markClassName?: string;
  onClick?: () => void;
}) {
  return (
    <div
      className={cn("flex items-center gap-3 select-none", onClick && "cursor-pointer", className)}
      onClick={onClick}
    >
      <LogoMark className={markClassName} />
      <div className="leading-none">
        <span className="font-display text-[17px] font-medium tracking-tight text-foreground block">
          Lumina
        </span>
        <span className="text-[9.5px] font-medium tracking-[0.22em] uppercase text-muted-foreground/70 block mt-1">
          Learning
        </span>
      </div>
    </div>
  );
}
