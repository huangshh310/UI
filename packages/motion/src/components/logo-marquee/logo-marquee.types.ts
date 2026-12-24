import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type LogoMarqueeStyleVariant = "clean" | "classic";
export type LogoMarqueeDirection = "left" | "right";
export type LogoMarqueeLabelsMode = "none" | "below" | "beside";

export interface MarqueeLogo {
  id?: string;
  name: string;
  svg?: ReactNode;
  src?: string;
  color?: string;
  scale?: number;
  href?: string;
}

export interface LogoMarqueeData {
  caption?: ReactNode;
  logos: readonly MarqueeLogo[];
}

export interface LogoMarqueeTextLabels extends DataStateLabels {
  regionLabel: string;
  rowLabel: (rowIndex: number) => string;
}

export interface LogoMarqueeBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  variant?: LogoMarqueeStyleVariant;
  caption?: ReactNode;
  logos?: readonly MarqueeLogo[];
  speed?: number;
  direction?: LogoMarqueeDirection;
  rows?: 1 | 2;
  gap?: number;
  pauseOnHover?: boolean;
  grayscale?: boolean;
  labels?: LogoMarqueeLabelsMode;
  label?: string;
  stateLabels?: Partial<LogoMarqueeTextLabels>;
  onLogoClick?: (logo: MarqueeLogo, index: number) => void;
}

export type LogoMarqueeProps<TSource = LogoMarqueeData> = LogoMarqueeBaseProps &
  DataSourceProps<LogoMarqueeData, TSource>;
