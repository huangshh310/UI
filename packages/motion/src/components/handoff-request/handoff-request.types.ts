import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type HandoffRequestSurface = "clean" | "classic";

export type HandoffChannelKind = "email" | "chat" | "phone" | "web" | "ticket";

export type HandoffActionPhase = "waiting" | "joining" | "taken" | "leaving";

export interface HandoffAgent {
  id?: string;
  name: string;
  icon?: ReactNode;
  color?: string;
}

export interface HandoffRequestData {
  customer: string;
  topic?: string;
  topicIcon?: ReactNode;
  agents?: readonly HandoffAgent[];
  waitSeconds?: number;
  channel?: string;
  channelKind?: HandoffChannelKind;
  channelIcon?: ReactNode;
  ticket?: string;
}

export interface HandoffRequestLabels extends DataStateLabels {
  retry: string;
  defaultTopic: string;
  waitingPrefix: string;
  takenPrefix: string;
  takeOver: string;
  joining: string;
  handBack: string;
  leaving: string;
  humanName: string;
  agentsListLabel: string;
  overflowAgentsAria: (count: number, names: string) => string;
  joiningAnnouncement: (customer: string) => string;
  joinedAnnouncement: (customer: string) => string;
  leavingAnnouncement: (customer: string) => string;
  returnedAnnouncement: (customer: string) => string;
}

export interface HandoffRequestBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  customer?: string;
  topic?: string;
  topicIcon?: ReactNode;
  agents?: readonly HandoffAgent[];
  waitSeconds?: number;
  channel?: string;
  channelKind?: HandoffChannelKind;
  channelIcon?: ReactNode;
  ticket?: string;
  surface?: HandoffRequestSurface;
  taken?: boolean;
  defaultTaken?: boolean;
  onTakeOver?: () => void | Promise<void>;
  onHandBack?: () => void | Promise<void>;
  labels?: Partial<HandoffRequestLabels>;
}

export type HandoffRequestProps<TSource = HandoffRequestData> = HandoffRequestBaseProps &
  DataSourceProps<HandoffRequestData, TSource>;
