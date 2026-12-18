"use client";

import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

export function NavLink({
  href,
  onClick,
  className,
  tone = "default",
  children,
}: {
  href: string;
  onClick?: () => void;
  className?: string;
  /** "header" matches the desktop menu's dropdown buttons (royal text, gold underline when active). */
  tone?: "default" | "header";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "whitespace-nowrap text-base font-semibold",
        tone === "header"
          ? isActive
            ? "text-royal underline decoration-gold decoration-2 underline-offset-8"
            : "text-royal-deep hover:text-royal-soft"
          : isActive
            ? "text-accent-deep"
            : "text-ink-soft hover:text-accent-deep",
        className,
      )}
    >
      {children}
    </Link>
  );
}
