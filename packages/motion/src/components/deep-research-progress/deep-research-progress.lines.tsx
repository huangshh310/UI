import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState, type RefObject } from "react";
import type { ResearchSection, ResearchSource } from "./deep-research-progress.types.js";

interface Line {
  key: string;
  d: string;
  source: string;
}

function measure(
  root: HTMLElement,
  sources: readonly ResearchSource[],
  sections: readonly ResearchSection[],
  active: string | null,
) {
  const bounds = root.getBoundingClientRect();
  const lines: Line[] = [];
  const dest = root.querySelectorAll("[data-research-section]");
  root.querySelectorAll("[data-research-source]").forEach((el, i) => {
    const source = sources[i];
    if (!source) return;
    if (active !== null ? source.id !== active : source.status !== "reading") return;
    const row = el.getBoundingClientRect();
    const box = el.parentElement!.getBoundingClientRect();
    const mid = row.y + row.height / 2;
    if (mid < box.top || mid > box.bottom) return;
    sections.forEach((section, j) => {
      if (!section.cites?.includes(source.id) && !source.sections?.includes(section.id)) return;
      const targetEl = dest[j];
      if (!targetEl) return;
      const target = targetEl.getBoundingClientRect();
      const x = row.right - bounds.x;
      const y = mid - bounds.y;
      const x2 = target.left - bounds.x;
      const y2 = target.top + target.height / 2 - bounds.y;
      const middle = (x + x2) / 2;
      lines.push({
        key: `${i}-${j}`,
        d: `M ${x} ${y} C ${middle} ${y} ${middle} ${y2} ${x2} ${y2}`,
        source: source.id,
      });
    });
  });
  return lines;
}

function useResearchLines(
  root: RefObject<HTMLDivElement | null>,
  sources: readonly ResearchSource[],
  sections: readonly ResearchSection[],
  active: string | null,
) {
  const [lines, setLines] = useState<Line[]>([]);

  useEffect(() => {
    const node = root.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    let frame = 0;
    const refresh = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (node.clientWidth >= 592) setLines(measure(node, sources, sections, active));
      });
    };
    const observer = new ResizeObserver(refresh);
    observer.observe(node);
    node.querySelectorAll("[data-research-section]").forEach((el) => observer.observe(el));
    node.addEventListener("scroll", refresh, true);
    refresh();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      node.removeEventListener("scroll", refresh, true);
    };
  }, [root, sources, sections, active]);
  return lines;
}

export function ResearchLines({
  root,
  sections,
  sources,
  active,
  running,
}: {
  root: RefObject<HTMLDivElement | null>;
  sections: readonly ResearchSection[];
  sources: readonly ResearchSource[];
  active: string | null;
  running: boolean;
}) {
  const reduced = useReducedMotion();
  const lines = useResearchLines(root, sources, sections, active);
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 hidden size-full @min-[620px]/research:block"
    >
      {lines.map((line) => {
        const strong = active === line.source;
        return (
          <g key={line.key} className="text-trail">
            <path
              d={line.d}
              stroke="currentColor"
              fill="none"
              strokeOpacity={strong ? 0.65 : 0.35}
              strokeWidth={1.25}
            />
            {running && !reduced && (
              <motion.path
                d={line.d}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeDasharray="6 80"
                animate={{ strokeDashoffset: [86, 0] }}
                transition={{ repeat: Infinity, duration: 1.4, ease: "linear" }}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
