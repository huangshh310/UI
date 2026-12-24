import type { ReactNode } from "react";
import type { AppDirectoryGlyphKind } from "./app-directory.types.js";

const ChatGridSvg = () => (
  <>
    <rect x="2" y="2" width="5" height="5" rx="1.5" fill="var(--ui-palette-cyan)" />
    <rect x="9" y="2" width="5" height="5" rx="1.5" fill="var(--ui-palette-green)" />
    <rect x="2" y="9" width="5" height="5" rx="1.5" fill="var(--ui-palette-pink)" />
    <rect x="9" y="9" width="5" height="5" rx="1.5" fill="var(--ui-palette-amber)" />
  </>
);

const DocBlockSvg = () => (
  <>
    <rect x="2.5" y="2" width="11" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M5.5 6H10.5M5.5 9H10.5M5.5 11.5H8.5"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
  </>
);

const OrbitTrackSvg = () => (
  <>
    <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M4.2 11.8L11.8 4.2M6.2 13L13 6.2"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </>
);

const PrismSvg = () => (
  <>
    <circle cx="6.2" cy="4.5" r="2.1" fill="var(--ui-palette-red)" />
    <circle cx="10.2" cy="4.5" r="2.1" fill="var(--ui-palette-orange)" />
    <circle cx="6.2" cy="8.5" r="2.1" fill="var(--ui-palette-purple)" />
    <circle cx="10.2" cy="8.5" r="2.1" fill="var(--ui-palette-cyan)" />
    <circle cx="6.2" cy="12.2" r="2.1" fill="var(--ui-palette-green)" />
  </>
);

const GitNodeSvg = () => (
  <>
    <circle cx="5" cy="4.2" r="1.7" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="11" cy="5.5" r="1.7" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="5" cy="12" r="1.7" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M5 6V10.2M11 7.3C11 9.5 8.5 10 5 10"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </>
);

const LedgerBarsSvg = () => (
  <path
    d="M4 5.5H12M4 8.5H10.5M4 11.5H8.5"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
  />
);

const SparkBoltSvg = () => (
  <path d="M9.4 2L4 8.8H7.8L6.6 14L12 7.2H8.2L9.4 2Z" fill="currentColor" />
);

const CrmRingsSvg = () => (
  <>
    <circle cx="8" cy="8" r="2.5" stroke="var(--ui-palette-orange)" strokeWidth="1.6" />
    <circle cx="12.5" cy="3.8" r="1.5" fill="var(--ui-palette-orange)" />
    <circle cx="3.5" cy="12.2" r="1.5" fill="var(--ui-palette-amber)" />
    <path
      d="M9.8 6.2L11.4 4.8M6.2 9.8L4.6 11.2"
      stroke="var(--ui-palette-orange)"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </>
);

const VideoCamSvg = () => (
  <>
    <rect x="2.2" y="4.5" width="8.2" height="7" rx="1.8" fill="currentColor" />
    <path d="M10.8 7L14 5.2V10.8L10.8 9V7Z" fill="currentColor" />
  </>
);

const WaveChatSvg = () => (
  <>
    <rect x="2.5" y="3.5" width="11" height="8" rx="3" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="6.2" cy="7.5" r="1.1" fill="currentColor" />
    <circle cx="9.8" cy="7.5" r="1.1" fill="currentColor" />
  </>
);

const ClockRingSvg = () => (
  <>
    <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 5V8.2L10.5 9.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </>
);

const CalendarGridSvg = () => (
  <>
    <rect
      x="2.5"
      y="3.2"
      width="11"
      height="10.2"
      rx="2"
      stroke="var(--ui-palette-blue)"
      strokeWidth="1.4"
    />
    <path d="M2.5 6.8H13.5" stroke="var(--ui-palette-green)" strokeWidth="1.4" />
    <circle cx="6" cy="9.8" r="1.1" fill="var(--ui-palette-orange)" />
    <circle cx="10" cy="9.8" r="1.1" fill="var(--ui-palette-blue)" />
  </>
);

