import type { ComponentProps, ReactNode } from "react";

export type MailroomState = "new" | "reading" | "routing" | "routed";

export interface MailroomSource {
  label: string;
  icon?: ReactNode;
}

export interface MailroomMail {
  id: string;
  from: string;
  subject: string;
  source?: MailroomSource;
  at?: string;
  state?: MailroomState;
  to?: string;
  why?: string;
  body?: string;
}

export interface MailroomAgent {
  id: string;
  name: string;
}

export interface MailroomTeam {
  id: string;
  name: string;
  color?: string;
  count?: number;
  agents: MailroomAgent[];
}

export interface MailroomDispatcher {
  id: string;
  name: string;
  role?: string;
}

export interface AgentMailroomProps extends Omit<ComponentProps<"div">, "children"> {
  mail: MailroomMail[];
  teams: MailroomTeam[];
  dispatcher?: MailroomDispatcher;
  limit?: number;
  title?: string;
}
