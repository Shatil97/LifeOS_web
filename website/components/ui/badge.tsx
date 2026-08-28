import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#FF9E43] focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[#FF9E43] text-neutral-950 hover:bg-[#FF8A22] font-semibold shadow-sm",
        secondary:
          "border-neutral-700/60 bg-neutral-800/90 text-neutral-200 hover:bg-neutral-700/80",
        accent:
          "border-[#FF9E43]/30 bg-orange-500/10 text-[#FF9E43] hover:bg-orange-500/20",
        destructive:
          "border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20",
        warning:
          "border-amber-500/20 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20",
        outline:
          "border-neutral-700 bg-neutral-900/80 text-neutral-300 hover:bg-neutral-800",
      },
    },
    defaultVariants: {
      variant: "secondary",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
