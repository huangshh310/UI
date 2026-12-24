import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type AgentGallerySurface = "clean" | "classic";

export interface GalleryKpiItem {
  label: string;
  value: string;
  points?: readonly number[];
}

export interface GallerySharedFile {
  name: string;
  kind: "pdf" | "csv";
  meta?: string;
}

export interface GalleryItem {
  id: string;
  name: string;
  description: string;
  colors: readonly [string, string];
  trigger: string;
  guardrail: string;
  owner?: string;
  syncedAgo?: string;
  steps: readonly string[];
  kpis?: readonly GalleryKpiItem[];
  files?: readonly GallerySharedFile[];
}

export interface AgentGalleryData {
  title?: ReactNode;
  subtitle?: ReactNode;
  items: readonly GalleryItem[];
}

export interface AgentGalleryLabels extends DataStateLabels {
  regionLabel: string;
  previousLabel: string;
  nextLabel: string;
  selectAgentAria: (name: string) => string;
  newAgentLabel: string;
  triggerPrefix: string;
  ownerPrefix: string;
  defaultOwner: string;
  defaultSyncedAgo: string;
  tabs: readonly [string, string, string, string];
  searchPlaceholder: string;
  filterLabel: string;
  addRulePrefix: string;
  addContextLabel: string;
}

export interface AgentGalleryBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  surface?: AgentGallerySurface;
  title?: ReactNode;
  subtitle?: ReactNode;
  items?: readonly GalleryItem[];
  activeIndex?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number, item: GalleryItem) => void;
  label?: string;
  labels?: Partial<AgentGalleryLabels>;
}

export type AgentGalleryProps<TSource = AgentGalleryData> = AgentGalleryBaseProps &
  DataSourceProps<AgentGalleryData, TSource>;
