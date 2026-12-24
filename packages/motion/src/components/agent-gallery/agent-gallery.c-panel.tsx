import type { CSSProperties } from "react";
import { AgentGalleryScreen } from "./agent-gallery.b-screen.js";
import type {
  AgentGalleryLabels,
  AgentGallerySurface,
  GalleryItem,
} from "./agent-gallery.types.js";
import {
  agcCollapsedBtnClass,
  agcCollapsedLabelClass,
  agcPanelClass,
} from "./agent-gallery.variants.js";

const buildAgcPanelGradient = (colors: readonly [string, string]): CSSProperties => {
  const [strong, soft] = colors;
  return {
    backgroundColor: "#f4f4f6",
    backgroundImage: [
      "linear-gradient(118deg, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0) 42%)",
      `radial-gradient(96% 74% at 10% 6%, color-mix(in srgb, ${strong} 58%, transparent) 0%, transparent 62%)`,
      `radial-gradient(88% 72% at 92% 94%, color-mix(in srgb, ${soft} 82%, transparent) 0%, transparent 64%)`,
      `radial-gradient(76% 62% at 50% 100%, color-mix(in srgb, ${strong} 24%, transparent) 0%, transparent 65%)`,
      "linear-gradient(180deg, #f6f6f7 0%, #ededf0 100%)",
    ].join(", "),
  };
};

export interface AgentGalleryPanelProps {
  item: GalleryItem;
  index: number;
  active: boolean;
  distance: number;
  surface: AgentGallerySurface;
  labels: AgentGalleryLabels;
  reducedMotion: boolean;
  onSelect: (index: number) => void;
}

export function AgentGalleryPanel({
  item,
  index,
  active,
  distance,
  surface,
  labels,
  reducedMotion,
  onSelect,
}: AgentGalleryPanelProps) {
  return (
    <div
      data-slot="agent-gallery-panel"
      data-active={active ? "true" : "false"}
      data-agent-id={item.id}
      style={buildAgcPanelGradient(item.colors)}
      className={agcPanelClass(active, surface, distance)}
    >
      {active ? (
        <div className="box-border flex h-full w-full flex-col justify-end px-3.5 pt-4 @[640px]/agc:px-5 @[640px]/agc:pt-5">
          <AgentGalleryScreen
            key={item.id}
            item={item}
            labels={labels}
            reducedMotion={reducedMotion}
          />
        </div>
      ) : (
        <button
          type="button"
          aria-label={labels.selectAgentAria(item.name)}
          onClick={() => onSelect(index)}
          className={agcCollapsedBtnClass()}
        >
          <span className={agcCollapsedLabelClass()}>{item.name}</span>
        </button>
      )}
    </div>
  );
}
