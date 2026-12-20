import { useId } from "react";
import { useFinderText } from "./agent-finder.context.js";
import { finderFileType } from "./agent-finder.model.js";
import type { FinderAgent, FinderFile } from "./agent-finder.types.js";

export const FolderProgress = ({
  value,
  preview,
}: {
  value: number | undefined;
  preview?: boolean;
}) => (
  <span
    className={
      preview
        ? "block h-[3px] w-[72px] overflow-hidden rounded-full bg-foreground/10"
        : "absolute inset-x-3.5 bottom-1 h-[4px] overflow-hidden rounded-full bg-foreground/10"
    }
  >
    <span
      data-indeterminate={value === undefined || undefined}
      className="block h-full rounded-full bg-(--finder-blue) transition-[width] duration-(--ui-duration-normal)"
      style={{ width: value === undefined ? "30%" : Math.max(0, Math.min(value, 1)) * 100 + "%" }}
    />
  </span>
);

// 每个数字是一个 3 × 3 点阵，按智能体标识选取，排序、刷新都不会改变图案。
const finderMarks = [0b111000111, 0b101101010, 0b101010101, 0b111101000, 0b010111010, 0b000111111];

function FolderMark({ id }: { id: string }) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  const mark = finderMarks[hash % finderMarks.length]!;
  return (
    <g fill="oklch(from currentColor 0.45 calc(c * 0.6) 246)" opacity="0.65">
      {Array.from({ length: 9 }, (_, i) =>
        mark & (1 << i) ? (
          <rect
            key={i}
            x={29 + (i % 3) * 8}
            y={35 + Math.floor(i / 3) * 8}
            width="6"
            height="6"
            rx="1.5"
          />
        ) : null,
      )}
    </g>
  );
}

function FolderArt({ id, compact }: { id: string; compact: boolean }) {
  const uid = useId();
  return (
    <svg viewBox="0 0 80 80" className="block size-full text-signal">
      <defs>
        <linearGradient id={`${uid}-tab`} x2="0" y2="1">
          <stop stopColor="oklch(from currentColor 0.68 calc(c * 0.75) 248)" />
          <stop offset="0.28" stopColor="oklch(from currentColor 0.51 calc(c * 0.7) 249)" />
        </linearGradient>
        <linearGradient id={`${uid}-face`} x2="0" y2="1">
          <stop stopColor="oklch(from currentColor 0.92 calc(c * 0.28) 229)" />
          <stop offset="0.06" stopColor="oklch(from currentColor 0.81 calc(c * 0.52) 235)" />
          <stop offset="0.9" stopColor="oklch(from currentColor 0.72 calc(c * 0.66) 242)" />
          <stop offset="1" stopColor="oklch(from currentColor 0.67 calc(c * 0.7) 245)" />
        </linearGradient>
      </defs>
      <rect x="2" y="23" width="76" height="51" rx="6" fill="currentColor" fillOpacity="0.14" />
      <path d="M3 28V14Q3 8 9 8H27C33 8 33 15 39 15H71Q77 15 77 21V28Z" fill={`url(#${uid}-tab)`} />
      <path d="M5 22Q5 19 10 19H70Q75 19 75 22" className="fill-primary-foreground" opacity="0.6" />
      <rect x="1" y="20" width="78" height="52" rx="6" fill={`url(#${uid}-face)`} />
      {!compact && (
        <>
          <path
            d="M2 27Q2 21 8 21H72Q78 21 78 27M4 66Q4 70 9 70H71Q76 70 76 66"
            fill="none"
            className="stroke-primary-foreground"
            strokeOpacity="0.35"
          />
          <FolderMark id={id} />
        </>
      )}
    </svg>
  );
}

function PaperShape({ lined }: { lined: boolean }) {
  const uid = useId();
  return (
    <svg viewBox="0 0 80 80" className="block size-full text-signal">
      <defs>
        <linearGradient id={`${uid}-paper`} x2="0" y2="1">
          <stop stopColor="oklch(from currentColor 1 0 h)" />
          <stop offset="1" stopColor="oklch(from currentColor 0.95 calc(c * 0.025) h)" />
        </linearGradient>
        <linearGradient id={`${uid}-fold`} x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="oklch(from currentColor 0.84 calc(c * 0.04) h)" />
          <stop offset="0.5" stopColor="oklch(from currentColor 0.98 0 h)" />
        </linearGradient>
      </defs>
      <path
        d="M16 3H48L69 24V76Q69 80 65 80H16Q11 80 11 75V8Q11 3 16 3Z"
        fill="oklch(from currentColor 0.3 calc(c * 0.12) h)"
        fillOpacity="0.2"
      />
      <path
        d="M16 1H48L69 22V73Q69 78 64 78H16Q11 78 11 73V6Q11 1 16 1Z"
        fill={`url(#${uid}-paper)`}
        stroke="oklch(from currentColor 0.5 calc(c * 0.1) h)"
        strokeOpacity="0.32"
      />
      <path d="M47 2V18Q47 25 54 25L69 22Z" fill="currentColor" fillOpacity="0.1" />
      <path d="M48 1V16Q48 22 54 22H69Z" fill={`url(#${uid}-fold)`} />
      {lined && (
        <path
          d="M27 32H53M27 40H53M27 48H44"
          stroke="currentColor"
          strokeWidth="3"
          strokeOpacity="0.5"
        />
      )}
    </svg>
  );
}
function FileArt({ file, compact }: { file: FinderFile; compact: boolean }) {
  const { labels } = useFinderText();
  const dot = file.name.lastIndexOf(".");
  return (
    <>
      <PaperShape lined={!compact && !file.logo} />
      {!compact && (
        <>
          {file.logo != null && (
            <span className="absolute inset-[33%] grid place-items-center overflow-hidden text-[0.3em] leading-none text-[oklch(from_var(--ui-signal,var(--signal))_0.35_0.02_h)] [&>*]:size-full">
              {file.logo}
            </span>
          )}
          <span className="absolute inset-x-[17%] bottom-[7%] truncate text-center font-sans text-[0.13em] leading-none font-medium text-[oklch(from_var(--ui-signal,var(--signal))_0.5_0.01_h)]">
            {dot > 0 && dot < file.name.length - 1
              ? file.name.slice(dot + 1).toUpperCase()
              : finderFileType(file, labels)}
          </span>
        </>
      )}
    </>
  );
}

export function FinderIcon({
  agent,
  file,
  size,
}: {
  agent: FinderAgent;
  file?: FinderFile | undefined;
  size: number;
}) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none relative inline-block shrink-0 align-middle leading-none select-none"
      style={{ width: size, height: size, fontSize: size }}
    >
      {file ? (
        <FileArt file={file} compact={size < 32} />
      ) : (
        <FolderArt id={agent.id} compact={size < 32} />
      )}
    </span>
  );
}
