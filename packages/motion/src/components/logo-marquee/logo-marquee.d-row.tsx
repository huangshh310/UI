import type { RefObject } from "react";
import {
  type IndexedMarqueeLogo,
  rowMaskStyle,
  sanitizeExternalHref,
} from "./logo-marquee.a-model.js";
import { useMarqueeRowEngine } from "./logo-marquee.b-engine.js";
import { MarqueeLogoItem } from "./logo-marquee.c-item.js";
import type {
  LogoMarqueeLabelsMode,
  LogoMarqueeStyleVariant,
  MarqueeLogo,
} from "./logo-marquee.types.js";
import { logoMarqueeViewportClass } from "./logo-marquee.variants.js";

export interface MarqueeRowProps {
  rowIndex: number;
  items: readonly IndexedMarqueeLogo[];
  speed: number;
  dirSign: 1 | -1;
  pauseOnHover: boolean;
  grayscale: boolean;
  labels: LogoMarqueeLabelsMode;
  variant: LogoMarqueeStyleVariant;
  reducedMotion: boolean;
  rowAriaLabel: string;
  onLogoClick?: (logo: MarqueeLogo, index: number) => void;
}

const hasInteractiveItem = (
  items: readonly IndexedMarqueeLogo[],
  onLogoClick?: (logo: MarqueeLogo, index: number) => void,
): boolean =>
  Boolean(onLogoClick) || items.some((entry) => Boolean(sanitizeExternalHref(entry.logo.href)));

interface MarqueeRowSetProps {
  copyIndex: number;
  items: readonly IndexedMarqueeLogo[];
  variant: LogoMarqueeStyleVariant;
  labels: LogoMarqueeLabelsMode;
  grayscale: boolean;
  dragging: boolean;
  setRef?: RefObject<HTMLUListElement | null>;
  onLogoClick?: (logo: MarqueeLogo, index: number) => void;
}

function MarqueeRowSet({
  copyIndex,
  items,
  variant,
  labels,
  grayscale,
  dragging,
  setRef,
  onLogoClick,
}: MarqueeRowSetProps) {
  const isDuplicate = copyIndex > 0;
  return (
    <ul
      ref={setRef}
      data-lm-set={copyIndex}
      aria-hidden={isDuplicate ? true : undefined}
      inert={isDuplicate ? true : undefined}
      className="m-0 flex shrink-0 list-none items-center p-0"
    >
      {items.map((entry) => (
        <li
          key={`${copyIndex}-${entry.logo.id ?? `${entry.originalIndex}-${entry.logo.name}`}`}
          className="mr-(--lm-g) flex shrink-0 items-center"
        >
          <MarqueeLogoItem
            logo={entry.logo}
            originalIndex={entry.originalIndex}
            variant={variant}
            labels={labels}
            grayscale={grayscale}
            dragging={dragging}
            decorativeCopy={isDuplicate}
            onLogoClick={onLogoClick}
          />
        </li>
      ))}
    </ul>
  );
}

function StaticMarqueeRow(props: MarqueeRowProps) {
  const { rowIndex, items, variant, labels, grayscale, onLogoClick } = props;
  return (
    <div data-lm-row={rowIndex} className="w-full py-1.5">
      <ul
        data-lm-set="0"
        className="m-0 flex list-none flex-wrap items-center justify-center gap-x-(--lm-g) gap-y-5 p-0"
      >
        {items.map((entry) => (
          <li key={entry.logo.id ?? `${entry.originalIndex}-${entry.logo.name}`}>
            <MarqueeLogoItem
              logo={entry.logo}
              originalIndex={entry.originalIndex}
              variant={variant}
              labels={labels}
              grayscale={grayscale}
              dragging={false}
              decorativeCopy={false}
              onLogoClick={onLogoClick}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MarqueeRow(props: MarqueeRowProps) {
  const { viewRef, trackRef, firstSetRef, copies, dragging, handlers } = useMarqueeRowEngine({
    speed: props.speed,
    dirSign: props.dirSign,
    pauseOnHover: props.pauseOnHover,
    reducedMotion: props.reducedMotion,
  });

  if (props.reducedMotion) return <StaticMarqueeRow {...props} />;

  const focusableViewport = !hasInteractiveItem(props.items, props.onLogoClick);
  const copyIndices = Array.from({ length: copies }, (_, index) => index);

  return (
    <div
      ref={viewRef}
      data-lm-row={props.rowIndex}
      data-dragging={dragging ? "true" : undefined}
      role={focusableViewport ? "group" : undefined}
      aria-label={focusableViewport ? props.rowAriaLabel : undefined}
      tabIndex={focusableViewport ? 0 : undefined}
      style={rowMaskStyle(props.variant, false)}
      className={logoMarqueeViewportClass({
        variant: props.variant,
        grayscale: props.grayscale,
        dragging,
        focusableViewport,
      })}
      {...handlers}
    >
      <div
        ref={trackRef}
        data-lm-track=""
        className="flex w-max items-center will-change-transform"
      >
        {copyIndices.map((copyIndex) => (
          <MarqueeRowSet
            key={copyIndex}
            copyIndex={copyIndex}
            items={props.items}
            variant={props.variant}
            labels={props.labels}
            grayscale={props.grayscale}
            dragging={dragging}
            setRef={copyIndex === 0 ? firstSetRef : undefined}
            onLogoClick={props.onLogoClick}
          />
        ))}
      </div>
    </div>
  );
}
