import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@matt-ui/utils";

interface TreeLink {
  d: string;
  branch: number;
  pick: boolean;
}

function elbow(x: number, y: number, endX: number, endY: number, vertical: boolean) {
  const delta = endY - y;
  const radius = Math.min(7, (endX - x) / 2, Math.abs(delta) / 2);
  const turn = Math.sign(delta) * radius;
  const middle = (x + endX) / 2;
  const start = vertical
    ? `M${x} ${y}`
    : `M${x} ${y} H${middle - radius} q${radius} 0 ${radius} ${turn}`;
  return `${start} V${endY - turn} q0 ${turn} ${radius} ${turn} H${endX}`;
}

function treeRoutes(tree: HTMLElement) {
  const origin = tree.getBoundingClientRect();
  const root = tree.querySelector("[data-tree-root]")!.getBoundingClientRect();
  const routes: TreeLink[] = [];
  function link(from: DOMRect, to: DOMRect, branch: number, pick: boolean, inset?: number) {
    if (!to.width) return;
    const x = (inset === undefined ? from.right : from.left + inset) - origin.left;
    const y = (inset === undefined ? from.top + from.height / 2 : from.bottom) - origin.top;
    routes.push({
      branch,
      pick,
      d: elbow(
        x,
        y,
        to.left - origin.left,
        to.top + to.height / 2 - origin.top,
        inset !== undefined,
      ),
    });
  }
  tree.querySelectorAll<HTMLElement>("[data-tree-branch]").forEach((row, index) => {
    const option = row.firstElementChild!.getBoundingClientRect();
    const narrow = option.left < root.right;
    const pick = row.hasAttribute("data-pick");
    link(root, option, index, pick, narrow ? 18 : undefined);
    const target = row.querySelector("[data-tree-target]")?.getBoundingClientRect();
    if (!target) return;
    link(option, target, index, pick, narrow ? 16 : undefined);
    row
      .querySelectorAll("[data-child-card]")
      .forEach((child) =>
        link(
          target,
          child.getBoundingClientRect(),
          index,
          pick && child.hasAttribute("data-pick"),
          14,
        ),
      );
  });
  return routes;
}

export function TreeLines({ active, selected }: { active: number | null; selected?: number }) {
  const svg = useRef<SVGSVGElement>(null);
  const [links, setLinks] = useState<TreeLink[]>([]);
  useLayoutEffect(() => {
    const tree = svg.current!.parentElement!;
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setLinks(treeRoutes(tree)));
    observer.observe(tree);
    tree
      .querySelectorAll(
        "[data-tree-root],[data-tree-branch],[data-tree-target],[data-child-card],[data-tree-option]",
      )
      .forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  return (
    <svg
      ref={svg}
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
      fill="none"
      stroke="currentColor"
    >
      {links.map(({ branch, pick, d }, i) => (
        <path
          key={i}
          d={d}
          className={cn(
            "transition-colors duration-(--ui-duration-normal) motion-reduce:transition-none",
            active === null
              ? pick
                ? "text-trail/45"
                : "text-foreground/10"
              : active === branch
                ? "text-trail/60"
                : "text-foreground/5",
            selected !== undefined && selected !== branch && "hidden",
          )}
        />
      ))}
    </svg>
  );
}
