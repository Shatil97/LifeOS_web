import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-xl border border-[#242424] bg-[#0D0D0D] px-3 py-2 text-xs sm:text-sm text-neutral-100 ring-offset-[#0D0D0D] file:border-0 file:bg-transparent file:text-xs file:font-medium placeholder:text-neutral-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FF9E43] focus-visible:border-[#FF9E43] disabled:cursor-not-allowed disabled:opacity-50 transition shadow-inner",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
