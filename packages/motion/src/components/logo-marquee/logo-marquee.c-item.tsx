import { type CSSProperties, useState } from "react";
import {
  extractLogoInitial,
  sanitizeExternalHref,
  sanitizeImageSrc,
} from "./logo-marquee.a-model.js";
import type {
  LogoMarqueeLabelsMode,
  LogoMarqueeStyleVariant,
  MarqueeLogo,
} from "./logo-marquee.types.js";
import {
  logoMarqueeImgClass,
  logoMarqueeItemClass,
  logoMarqueeMarkClass,
  logoMarqueeTileClass,
  logoMarqueeWordmarkClass,
} from "./logo-marquee.variants.js";

export interface MarqueeLogoItemProps {
  logo: MarqueeLogo;
  originalIndex: number;
  variant: LogoMarqueeStyleVariant;
  labels: LogoMarqueeLabelsMode;
  grayscale: boolean;
  dragging: boolean;
  decorativeCopy: boolean;
  onLogoClick?: (logo: MarqueeLogo, index: number) => void;
}

const buildItemStyle = (logo: MarqueeLogo): CSSProperties => {
  const style: Record<string, string | number> = {};
  if (logo.color) style["--lm-brand"] = logo.color;
  if (typeof logo.scale === "number" && Number.isFinite(logo.scale) && logo.scale > 0) {
    style["--lm-scale"] = logo.scale;
  }
  return style as CSSProperties;
};

interface LogoVisualProps {
  logo: MarqueeLogo;
  labels: LogoMarqueeLabelsMode;
  grayscale: boolean;
  dragging: boolean;
  imgFailed: boolean;
  onImgError: () => void;
}

function LogoVisual({ logo, labels, grayscale, dragging, imgFailed, onImgError }: LogoVisualProps) {
  if (logo.svg) {
    return (
      <span aria-hidden="true" className={logoMarqueeMarkClass({ grayscale, dragging })}>
        {logo.svg}
      </span>
    );
  }
  const safeSrc = !imgFailed ? sanitizeImageSrc(logo.src) : undefined;
  if (safeSrc) {
    return (
      <span className={logoMarqueeMarkClass({ grayscale, dragging })}>
        <img
          src={safeSrc}
          alt={labels === "none" ? logo.name : ""}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={onImgError}
          className={logoMarqueeImgClass({ grayscale, dragging })}
        />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className={logoMarqueeTileClass({ grayscale, dragging })}>
      {extractLogoInitial(logo.name)}
    </span>
  );
}

interface LogoItemContentProps {
  logo: MarqueeLogo;
  labels: LogoMarqueeLabelsMode;
  variant: LogoMarqueeStyleVariant;
  grayscale: boolean;
  dragging: boolean;
}

function LogoItemContent({ logo, labels, variant, grayscale, dragging }: LogoItemContentProps) {
  const [imgFailed, setImgFailed] = useState(false);
  return (
    <>
      <LogoVisual
        logo={logo}
        labels={labels}
        grayscale={grayscale}
        dragging={dragging}
        imgFailed={imgFailed}
        onImgError={() => setImgFailed(true)}
      />
      {labels !== "none" ? (
        <span className={logoMarqueeWordmarkClass({ labels, variant, grayscale, dragging })}>
          {logo.name}
        </span>
      ) : null}
    </>
  );
}

export function MarqueeLogoItem(props: MarqueeLogoItemProps) {
  const { logo, originalIndex, variant, labels, grayscale, dragging, decorativeCopy, onLogoClick } =
    props;
  const safeHref = decorativeCopy ? undefined : sanitizeExternalHref(logo.href);
  const clickable = !decorativeCopy && Boolean(onLogoClick);
  const ariaLabel = labels !== "none" || decorativeCopy ? undefined : logo.name;
  const common = {
    "data-lm-item": "",
    "aria-label": ariaLabel,
    style: buildItemStyle(logo),
    className: logoMarqueeItemClass({
      labels,
      variant,
      interactive: Boolean(safeHref || clickable),
    }),
  };
  const inner = (
    <LogoItemContent
      logo={logo}
      labels={labels}
      variant={variant}
      grayscale={grayscale}
      dragging={dragging}
    />
  );

  if (safeHref) {
    return (
      <a
        {...common}
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => onLogoClick?.(logo, originalIndex)}
      >
        {inner}
      </a>
    );
  }
  if (clickable && onLogoClick) {
    return (
      <button type="button" {...common} onClick={() => onLogoClick(logo, originalIndex)}>
        {inner}
      </button>
    );
  }
  return <span {...common}>{inner}</span>;
}
