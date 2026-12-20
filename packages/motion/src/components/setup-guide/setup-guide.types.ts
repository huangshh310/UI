import type { ComponentProps } from "react";

export type SetupGuideSurface = "clean" | "classic";

export interface SetupTask {
  id: string;
  label: string;
  done?: boolean;
}

export interface SetupGroup {
  id: string;
  title: string;
  tasks: SetupTask[];
}

export interface SetupGuideProps extends Omit<ComponentProps<"article">, "onChange" | "title"> {
  groups: SetupGroup[];
  title?: string;
  onEdit?: () => void;
  onClose?: () => void;
  onChange?: (done: string[]) => void;
  surface?: SetupGuideSurface;
}
