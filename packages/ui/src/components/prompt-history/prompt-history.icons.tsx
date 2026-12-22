"use client";

import { File, FileCode2, FileSpreadsheet, FileText, Folder, Presentation } from "lucide-react";
import type { ReactNode } from "react";

const TONES = ["blue", "purple", "teal", "orange", "pink", "green"] as const;

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function buildPixelBits(seed: number): boolean[] {
  const bits: boolean[] = [];
  let active = 0;
  for (let row = 0; row < 3; row += 1) {
    const left = ((seed >> (row * 2)) & 1) === 1;
    const center = ((seed >> (row * 2 + 1)) & 1) === 1;
    bits.push(left, center, left);
    active += (left ? 2 : 0) + (center ? 1 : 0);
  }
  if (active < 4) {
    bits[1] = true;
    bits[3] = true;
    bits[4] = true;
    bits[5] = true;
  }
  return bits;
}

export function PromptAgentPixelMark({
  agentId,
  turnId,
  busy,
}: {
  agentId: string;
  turnId: string;
  busy: boolean;
}) {
  const seed = hashString(`${agentId}:${turnId}`);
  const tone = TONES[seed % TONES.length] ?? "blue";
  const bits = buildPixelBits(seed >> 3);

  return (
    <span
      data-slot="prompt-history-agent"
      data-tone={tone}
      data-busy={busy ? "true" : undefined}
      aria-hidden="true"
    >
      {bits.map((on, idx) => {
        const delay = ((Math.floor(idx / 3) + (idx % 3)) * 120).toString();
        return (
          <i key={idx} data-on={on ? "true" : undefined} style={{ animationDelay: `${delay}ms` }} />
        );
      })}
    </span>
  );
}

export function PromptHistoryHeaderMark() {
  return (
    <span data-slot="prompt-history-mark" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path
          d="M5 2.5v11"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.45"
        />
        <path
          d="M5 8c0 2 1.6 2.6 3.2 2.6H9"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.45"
        />
        <rect x="2.75" y="2.75" width="4.5" height="4.5" rx="1.5" fill="currentColor" />
        <rect x="9" y="8.35" width="4.5" height="4.5" rx="1.5" fill="currentColor" />
      </svg>
    </span>
  );
}

export function EditPencilGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M7.6 2.3 9.7 4.4M2 10l.5-2.3 5.6-5.6a1 1 0 0 1 1.4 0l.7.7a1 1 0 0 1 0 1.4L4.6 9.8Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BranchOpenGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M3 2.5v4.2c0 1.2 1 2.1 2.1 2.1H9.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M7.6 6.8 9.6 8.8l-2 2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SendArrowGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M6 10V2.4M2.8 5.4 6 2.2l3.2 3.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function splitFileName(name: string): { base: string; ext: string } {
  if (name.endsWith("/")) return { base: name, ext: "" };
  const dot = name.lastIndexOf(".");
  if (dot <= 0 || dot === name.length - 1) return { base: name, ext: "" };
  return { base: name.slice(0, dot), ext: name.slice(dot) };
}

const DOC_EXTS = new Set([".doc", ".docx", ".md"]);
const SHEET_EXTS = new Set([".xls", ".xlsx", ".csv"]);
const SLIDE_EXTS = new Set([".ppt", ".pptx"]);
const CODE_EXTS = new Set([".ts", ".tsx", ".js", ".json", ".css"]);

function FigmaMiniGlyph() {
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <circle cx="9.2" cy="7" r="2.2" fill="#1abcfe" />
      <path d="M4.8 9.2h2.2v2.2a2.2 2.2 0 1 1-2.2-2.2Z" fill="#0acf83" />
      <path d="M4.8 4.8h2.2v4.4H4.8a2.2 2.2 0 1 1 0-4.4Z" fill="#a259ff" />
      <path d="M4.8 2.6h2.2v2.2H4.8a1.1 1.1 0 1 1 0-2.2Z" fill="#f24e1e" />
      <path d="M7 2.6h2.2a1.1 1.1 0 1 1 0 2.2H7V2.6Z" fill="#ff7262" />
    </svg>
  );
}

export function renderBuiltInFileIcon(name: string): ReactNode {
  if (name.endsWith("/")) return <Folder className="size-3.5 text-palette-amber" />;
  const ext = splitFileName(name).ext.toLowerCase();
  if (DOC_EXTS.has(ext)) return <FileText className="size-3.5 text-blue-500" />;
  if (SHEET_EXTS.has(ext)) return <FileSpreadsheet className="size-3.5 text-emerald-500" />;
  if (SLIDE_EXTS.has(ext)) return <Presentation className="size-3.5 text-orange-500" />;
  if (ext === ".pdf") return <FileText className="size-3.5 text-rose-500" />;
  if (ext === ".fig") return <FigmaMiniGlyph />;
  if (CODE_EXTS.has(ext)) return <FileCode2 className="size-3.5 text-sky-500" />;
  return <File className="size-3.5 opacity-60" />;
}
