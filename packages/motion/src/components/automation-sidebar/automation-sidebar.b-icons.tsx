import { cn } from "@matt-ui/utils";
import { Activity, Home, LayoutGrid, Plug, Workflow } from "lucide-react";
import { isValidElement, type ReactNode } from "react";
import { DEFAULT_AUTOMATION_MARK } from "./automation-sidebar.a-model.js";
import type { AutomationAppTone, AutomationNavIcon } from "./automation-sidebar.types.js";

export function AutomationWorkspaceLogo({ logo }: { logo?: ReactNode }) {
  if (logo) return <>{logo}</>;
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="1.5" y="1.5" width="4.5" height="4.5" rx="1.2" fill="currentColor" />
      <rect x="8" y="1.5" width="4.5" height="4.5" rx="1.2" fill="currentColor" opacity="0.55" />
      <rect x="1.5" y="8" width="4.5" height="4.5" rx="1.2" fill="currentColor" opacity="0.55" />
      <rect x="8" y="8" width="4.5" height="4.5" rx="1.2" fill="currentColor" />
    </svg>
  );
}

export function AutomationNavGlyph({ icon }: { icon?: AutomationNavIcon | ReactNode }) {
  if (isValidElement(icon)) return icon;
  const props = { size: 16, strokeWidth: 1.6, "aria-hidden": true as const };
  if (icon === "workflows") return <Workflow {...props} />;
  if (icon === "runs") return <Activity {...props} />;
  if (icon === "connections") return <Plug {...props} />;
  if (icon === "templates") return <LayoutGrid {...props} />;
  return <Home {...props} />;
}

function MailAppGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <rect x="1.2" y="2.4" width="9.6" height="7.2" rx="1.5" className="fill-palette-red/18" />
      <path
        d="M1.8 3.2L6 6.4L10.2 3.2"
        stroke="var(--ui-palette-red)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CrmAppGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <circle cx="6" cy="6" r="2.2" fill="var(--ui-palette-orange)" />
      <circle cx="9.6" cy="2.8" r="1.4" fill="var(--ui-palette-amber)" />
      <circle cx="2.6" cy="9.2" r="1.4" fill="var(--ui-palette-orange)" />
      <path
        d="M7.5 4.6L8.7 3.6M4.5 7.4L3.5 8.3"
        stroke="var(--ui-palette-orange)"
        strokeWidth="1.1"
      />
    </svg>
  );
}

function BillingAppGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <rect x="1.5" y="1.5" width="9" height="9" rx="2.2" fill="var(--ui-palette-purple)" />
      <path d="M4 5H8M4 7.3H6.8" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function ChatAppGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <circle cx="4" cy="4" r="1.7" fill="var(--ui-palette-cyan)" />
      <circle cx="8" cy="4" r="1.7" fill="var(--ui-palette-green)" />
      <circle cx="4" cy="8" r="1.7" fill="var(--ui-palette-pink)" />
      <circle cx="8" cy="8" r="1.7" fill="var(--ui-palette-amber)" />
    </svg>
  );
}

function DocsAppGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <rect x="2" y="1.5" width="8" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path
        d="M4 4.5H8M4 6.8H8M4 9H6.2"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SecondaryAppGlyph({ tone }: { tone: AutomationAppTone }) {
  if (tone === "calendar") {
    return (
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <rect
          x="1.6"
          y="2.2"
          width="8.8"
          height="8"
          rx="1.6"
          fill="var(--ui-palette-blue)"
          opacity="0.2"
        />
        <path d="M1.6 4.6H10.4" stroke="var(--ui-palette-blue)" strokeWidth="1.4" />
        <rect x="3.5" y="6.2" width="2" height="2" rx="0.5" fill="var(--ui-palette-blue)" />
      </svg>
    );
  }
  if (tone === "sheet") {
    return (
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <rect x="1.8" y="1.8" width="8.4" height="8.4" rx="1.8" fill="var(--ui-palette-green)" />
        <path d="M4 5H8M4 7.4H8M6 3.5V8.5" stroke="#fff" strokeWidth="1.1" />
      </svg>
    );
  }
  const color =
    tone === "code"
      ? "var(--ui-palette-teal)"
      : tone === "db"
        ? "var(--ui-palette-cyan)"
        : "var(--ui-palette-blue)";
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <circle cx="6" cy="6" r="4" fill={color} opacity="0.22" />
      <circle cx="6" cy="6" r="2" fill={color} />
    </svg>
  );
}

export function AutomationAppGlyph({
  tone = "webhook",
  icon,
}: {
  tone?: AutomationAppTone;
  icon?: ReactNode;
}) {
  if (icon) return <span className="inline-flex size-3 items-center justify-center">{icon}</span>;
  if (tone === "mail") return <MailAppGlyph />;
  if (tone === "crm") return <CrmAppGlyph />;
  if (tone === "billing") return <BillingAppGlyph />;
  if (tone === "chat") return <ChatAppGlyph />;
  if (tone === "docs") return <DocsAppGlyph />;
  return <SecondaryAppGlyph tone={tone} />;
}

export function AutomationAgentMark({
  pattern = DEFAULT_AUTOMATION_MARK,
  busy,
  reducedMotion,
}: {
  pattern?: readonly number[];
  busy: boolean;
  reducedMotion: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      data-agent-mark=""
      data-busy={busy ? "true" : undefined}
      className="grid grid-cols-3 gap-[1.5px] scale-85"
    >
      {Array.from({ length: 9 }, (_, idx) => {
        const lit = Boolean(pattern[idx]);
        const animateCell = busy && lit && !reducedMotion && idx % 2 === 0;
        return (
          <span
            key={idx}
            className={cn(
              "block size-[3px] rounded-[0.8px]",
              lit ? "bg-palette-blue" : "bg-palette-blue/18",
              animateCell && "animate-pulse",
            )}
          />
        );
      })}
    </span>
  );
}
