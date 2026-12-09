import { Link } from "@/i18n/navigation";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "accent" | "accentOnDark" | "outline" | "outlineOnDark" | "link" | "gold" | "royal";
type Shape = "rounded" | "pill";
type Size = "sm" | "md" | "lg";

const variantClasses: Record<Variant, string> = {
  // Solid royal blue, the site's main action colour (Dec 2026 redesign).
  primary: "bg-royal text-white hover:bg-royal-soft hover:text-white hover:-translate-y-px",
  // Gold is reserved for giving.
  accent: "bg-gold text-royal-deep hover:bg-gold-hover hover:text-royal-deep hover:-translate-y-px",
  accentOnDark: "bg-gold text-royal-deep hover:bg-gold-hover hover:text-royal-deep",
  outline: "border-[1.5px] border-royal text-royal bg-transparent hover:bg-royal/5 hover:text-royal",
  outlineOnDark: "border-[1.5px] border-white/70 text-white bg-transparent hover:bg-white/10",
  // Giving: warm gold, used for every Donate / Give call to action.
  gold: "bg-gold text-royal-deep hover:bg-gold-hover hover:-translate-y-px shadow-[0_1px_2px_rgba(7,39,102,0.15)]",
  // Solid royal blue: the main non-giving action on light backgrounds.
  royal: "bg-royal text-white hover:bg-royal-soft hover:text-white hover:-translate-y-px",
  link: "text-blue hover:text-blue-hover bg-transparent p-0! font-bold max-sm:min-h-11",
};

const sizeClasses: Record<Size, string> = {
  sm: "text-[15px] px-4 py-2.5",
  md: "text-base px-[22px] py-3",
  lg: "text-base px-[26px] py-3.5",
};

const shapeClasses: Record<Shape, string> = {
  rounded: "rounded-md",
  pill: "rounded-full",
};

type CommonProps = {
  variant?: Variant;
  size?: Size;
  /** Buttons are pills by default (Dec 2026 redesign); "rounded" gives the older square-ish corners. */
  shape?: Shape;
  children: ReactNode;
  className?: string;
};

type ButtonAsButton = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

type ButtonAsLink = CommonProps & {
  href: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
};

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export function Button({ variant = "primary", size = "md", shape = "pill", className, children, ...props }: ButtonProps) {
  const classes = cn(
    "inline-flex max-w-full items-center justify-center gap-2 text-center leading-snug font-bold cursor-pointer transition-all disabled:cursor-not-allowed disabled:opacity-70",
    variantClasses[variant],
    variant !== "link" && sizeClasses[size],
    variant !== "link" && shapeClasses[shape],
    className,
  );

  if ("href" in props && props.href) {
    const { href, ...rest } = props as ButtonAsLink;
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {children}
    </button>
  );
}
