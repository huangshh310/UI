import type { ComponentProps } from "react";

export type SourceMapSurface = "clean" | "classic";

export interface FieldOrigin {
  source: string;
  call?: string;
  record?: string;
}

export interface SourceField {
  id: string;
  label: string;
  type: string;
  value?: string;
  quote?: string;
  from?: FieldOrigin;
  flag?: { fixed?: string };
}

export interface SourceDoc {
  id: string;
  title: string;
  text: string;
  fields: readonly SourceField[];
  source?: string;
  meta?: string;
}

export interface SourceMapModel {
  id: string;
  name: string;
  subtitle?: string;
}

export interface SourceMapProps extends Omit<ComponentProps<"div">, "children" | "onSelect"> {
  docs: readonly SourceDoc[];
  model?: SourceMapModel;
  autoPlay?: boolean;
  selected?: string | null;
  onSelect?: (field: SourceField, doc: SourceDoc) => void;
  onFill?: (count: number, doc: SourceDoc) => void;
  surface?: SourceMapSurface;
}
