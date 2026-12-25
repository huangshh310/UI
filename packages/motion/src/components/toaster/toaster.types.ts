import type { ComponentProps, MouseEvent, ReactNode } from "react";

export type ToasterId = string | number;

export type ToasterType = "default" | "success" | "error" | "info" | "loading";

export type ToasterPosition =
  "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";

export type ToasterSurface = "clean" | "classic";

export interface ToasterAction {
  label: string;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
}

export interface ToasterOptions {
  id?: ToasterId;
  type?: ToasterType;
  description?: ReactNode;
  icon?: ReactNode;
  duration?: number;
  action?: ToasterAction;
  dismissible?: boolean;
  toaster?: string;
  onDismiss?: (item: ToasterItem) => void;
  onAutoClose?: (item: ToasterItem) => void;
}

export interface ToasterSeedItem extends ToasterOptions {
  title: ReactNode;
}

export interface ToasterItem {
  id: ToasterId;
  type: ToasterType;
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  duration?: number;
  action?: ToasterAction;
  dismissible: boolean;
  toaster: string;
  createdAt: number;
  updatedAt: number;
  revision: number;
  onDismiss?: (item: ToasterItem) => void;
  onAutoClose?: (item: ToasterItem) => void;
}

export type ToasterPromiseEntry<T = unknown> =
  ReactNode | ToasterSeedItem | ((value: T) => ReactNode | ToasterSeedItem);

export interface ToasterPromiseMessages<T> {
  loading: ReactNode | ToasterSeedItem;
  success: ToasterPromiseEntry<T>;
  error: ToasterPromiseEntry<unknown>;
}

export interface ToasterStore {
  getSnapshot: () => readonly ToasterItem[];
  subscribe: (listener: () => void) => () => void;
  push: (title: ReactNode, options?: ToasterOptions) => ToasterId;
  dismiss: (id?: ToasterId, reason?: "manual" | "auto") => void;
  clear: (toasterId?: string) => void;
  seed: (items: readonly ToasterSeedItem[], toasterId?: string) => void;
}

export interface ToasterLabels {
  regionAria: string;
  closeAria: string;
}

export interface ToasterProps extends Omit<ComponentProps<"section">, "id"> {
  id?: string;
  position?: ToasterPosition;
  surface?: ToasterSurface;
  visibleToasts?: number;
  expand?: boolean;
  gap?: number;
  duration?: number;
  inline?: boolean;
  hotkey?: string | null;
  store?: ToasterStore;
  defaultToasts?: readonly ToasterSeedItem[];
  labels?: Partial<ToasterLabels>;
}
