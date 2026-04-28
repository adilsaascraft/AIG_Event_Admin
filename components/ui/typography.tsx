import { cn } from "@/lib/utils";
import { COLORS, FONT } from "@/styles/design-tokens";

type Props = {
  children: React.ReactNode;
  className?: string;
};

// ----------------------
// Headings (Responsive)
// ----------------------
export const H1 = ({ children, className }: Props) => (
  <h1
    className={cn(
      "text-2xl sm:text-3xl lg:text-4xl",
      FONT.semibold,
      "tracking-tight",
      className
    )}
  >
    {children}
  </h1>
);

export const H2 = ({ children, className }: Props) => (
  <h2
    className={cn(
      "text-xl sm:text-2xl lg:text-3xl",
      FONT.semibold,
      "tracking-tight",
      className
    )}
  >
    {children}
  </h2>
);

export const H3 = ({ children, className }: Props) => (
  <h3
    className={cn(
      "text-lg sm:text-xl",
      FONT.semibold,
      className
    )}
  >
    {children}
  </h3>
);

export const H4 = ({ children, className }: Props) => (
  <h4
    className={cn(
      "text-base sm:text-lg",
      FONT.semibold,
      className
    )}
  >
    {children}
  </h4>
);

export const H5 = ({ children, className }: Props) => (
  <h5
    className={cn(
      "text-sm sm:text-base",
      FONT.semibold,
      className
    )}
  >
    {children}
  </h5>
);

export const H6 = ({ children, className }: Props) => (
  <h6
    className={cn(
      "text-xs sm:text-sm",
      FONT.semibold,
      className
    )}
  >
    {children}
  </h6>
);

// ----------------------
// Text Elements
// ----------------------
export const P = ({ children, className }: Props) => (
  <p
    className={cn(
      "text-sm sm:text-base",
      COLORS.text.secondary,
      "leading-relaxed",
      className
    )}
  >
    {children}
  </p>
);

export const Span = ({ children, className }: Props) => (
  <span className={cn(COLORS.text.primary, className)}>
    {children}
  </span>
);

export const Small = ({ children, className }: Props) => (
  <small
    className={cn(
      "text-xs",
      COLORS.text.secondary,
      className
    )}
  >
    {children}
  </small>
);

export const Strong = ({ children, className }: Props) => (
  <strong className={cn(FONT.semibold, className)}>
    {children}
  </strong>
);

export const Muted = ({ children, className }: Props) => (
  <span
    className={cn(
      COLORS.text.secondary,
      className
    )}
  >
    {children}
  </span>
);

// ----------------------
// Form Text Utilities
// ----------------------
export const Label = ({ children, className }: Props) => (
  <label
    className={cn(
      "text-sm",
      FONT.medium,
      COLORS.text.primary,
      className
    )}
  >
    {children}
  </label>
);

export const HelperText = ({ children, className }: Props) => (
  <p
    className={cn(
      "text-xs",
      COLORS.text.secondary,
      className
    )}
  >
    {children}
  </p>
);

export const ErrorText = ({ children, className }: Props) => (
  <p
    className={cn(
      "text-xs",
      COLORS.text.error,
      FONT.medium,
      className
    )}
  >
    {children}
  </p>
);

// ----------------------
// Extra Useful Elements
// ----------------------
export const Code = ({ children, className }: Props) => (
  <code
    className={cn(
      "px-1.5 py-0.5 rounded bg-muted text-xs font-mono",
      className
    )}
  >
    {children}
  </code>
);

export const Lead = ({ children, className }: Props) => (
  <p
    className={cn(
      "text-base sm:text-lg text-muted-foreground",
      className
    )}
  >
    {children}
  </p>
);