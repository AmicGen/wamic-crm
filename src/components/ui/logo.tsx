import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface LogoProps {
  /**
   * "full" renders the official horizontal brand logo with automatic dark/light theme switching.
   * "image" alias for "full".
   * "symbol" renders only the squircle app icon.
   * Default: "full"
   */
  variant?: "full" | "image" | "symbol";

  /**
   * Preset sizes:
   * - "xs": 24px height
   * - "sm": 32px height (compact headers)
   * - "md": 38px height (ideal for user panel sidebar)
   * - "lg": 46px height (ideal for auth page headers)
   * - "xl": 56px height (hero screens)
   * Default: "md"
   */
  size?: "xs" | "sm" | "md" | "lg" | "xl";

  /**
   * Optional custom className applied to the root container.
   */
  className?: string;

  /**
   * If true, prioritizes image loading (Next.js Image priority).
   */
  priority?: boolean;

  /**
   * Optional link destination. If provided, wraps the logo in Next.js Link.
   */
  href?: string;

  /**
   * Whether to show subtitle in legacy text layouts (kept for API compatibility).
   */
  showSubtitle?: boolean;

  /**
   * Force mode: "dark" or "light". If omitted, switches automatically via CSS based on data-mode.
   */
  forceMode?: "dark" | "light";
}

// Logo aspect ratio is 1014 / 298 = 3.40268
const sizeConfig = {
  xs: {
    icon: 24,
    bannerWidth: 82,
    bannerHeight: 24,
  },
  sm: {
    icon: 32,
    bannerWidth: 109,
    bannerHeight: 32,
  },
  md: {
    icon: 40,
    bannerWidth: 129,
    bannerHeight: 38,
  },
  lg: {
    icon: 46,
    bannerWidth: 156,
    bannerHeight: 46,
  },
  xl: {
    icon: 56,
    bannerWidth: 190,
    bannerHeight: 56,
  },
} as const;

export function Logo({
  variant = "full",
  size = "md",
  className,
  priority = false,
  href,
  forceMode,
}: LogoProps) {
  const config = sizeConfig[size];

  const content = (() => {
    if (variant === "symbol") {
      return (
        <Image
          src="/wamic-symbol.png"
          alt="Wamic"
          width={config.icon}
          height={config.icon}
          priority={priority}
          className="rounded-xl object-contain shrink-0 shadow-xs"
          style={{ width: config.icon, height: config.icon }}
        />
      );
    }

    if (forceMode === "dark") {
      return (
        <Image
          src="/wamic-logo-dark.png"
          alt="Wamic — by AmicGen"
          width={config.bannerWidth}
          height={config.bannerHeight}
          priority={priority}
          className="object-contain"
          style={{ height: config.bannerHeight, width: "auto" }}
        />
      );
    }

    if (forceMode === "light") {
      return (
        <Image
          src="/wamic-logo-light.png"
          alt="Wamic — by AmicGen"
          width={config.bannerWidth}
          height={config.bannerHeight}
          priority={priority}
          className="object-contain"
          style={{ height: config.bannerHeight, width: "auto" }}
        />
      );
    }

    // Default "full" / "image":
    // Renders both dark and light modes with zero layout shift,
    // toggled seamlessly via CSS .wamic-logo-dark / .wamic-logo-light rules.
    return (
      <div className="relative inline-flex items-center select-none">
        <Image
          src="/wamic-logo-dark.png"
          alt="Wamic — by AmicGen"
          width={config.bannerWidth}
          height={config.bannerHeight}
          priority={priority}
          className="wamic-logo-dark object-contain"
          style={{ height: config.bannerHeight, width: "auto" }}
        />
        <Image
          src="/wamic-logo-light.png"
          alt="Wamic — by AmicGen"
          width={config.bannerWidth}
          height={config.bannerHeight}
          priority={priority}
          className="wamic-logo-light object-contain"
          style={{ height: config.bannerHeight, width: "auto" }}
        />
      </div>
    );
  })();

  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          "group inline-flex items-center shrink-0 transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl",
          className,
        )}
      >
        {content}
      </Link>
    );
  }

  return (
    <div className={cn("inline-flex items-center shrink-0", className)}>
      {content}
    </div>
  );
}
