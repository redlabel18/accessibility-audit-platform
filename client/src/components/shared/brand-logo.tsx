import { cn } from "@/lib/utils";

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ compact = false, className }: BrandLogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="glow-accent-blue flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/25 via-indigo-500/25 to-purple-500/25">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-blue-400"
        >
          <path
            d="M12 2.5L4 6.2V11.8C4 16.9 7.4 21.1 12 22.5C16.6 21.1 20 16.9 20 11.8V6.2L12 2.5Z"
            stroke="url(#a11ypulse-grad)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="8.5" r="1.4" fill="#60A5FA" />
          <path
            d="M8.5 11.8H15.5M12 11.8V16.8M9.8 17.5L12 14.8L14.2 17.5"
            stroke="#C4B5FD"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient
              id="a11ypulse-grad"
              x1="4"
              y1="2.5"
              x2="20"
              y2="22.5"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#60A5FA" />
              <stop offset="1" stopColor="#A855F7" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-[15px] font-semibold tracking-tight text-white">
            A11y<span className="text-gradient-brand">Pulse</span>
          </span>
          <span className="mt-1 text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Audit Platform
          </span>
        </div>
      )}
    </div>
  );
}