const FlowBranchSvg = () => (
  <>
    <rect x="2.5" y="3" width="4" height="4" rx="1" fill="currentColor" />
    <rect x="9.5" y="3" width="4" height="4" rx="1" fill="currentColor" opacity="0.7" />
    <rect x="6" y="9.5" width="4" height="4" rx="1" fill="currentColor" />
    <path d="M4.5 7V8.5H11.5V7M8 8.5V9.5" stroke="currentColor" strokeWidth="1.3" />
  </>
);

const FunnelBarsSvg = () => (
  <>
    <rect x="3" y="8" width="2.2" height="5" rx="1" fill="currentColor" />
    <rect x="6.9" y="5" width="2.2" height="8" rx="1" fill="currentColor" />
    <rect x="10.8" y="3" width="2.2" height="10" rx="1" fill="currentColor" />
  </>
);

const TrendLineSvg = () => (
  <>
    <path
      d="M2.5 11.5L6.2 7.5L9 9.6L13.5 4.2"
      stroke="var(--ui-palette-orange)"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="13.5" cy="4.2" r="1.4" fill="var(--ui-palette-blue)" />
  </>
);

const ReceiptCheckSvg = () => (
  <>
    <rect x="3" y="2.5" width="10" height="11" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M5.6 8.2L7.3 9.9L10.6 6.4"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </>
);

const CubeBoxSvg = () => (
  <path
    d="M8 2.2L13.2 5.2V10.8L8 13.8L2.8 10.8V5.2L8 2.2Z"
    stroke="var(--ui-palette-blue)"
    strokeWidth="1.5"
    strokeLinejoin="round"
  />
);

const TriDriveSvg = () => (
  <>
    <path
      d="M8 2.8L13 11.8H3L8 2.8Z"
      stroke="var(--ui-palette-green)"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <path
      d="M5.5 11.8H13"
      stroke="var(--ui-palette-blue)"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </>
);

const FormCursorSvg = () => (
  <>
    <rect x="2.5" y="4" width="11" height="8" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M5.5 6.8V9.2M8 8H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </>
);

const SprintArrowsSvg = () => (
  <path
    d="M4 11.5L8 4.5L12 11.5M5.5 9.2H10.5"
    stroke="var(--ui-palette-blue)"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

const InboxSmileSvg = () => (
  <>
    <rect x="2.5" y="3" width="11" height="10" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M5.5 9.2C6.4 10.4 9.6 10.4 10.5 9.2"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </>
);

const SheetCellsSvg = () => (
  <>
    <rect x="2.5" y="3" width="5" height="4.4" rx="1" fill="var(--ui-palette-amber)" />
    <rect x="8.5" y="3" width="5" height="4.4" rx="1" fill="var(--ui-palette-blue)" />
    <rect
      x="2.5"
      y="8.6"
      width="11"
      height="4.4"
      rx="1"
      fill="var(--ui-palette-red)"
      opacity="0.85"
    />
  </>
);

const GLYPH_MAP: Record<AppDirectoryGlyphKind, () => ReactNode> = {
  "chat-grid": ChatGridSvg,
  "doc-block": DocBlockSvg,
  "orbit-track": OrbitTrackSvg,
  prism: PrismSvg,
  "git-node": GitNodeSvg,
  "ledger-bars": LedgerBarsSvg,
  "spark-bolt": SparkBoltSvg,
  "crm-rings": CrmRingsSvg,
  "video-cam": VideoCamSvg,
  "wave-chat": WaveChatSvg,
  "clock-ring": ClockRingSvg,
  "calendar-grid": CalendarGridSvg,
  "flow-branch": FlowBranchSvg,
  "funnel-bars": FunnelBarsSvg,
  "trend-line": TrendLineSvg,
  "receipt-check": ReceiptCheckSvg,
  "cube-box": CubeBoxSvg,
  "tri-drive": TriDriveSvg,
  "form-cursor": FormCursorSvg,
  "sprint-arrows": SprintArrowsSvg,
  "inbox-smile": InboxSmileSvg,
  "sheet-cells": SheetCellsSvg,
};

export function AppGlyphIcon({
  glyph,
  size = 16,
}: {
  glyph: AppDirectoryGlyphKind;
  size?: number;
}) {
  const Body = GLYPH_MAP[glyph];
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <Body />
    </svg>
  );
}
