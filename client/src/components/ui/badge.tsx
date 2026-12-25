import * as React from "react";
import { Slot as SlotPrimitive } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "border-primary/30 bg-primary/15 text-blue-300",
        secondary: "border-border bg-secondary text-secondary-foreground",
        outline: "border-border bg-transparent text-foreground",
        destructive: "border-rose-500/30 bg-rose-500/15 text-rose-300",
        /* Axe-core impact badges */
        critical: "border-rose-500/35 bg-rose-500/15 text-rose-300",
        serious: "border-orange-500/35 bg-orange-500/15 text-orange-300",
        moderate: "border-yellow-500/35 bg-yellow-500/15 text-yellow-200",
        minor: "border-sky-500/35 bg-sky-500/15 text-sky-300",
        unknown: "border-slate-500/35 bg-slate-500/15 text-slate-300",
        /* Scan status badges */
        pending: "border-violet-500/35 bg-violet-500/15 text-violet-300",
        running: "border-cyan-500/35 bg-cyan-500/15 text-cyan-300",
        completed: "border-emerald-500/35 bg-emerald-500/15 text-emerald-300",
        failed: "border-rose-500/35 bg-rose-500/15 text-rose-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? SlotPrimitive.Slot : "span";

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
