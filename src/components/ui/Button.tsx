import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline";
  size?: "default" | "sm" | "lg";
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", asChild = false, children, ...props }, ref) => {
    const classes = cn(
      "group inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full font-semibold tracking-[-0.01em] disabled:pointer-events-none disabled:opacity-60 [&_svg]:shrink-0",
      {
        "clay-btn": variant === "default",
        "clay-btn-soft": variant === "outline",
        "h-12 px-6 text-[15px]": size === "default",
        "h-11 px-5 text-sm": size === "sm",
        "h-14 px-7 md:px-8 text-base": size === "lg",
      },
      className
    );

    // Render the child (e.g. a Link) with button styling instead of nesting
    // an interactive element inside a <button>, which is invalid HTML.
    if (asChild && React.isValidElement<{ className?: string }>(children)) {
      return React.cloneElement(children, {
        ...props,
        className: cn(classes, children.props.className),
      });
    }

    return (
      <button className={classes} ref={ref} {...props}>
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

export { Button };
