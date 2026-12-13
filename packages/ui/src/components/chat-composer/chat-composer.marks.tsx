import { Sparkles, Asterisk, Hexagon } from "lucide-react";
import type { ChatComposerModel, ChatComposerApp } from "./chat-composer.types.js";

export function ComposerFolderMark() {
  return (
    <svg aria-hidden viewBox="0 0 20 20" width="20" height="20" fill={blue}>
      <path d="M2.5 4.7A2.7 2.7 0 0 1 5.2 2H8l2.4 2.6h4.4a2.7 2.7 0 0 1 2.7 2.7v6h-15Z" />
      <path
        fill="oklch(from var(--ui-info,var(--primary)) 0.8 0.14 225)"
        d="M1.2 11.2Q.8 9 3 9h14q2.2 0 1.8 2.2l-.8 4q-.5 2.8-3.6 2.8H5.6q-3.1 0-3.6-2.8Z"
      />
    </svg>
  );
}
const red = "oklch(from var(--ui-destructive,var(--destructive)) 0.65 0.23 28)";
const blue = "oklch(from var(--ui-info,var(--primary)) 0.7 0.17 250)";
const green = "oklch(from var(--ui-success,var(--primary)) 0.7 0.15 155)";
const gold = "oklch(from var(--ui-warning,var(--primary)) 0.8 0.16 78)";
function MailMark() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <path fill={blue} d="M0 5l4 3v10H1l-1-1Z" />
      <path fill={green} d="M16 8l4-3v12l-1 1h-3Z" />
      <path fill={red} d="M0 5q0-4 3-2l7 5.2L17 3q3-2 3 2v2l-10 7L0 7Z" />
      <path fill={gold} d="M16 3.8 17 3q3-2 3 2v2l-4 3Z" />
    </svg>
  );
}
function TeamMark() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      {[green, red, gold, blue].map((color, i) => (
        <g key={color} fill={color} transform={`rotate(${90 * i} 10 10)`}>
          <rect x="10.6" y="0.4" width="4" height="9" rx="2" />
          <path d="M15.6 9.4v-2a2 2 0 1 1 2 2Z" />
        </g>
      ))}
    </svg>
  );
}
function TaskMark() {
  return (
    <svg viewBox="0 0 20 20" fill="none" strokeWidth="4" aria-hidden>
      <path d="m3 8 7-5 7 5" stroke={red} />
      <path d="M2 12q8 10 16 0" stroke="var(--ui-primary,var(--primary))" />
    </svg>
  );
}
const claudeMark = <Asterisk size={20} strokeWidth={3} style={{ color: red }} />;
const gptMark = <Hexagon size={19} />;
export const defaultModels: readonly ChatComposerModel[] = [
  { id: "auto", name: "Auto", logo: <Sparkles size={18} /> },
  { id: "fable", name: "Claude Fable 5.1", logo: claudeMark },
  { id: "opus", name: "Claude Opus 5.5", logo: claudeMark },
  { id: "sonnet", name: "Claude Sonnet 5.5", logo: claudeMark },
  { id: "haiku", name: "Claude Haiku 5.5", logo: claudeMark },
  { id: "gpt5", name: "GPT-5", logo: gptMark },
  { id: "gpt5-mini", name: "GPT-5 mini", logo: gptMark },
];
export const defaultApps: readonly ChatComposerApp[] = [
  { id: "gmail", name: "Gmail", logo: <MailMark /> },
  { id: "slack", name: "Slack", logo: <TeamMark /> },
  { id: "clickup", name: "ClickUp", logo: <TaskMark /> },
];
