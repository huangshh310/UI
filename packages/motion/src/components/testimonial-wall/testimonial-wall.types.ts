import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type TestimonialWallStyleVariant = "clean" | "classic";
export type TestimonialWallColumns = 1 | 2 | 3;

export interface TestimonialItem {
  id?: string;
  quote: string;
  name: string;
  role?: string;
  company?: string;
  avatar?: string;
  rating?: number;
  verified?: boolean;
}

export interface TestimonialWallData {
  eyebrow?: ReactNode;
  title?: ReactNode;
  items: readonly TestimonialItem[];
}

export interface TestimonialWallTextLabels extends DataStateLabels {
  regionLabel: string;
  verifiedLabel: string;
  ratingAriaLabel: (rating: number) => string;
}

export interface TestimonialWallBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  variant?: TestimonialWallStyleVariant;
  eyebrow?: ReactNode;
  title?: ReactNode;
  items?: readonly TestimonialItem[];
  columns?: TestimonialWallColumns;
  speed?: number;
  height?: number;
  pauseOnHover?: boolean;
  label?: string;
  textLabels?: Partial<TestimonialWallTextLabels>;
  onSelectItem?: (item: TestimonialItem, index: number) => void;
}

export type TestimonialWallProps<TSource = TestimonialWallData> = TestimonialWallBaseProps &
  DataSourceProps<TestimonialWallData, TSource>;
