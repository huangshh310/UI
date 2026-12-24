import { useState } from "react";
import { extractAuthorInitials, sanitizeAvatarUrl } from "./testimonial-wall.a-model.js";
import type {
  TestimonialItem,
  TestimonialWallStyleVariant,
  TestimonialWallTextLabels,
} from "./testimonial-wall.types.js";
import { wallCardClass } from "./testimonial-wall.variants.js";

const STAR_INDICES = [1, 2, 3, 4, 5] as const;

function MonochromeStars({
  rating,
  variant,
  srLabel,
}: {
  rating?: number;
  variant: TestimonialWallStyleVariant;
  srLabel: string;
}) {
  if (typeof rating !== "number" || !Number.isFinite(rating) || rating <= 0) return null;
  const clamped = Math.min(5, Math.max(1, Math.round(rating)));
  const sizeClass = variant === "classic" ? "size-[13px]" : "size-3";
  return (
    <div className={`flex items-center gap-0.5 ${variant === "classic" ? "-mb-1" : "-mb-1.5"}`}>
      <span className="sr-only">{srLabel}</span>
      {STAR_INDICES.map((idx) => (
        <svg
          key={idx}
          aria-hidden="true"
          viewBox="0 0 16 16"
          className={`${sizeClass} shrink-0 ${
            idx <= clamped ? "fill-muted-foreground" : "fill-border"
          }`}
        >
          <path d="M8 1.4 10 5.5l4.5.7-3.2 3.2.8 4.5L8 11.7 3.9 13.9l.8-4.5-3.2-3.2L6 5.5 8 1.4Z" />
        </svg>
      ))}
    </div>
  );
}

function AuthorAvatar({
  name,
  avatar,
  variant,
}: {
  name: string;
  avatar?: string;
  variant: TestimonialWallStyleVariant;
}) {
  const [failed, setFailed] = useState(false);
  const safeSrc = !failed ? sanitizeAvatarUrl(avatar) : undefined;
  const dim =
    variant === "classic" ? "size-9 text-[12.5px] font-semibold" : "size-8 text-xs font-medium";

  if (safeSrc) {
    return (
      <img
        src={safeSrc}
        alt=""
        loading="lazy"
        decoding="async"
        draggable={false}
        onError={() => setFailed(true)}
        className={`${dim} shrink-0 rounded-full object-cover shadow-[0_0_0_0.5px_var(--ui-border)]`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${dim} inline-flex shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]`}
    >
      {extractAuthorInitials(name)}
    </span>
  );
}

function VerifiedBadge({ label }: { label: string }) {
  return (
    <svg aria-label={label} viewBox="0 0 16 16" className="size-3.5 shrink-0 text-muted-foreground">
      <title>{label}</title>
      <circle cx="8" cy="8" r="6.5" className="fill-muted-foreground/20" />
      <path
        d="M5.3 8.2 7.1 10l3.7-3.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export interface TestimonialCardProps {
  item: TestimonialItem;
  originalIndex: number;
  variant: TestimonialWallStyleVariant;
  decorativeCopy: boolean;
  labels: TestimonialWallTextLabels;
  onSelectItem?: (item: TestimonialItem, index: number) => void;
}

export function TestimonialCard({
  item,
  originalIndex,
  variant,
  decorativeCopy,
  labels,
  onSelectItem,
}: TestimonialCardProps) {
  const metaText = [item.role, item.company].filter(Boolean).join(" · ");
  const ratingText =
    typeof item.rating === "number" ? labels.ratingAriaLabel(Math.round(item.rating)) : "";

  return (
    <figure data-tw-card="" className={wallCardClass(variant)}>
      {!decorativeCopy ? (
        <button
          type="button"
          aria-label={`${item.name}${metaText ? `，${metaText}` : ""}`}
          onClick={() => onSelectItem?.(item, originalIndex)}
          className="absolute inset-0 z-10 cursor-inherit appearance-none rounded-[inherit] border-0 bg-transparent p-0 outline-none"
        />
      ) : null}

      <MonochromeStars rating={item.rating} variant={variant} srLabel={ratingText} />

      <blockquote className="m-0">
        <p
          dir="auto"
          className="m-0 line-clamp-10 whitespace-pre-line text-sm leading-[22px] tracking-[-0.006em] text-foreground"
        >
          {item.quote}
        </p>
      </blockquote>

      <figcaption className="flex items-center gap-2.5">
        <AuthorAvatar name={item.name} avatar={item.avatar} variant={variant} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <span className="line-clamp-2 text-[13px] leading-5 font-medium text-foreground">
              {item.name}
            </span>
            {item.verified ? <VerifiedBadge label={labels.verifiedLabel} /> : null}
          </div>
          {metaText ? (
            <p className="m-0 line-clamp-2 text-xs leading-4 text-muted-foreground">{metaText}</p>
          ) : null}
        </div>
      </figcaption>
    </figure>
  );
}
