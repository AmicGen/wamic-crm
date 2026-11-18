import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface LogoProps {
  /**
   * "full" renders the official squircle icon with crisp vector typography ("Wamic by AmicGen").
   * "image" renders the raster horizontal logo image.
   * "symbol" renders only the squircle app icon.
   * Default: "full"
   */
  variant?: "full" | "image" | "symbol";

  /**
   * Preset sizes:
   * - "xs": 24px
   * - "sm": 32px (ideal for standard sidebar & top header)
   * - "md": 38px
   * - "lg": 46px (ideal for auth page headers)
   * - "xl": 56px (hero screens)
   * Default: "sm"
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
   * Whether to show "by AmicGen" subtitle in "full" variant. Default: true.
   */
  showSubtitle?: boolean;

  /**
   * Force mode for "image" variant: "dark" or "light".
   */
  forceMode?: "dark" | "light";
}

const sizeConfig = {
  xs: {
    icon: 24,
    titleClass: "text-sm font-bold",
    subClass: "text-[9px] font-semibold tracking-wider",
    gapClass: "gap-2",
    bannerWidth: 80,
    bannerHeight: 24,
  },
  sm: {
    icon: 32,
    titleClass: "text-base font-bold",
    subClass: "text-[10px] font-semibold tracking-wide",
    gapClass: "gap-2.5",
    bannerWidth: 104,
    bannerHeight: 31,
  },
  md: {
    icon: 40,
    titleClass: "text-lg font-bold",
    subClass: "text-[11px] font-semibold tracking-wide",
    gapClass: "gap-3",
    bannerWidth: 130,
    bannerHeight: 40,
  },
  lg: {
    icon: 46,
    titleClass: "text-2xl font-extrabold",
    subClass: "text-xs font-semibold tracking-wider",
    gapClass: "gap-3.5",
    bannerWidth: 154,
    bannerHeight: 46,
  },
  xl: {
    icon: 56,
    titleClass: "text-3xl font-extrabold",
    subClass: "text-sm font-semibold tracking-wider",
    gapClass: "gap-4",
    bannerWidth: 186,
    bannerHeight: 56,
  },
} as const;

export function Logo({
  variant = "full",
  size = "sm",
  className,
  priority = false,
  href,
  showSubtitle = true,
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

    if (variant === "image") {
      if (forceMode === "dark") {
        return (
          <Image
            src="/wamic-logo-dark.png"
            alt="Wamic — AI WhatsApp CRM"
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
            alt="Wamic — AI WhatsApp CRM"
            width={config.bannerWidth}
            height={config.bannerHeight}
            priority={priority}
            className="object-contain"
            style={{ height: config.bannerHeight, width: "auto" }}
          />
        );
      }
      return (
        <div className="relative inline-flex items-center">
          <Image
            src="/wamic-logo-dark.png"
            alt="Wamic — AI WhatsApp CRM"
            width={config.bannerWidth}
            height={config.bannerHeight}
            priority={priority}
            className="wamic-logo-dark object-contain"
            style={{ height: config.bannerHeight, width: "auto" }}
          />
          <Image
            src="/wamic-logo-light.png"
            alt="Wamic — AI WhatsApp CRM"
            width={config.bannerWidth}
            height={config.bannerHeight}
            priority={priority}
            className="wamic-logo-light object-contain"
            style={{ height: config.bannerHeight, width: "auto" }}
          />
        </div>
      );
    }

    // Default "full": Official squircle icon + razor-sharp vector typography
    return (
      <div className={cn("flex items-center select-none", config.gapClass)}>
        <Image
          src="/wamic-symbol.png"
          alt="Wamic"
          width={config.icon}
          height={config.icon}
          priority={priority}
          className="rounded-xl object-contain shrink-0 shadow-xs transition group-hover:scale-105"
          style={{ width: config.icon, height: config.icon }}
        />
        <div className="flex flex-col justify-center leading-none">
          <span
            className={cn(
              "tracking-tight text-foreground transition-colors",
              config.titleClass,
            )}
          >
            Wamic
          </span>
          {showSubtitle && (
            <span
              className={cn(
                "text-primary mt-0.5 transition-colors",
                config.subClass,
              )}
            >
              by AmicGen
            </span>
          )}
        </div>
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
