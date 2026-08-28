import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-xs font-medium ring-offset-[#0D0D0D] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9E43] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-[#FF9E43] text-[#121212] hover:bg-[#FF8A22] font-semibold shadow-md shadow-orange-950/20",
        destructive: "bg-red-950 text-red-300 border border-red-800 hover:bg-red-900",
        outline: "border border-[#242424] bg-[#0D0D0D]/60 hover:bg-[#1A1A1A] hover:text-white text-neutral-300 hover:border-[#FF9E43]/50",
        secondary: "bg-[#FF9E43]/15 text-[#FF9E43] hover:bg-[#FF9E43]/25 border border-[#FF9E43]/30",
        ghost: "hover:bg-[#1A1A1A] hover:text-[#FF9E43] text-neutral-400",
        link: "text-[#FF9E43] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-xl px-6 text-sm",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
