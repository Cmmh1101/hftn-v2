import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Padding = "none" | "sm" | "md" | "lg";

const paddingClasses: Record<Padding, string> = {
  none: "",
  sm: "p-5",
  md: "p-6",
  lg: "p-6 sm:p-8",
};

export type CardProps = HTMLAttributes<HTMLDivElement> & {
  padding?: Padding;
  highlight?: boolean;
};

export function Card({ padding = "md", highlight = false, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "group rounded-2xl transition-shadow",
        highlight ? "border border-royal/15 bg-sky-soft" : "border border-border-soft bg-white",
        paddingClasses[padding],
        className,
      )}
      {...props}
    />
  );
}
