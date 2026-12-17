import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";
import { resolveVariants } from "./variants";

export type ChipVariant = "default" | "active" | "accent" | "dark";
export type ChipSize = "sm" | "md";

export const chipVariants = {
  variant: {
    default:
      "border border-line bg-white text-muted hover:bg-paper hover:text-ink",
    active: "border border-line bg-paper text-ink",
    accent: "border border-blue/30 bg-blue-soft text-blue hover:border-blue/50",
    dark: "border border-white/15 bg-white/10 text-white/85 hover:bg-white/15 hover:text-white",
  },
  size: {
    sm: "px-3 py-1.5 text-[0.82rem]",
    md: "px-4 py-2 text-[0.85rem]",
  },
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ChipVariant;
  size?: ChipSize;
  icon?: ReactNode;
}

export function Chip({
  variant = "default",
  size = "sm",
  icon,
  className,
  children,
  type = "button",
  ...rest
}: Props) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md font-sans font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40",
        resolveVariants(chipVariants, { variant, size }),
        className,
      )}
      {...rest}
    >
      {icon && (
        <span
          className={
            variant === "accent"
              ? "text-blue"
              : variant === "dark"
                ? "text-white/60"
                : "text-faint"
          }
        >
          {icon}
        </span>
      )}
      {children}
    </button>
  );
}
