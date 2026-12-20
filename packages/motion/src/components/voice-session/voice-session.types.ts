import type { ComponentProps } from "react";

export type VoiceSessionSurface = "clean" | "classic";

export type VoiceSessionStatus = "connecting" | "listening" | "thinking" | "speaking" | "ended";

export interface VoiceAgent {
  id: string;
  name: string;
  color?: string;
}

export interface VoiceLatencyBreakdown {
  endpoint?: number;
  transcribe?: number;
  model?: number;
  voice?: number;
  network?: number;
}

export interface VoiceTurn {
  id: string;
  speaker: "person" | "agent";
  text: string;
  interrupted?: boolean;
  responseMs?: number;
  latency?: VoiceLatencyBreakdown;
}

export interface VoiceLevelSample {
  person: number;
  agent: number;
}

export interface VoiceSettingOption {
  id: string;
  label: string;
  active?: boolean;
  onSelect?: () => void;
}

export interface VoiceSettingsSection {
  id: string;
  label: string;
  options: readonly VoiceSettingOption[];
}

export interface VoiceSessionProps extends Omit<ComponentProps<"div">, "children"> {
  agent: VoiceAgent;
  title?: string;
  subtitle?: string;
  personName?: string;
  status: VoiceSessionStatus;
  turns: readonly VoiceTurn[];
  levels?: readonly VoiceLevelSample[];
  budgetMs?: number;
  paused?: boolean;
  defaultPaused?: boolean;
  onPauseChange?: (paused: boolean) => void;
  onBargeIn?: () => void;
  settings?: readonly VoiceSettingsSection[];
  showTranscript?: boolean;
  durationLabel?: string;
  surface?: VoiceSessionSurface;
}
