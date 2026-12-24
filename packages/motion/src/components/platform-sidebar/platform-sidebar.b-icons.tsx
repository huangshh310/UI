import {
  Box,
  CircleHelp,
  Cloud,
  Cpu,
  Database,
  FileText,
  FlaskConical,
  Grid3x3,
  Layers,
  PieChart,
  Rocket,
  Server,
} from "lucide-react";
import { isValidElement, type ReactNode } from "react";
import { PLATFORM_ASK_MARK } from "./platform-sidebar.a-model.js";
import type { PlatformNavIcon, PlatformSpaceIcon } from "./platform-sidebar.types.js";

export function PlatformWorkspaceLogo({ logo }: { logo?: ReactNode }) {
  if (logo) return <>{logo}</>;
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="4.5" height="4.5" rx="1" fill="currentColor" />
      <rect x="7.5" y="2" width="4.5" height="4.5" rx="1" fill="currentColor" opacity="0.45" />
      <rect x="2" y="7.5" width="4.5" height="4.5" rx="1" fill="currentColor" opacity="0.7" />
      <rect x="7.5" y="7.5" width="4.5" height="4.5" rx="1" fill="currentColor" />
    </svg>
  );
}

export function PlatformAgentPixelMark() {
  return (
    <span aria-hidden="true" className="grid grid-cols-3 gap-[1.5px]">
      {PLATFORM_ASK_MARK.map((lit, idx) => (
        <span
          key={idx}
          className={`block size-[3px] rounded-[0.7px] ${lit ? "bg-palette-blue" : "bg-transparent"}`}
        />
      ))}
    </span>
  );
}

export function PlatformNavGlyph({
  icon,
  agent,
}: {
  icon?: PlatformNavIcon | ReactNode;
  agent?: boolean;
}) {
  if (agent) return <Grid3x3 size={16} strokeWidth={1.6} aria-hidden="true" />;
  if (isValidElement(icon)) return icon;
  const p = { size: 16, strokeWidth: 1.6, "aria-hidden": true as const };
  if (icon === "knowledge") return <Database {...p} />;
  if (icon === "deployments") return <Server {...p} />;
  if (icon === "agents") return <Grid3x3 {...p} />;
  if (icon === "billing") return <PieChart {...p} />;
  if (icon === "docs") return <FileText {...p} />;
  if (icon === "support") return <CircleHelp {...p} />;
  return <Cpu {...p} />;
}

export function PlatformSpaceGlyph({
  icon,
  fallbackLabel,
}: {
  icon?: PlatformSpaceIcon | ReactNode;
  fallbackLabel: string;
}) {
  if (isValidElement(icon)) return icon;
  const p = { size: 12, strokeWidth: 2, "aria-hidden": true as const };
  if (icon === "rocket") return <Rocket {...p} />;
  if (icon === "flask") return <FlaskConical {...p} />;
  if (icon === "cloud") return <Cloud {...p} />;
  if (icon === "cube") return <Box {...p} />;
  if (icon === "layers") return <Layers {...p} />;
  return (
    <span aria-hidden="true" className="text-[11px] leading-none font-semibold">
      {fallbackLabel.trim().slice(0, 1).toUpperCase() || "E"}
    </span>
  );
}
