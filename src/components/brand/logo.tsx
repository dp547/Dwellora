import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  href?: string;
  showTagline?: boolean;
  className?: string;
}

export function NestmentLogo({
  href = "/",
  showTagline = false,
  className,
}: LogoProps) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-3 group", className)}>
      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold-500/40 bg-charcoal-850 shadow-inner transition-colors group-hover:border-gold-400">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3 11L12 3.5L21 11"
            stroke="#E5B84B"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6.5 19.5V12.5L12 8L17.5 12.5V19.5"
            stroke="#FDE047"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="9.5" cy="15.5" r="1.4" fill="#E5B84B" />
          <circle cx="14.5" cy="15.5" r="1.4" fill="#E5B84B" />
        </svg>
      </div>
      <div className="flex flex-col">
        <span className="text-base font-bold tracking-[0.14em] text-white">
          NEST<span className="text-gold-400">MENT</span>
        </span>
        {showTagline && (
          <span className="text-[10px] font-medium tracking-wider text-zinc-400 uppercase">
            Buy Together. Own Together.
          </span>
        )}
      </div>
    </Link>
  );
}
