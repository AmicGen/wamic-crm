import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface LogoProps {
  /**
   * "full" renders the full horizontal logo (symbol + "Wamic by AmicGen").
   * "symbol" renders only the square squircle app icon.
   * Default: "full"
   */
  variant?: "full" | "symbol";

  /**
   * Preset sizes:
   * - "xs": h-6 (24px)
   * - "sm": h-[30px] (30px) - ideal for desktop sidebars
   * - "md": h-9 (36px) - standard header
   * - "lg": h-11 (44px) - auth headers
   * - "xl": h-14 (56px) - hero screens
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
   * Optional force mode: "dark" or "light".
   * Defaults to automatic CSS-based detection (zero flash on hydration).
   */
  forceMode?: "dark" | "light";
}

const fullDimensions = {
  xs: { width: 80, height: 24 },
  sm: { width: 100, height: 30 },
  md: { width: 120, height: 36 },
  lg: { width: 146, height: 44 },
  xl: { width: 186, height: 56 },
} as const;

const symbolDimensions = {
  xs: { width: 24, height: 24 },
  sm: { width: 30, height: 30 },
  md: { width: 36, height: 36 },
  lg: { width: 44, height: 44 },
  xl: { width: 56, height: 56 },
} as const;

export function Logo({
  variant = "full",
  size = "md",
  className,
  priority = false,
  href,
  forceMode,
}: LogoProps) {
  const content = (() => {
    if (variant === "symbol") {
      const dims = symbolDimensions[size];
      return (
        <Image
          src="/wamic-symbol.png"
          alt="Wamic"
          width={dims.width}
          height={dims.height}
          priority={priority}
          className="object-contain"
          style={{ width: dims.width, height: dims.height }}
        />
      );
    }

    const dims = fullDimensions[size];

    if (forceMode === "dark") {
      return (
        <Image
          src="/wamic-logo-dark.png"
          alt="Wamic — AI WhatsApp CRM"
          width={dims.width}
          height={dims.height}
          priority={priority}
          className="object-contain"
          style={{ height: dims.height, width: "auto" }}
        />
      );
    }

    if (forceMode === "light") {
      return (
        <Image
          src="/wamic-logo-light.png"
          alt="Wamic — AI WhatsApp CRM"
          width={dims.width}
          height={dims.height}
          priority={priority}
          className="object-contain"
          style={{ height: dims.height, width: "auto" }}
        />
      );
    }

    // Default: automatic CSS-driven dark/light mode switching with zero JS flash
    return (
      <div className="relative inline-flex items-center">
        <Image
          src="/wamic-logo-dark.png"
          alt="Wamic — AI WhatsApp CRM"
          width={dims.width}
          height={dims.height}
          priority={priority}
          className="wamic-logo-dark object-contain"
          style={{ height: dims.height, width: "auto" }}
        />
        <Image
          src="/wamic-logo-light.png"
          alt="Wamic — AI WhatsApp CRM"
          width={dims.width}
          height={dims.height}
          priority={priority}
          className="wamic-logo-light object-contain"
          style={{ height: dims.height, width: "auto" }}
        />
      </div>
    );
  })();

  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          "inline-flex items-center shrink-0 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg",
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
