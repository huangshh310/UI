import type { ComponentProps, ReactNode } from "react";

export interface ChatComposerApp {
  id: string;
  name: string;
  logo?: ReactNode;
}
export interface ChatComposerModel extends ChatComposerApp {
  description?: string;
}
export type ChatApprovalMode = "ask" | "auto" | "full";
export type ChatAttachment =
  "files" | "claude" | "folder" | "goal" | "plan" | "skill" | "draw" | "documents" | "pdf";
export interface ChatComposerSendDetails {
  model: string;
  folder: string | null;
  apps: string[];
  source: "typed" | "voice";
  approval: ChatApprovalMode;
  plan: boolean;
}
export type ChatComposerProps = Omit<ComponentProps<"div">, "children"> & {
  placeholder?: string;
  models?: readonly ChatComposerModel[];
  loadMs?: number;
  dictation?: string;
  onSend?: (message: string, details: ChatComposerSendDetails) => void;
  onModelChange?: (model: ChatComposerModel) => void;
  onAttach?: (item: ChatAttachment) => void;
  approval?: ChatApprovalMode;
  onApprovalChange?: (mode: ChatApprovalMode) => void;
  onLearnMore?: () => void;
  onRequestApproval?: () => void;
  folders?: readonly string[];
  folder?: string | null;
  onFolderChange?: (folder: string | null) => void;
  apps?: readonly ChatComposerApp[];
  connectedApps?: readonly string[];
  onAppsChange?: (connected: string[]) => void;
  tray?: boolean;
  foot?: ReactNode;
};
