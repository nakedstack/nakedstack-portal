import type { InputHTMLAttributes, ReactNode } from "react";
import { Check } from "@phosphor-icons/react";
import { cn } from "./cn";

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
  description?: string;
  tone?: "light" | "dark";
}

export function Checkbox({
  label,
  description,
  tone = "light",
  className,
  disabled,
  checked,
  ...rest
}: Props) {
  const isChecked = Boolean(checked);
  const dark = tone === "dark";

  return (
    <label
      className={cn(
        "group flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 transition-colors",
        dark
          ? isChecked
            ? "border-[#7cc4ff]/30 bg-[#7cc4ff]/10"
            : "border-transparent hover:border-white/10 hover:bg-white/[0.06]"
          : isChecked
            ? "border-blue/30 bg-blue-soft"
            : "border-transparent hover:border-line hover:bg-paper",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        className="peer sr-only"
        {...rest}
      />
      <span
        aria-hidden
        className={cn(
          "mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors peer-focus-visible:ring-2",
          dark
            ? isChecked
              ? "border-[#7cc4ff] bg-[#7cc4ff] text-[#031b4e] peer-focus-visible:ring-[#7cc4ff]/40"
              : "border-white/25 bg-white/[0.04] text-transparent peer-focus-visible:ring-[#7cc4ff]/40"
            : isChecked
              ? "border-blue bg-blue text-white peer-focus-visible:ring-blue/30"
              : "border-line bg-white text-transparent peer-focus-visible:ring-blue/30",
        )}
      >
        <Check size={12} weight="bold" />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span
          className={cn(
            "text-[0.84rem] font-medium leading-snug transition-colors",
            dark
              ? isChecked
                ? "text-white"
                : "text-white/85"
              : isChecked
                ? "text-ink"
                : "text-ink/90",
          )}
        >
          {label}
        </span>
        {description && (
          <span
            className={cn(
              "text-[0.74rem] leading-snug",
              dark
                ? isChecked
                  ? "text-white/60"
                  : "text-white/45"
                : "text-faint",
            )}
          >
            {description}
          </span>
        )}
      </span>
    </label>
  );
}
