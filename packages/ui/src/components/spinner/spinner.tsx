import { cn } from "@matt-ui/utils";
import type { SpinnerProps, SpinnerSize, SpinnerVariant } from "./spinner.types.js";
import {
  SPINNER_BAR_WIDTH,
  SPINNER_BARS_WRAP_SIZE,
  SPINNER_DOT_SIZE,
  SPINNER_RING_SIZE,
} from "./spinner.variants.js";

const RingIndicator = ({ size }: { size: SpinnerSize }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    className={cn("animate-spin motion-reduce:animate-none", SPINNER_RING_SIZE[size])}
  >
    <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeOpacity="0.18" strokeWidth="2.5" />
    <path
      d="M21.5 12a9.5 9.5 0 0 0-9.5-9.5"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
);

const DotsIndicator = ({ size }: { size: SpinnerSize }) => (
  <span aria-hidden="true" className="inline-flex items-center gap-1">
    <span
      className={cn(
        "rounded-full bg-current animate-pulse [animation-delay:-0.3s] motion-reduce:animate-none",
        SPINNER_DOT_SIZE[size],
      )}
    />
    <span
      className={cn(
        "rounded-full bg-current animate-pulse [animation-delay:-0.15s] motion-reduce:animate-none",
        SPINNER_DOT_SIZE[size],
      )}
    />
    <span
      className={cn(
        "rounded-full bg-current animate-pulse motion-reduce:animate-none",
        SPINNER_DOT_SIZE[size],
      )}
    />
  </span>
);

const BarsIndicator = ({ size }: { size: SpinnerSize }) => (
  <span aria-hidden="true" className={cn("inline-flex items-center", SPINNER_BARS_WRAP_SIZE[size])}>
    <span
      className={cn(
        "h-[65%] rounded-full bg-current animate-pulse [animation-delay:-0.3s] motion-reduce:animate-none",
        SPINNER_BAR_WIDTH[size],
      )}
    />
    <span
      className={cn(
        "h-full rounded-full bg-current animate-pulse [animation-delay:-0.15s] motion-reduce:animate-none",
        SPINNER_BAR_WIDTH[size],
      )}
    />
    <span
      className={cn(
        "h-[65%] rounded-full bg-current animate-pulse motion-reduce:animate-none",
        SPINNER_BAR_WIDTH[size],
      )}
    />
  </span>
);

const renderIndicator = (variant: SpinnerVariant, size: SpinnerSize) => {
  if (variant === "dots") return <DotsIndicator size={size} />;
  if (variant === "bars") return <BarsIndicator size={size} />;
  return <RingIndicator size={size} />;
};

export const Spinner = ({
  size = "md",
  variant = "ring",
  label = "加载中",
  showLabel = false,
  className,
  style,
}: SpinnerProps) => (
  <output
    aria-label={label}
    data-slot="spinner"
    data-size={size}
    data-variant={variant}
    style={style}
    className={cn("inline-flex items-center justify-center gap-2 text-signal", className)}
  >
    {renderIndicator(variant, size)}
    {showLabel && (
      <span
        data-slot="spinner-label"
        className="font-sans text-xs font-medium text-muted-foreground"
      >
        {label}
      </span>
    )}
  </output>
);
