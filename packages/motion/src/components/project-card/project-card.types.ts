import type { ComponentProps, ReactNode } from "react";

export type ProjectCardSurface = "clean" | "classic";

export type ProjectStatusTone = "red" | "amber" | "green" | "blue" | "violet" | "gray";

export interface ProjectTask {
  id: string;
  label: string;
  done?: boolean;
  assignee?: string;
}

export interface ProjectOption {
  id: string;
  label: string;
  tone?: ProjectStatusTone;
  icon?: ReactNode;
}

export interface ProjectMember {
  name: string;
  avatar?: string;
}

export interface ProjectCardProps extends Omit<ComponentProps<"article">, "title"> {
  title: string;
  tasks: ProjectTask[];
  onTasksChange?: (tasks: ProjectTask[]) => void;
  status?: string;
  statuses?: ProjectOption[];
  onStatusChange?: (id: string) => void;
  due?: string;
  members?: ProjectMember[];
  action?: { label: string; onClick: () => void };
  hint?: ReactNode;
  trigger?: "hover" | "click";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  surface?: ProjectCardSurface;
}
