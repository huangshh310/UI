import { cn } from "@matt-ui/utils";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

function useCaseWidth(width: number) {
  const viewport = useRef<HTMLDivElement>(null);
  const [availableWidth, setAvailableWidth] = useState(width);
  const [edges, setEdges] = useState(0);
  const scale = Math.max(0.62, Math.min(1, availableWidth / width));
  const scrollable = width * scale > availableWidth + 1;
  useLayoutEffect(() => {
    const el = viewport.current!;
    if (typeof ResizeObserver === "undefined") return;
    const update = () => {
      setAvailableWidth(el.clientWidth);
      setEdges(caseEdges(el));
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    update();
    return () => observer.disconnect();
  }, []);
  return { viewport, scale, scrollable, edges, setEdges };
}
export function CaseViewport({
  width,
  close,
  children,
}: {
  width: number;
  close: () => void;
  children: (scale: number) => ReactNode;
}) {
  const { viewport, scale, scrollable, edges, setEdges } = useCaseWidth(width);
  return (
    <div className="relative mx-auto" style={{ maxWidth: width + 8 }}>
      <div
        ref={viewport}
        data-slot="case-scroll"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏下需允许键盘横向滚动
        tabIndex={scrollable ? 0 : undefined}
        className={cn(
          "box-border overflow-x-auto rounded-md outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring [scrollbar-width:none]",
          scrollable && "overscroll-x-contain",
        )}
        onScroll={(e) => {
          setEdges(caseEdges(e.currentTarget));
          close();
        }}
      >
        <div className="mx-auto pb-1" style={{ width, zoom: scale }}>
          {children(scale)}
        </div>
      </div>
      {scrollable && edges !== 0 && (
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-y-0 w-5 from-background to-transparent",
            edges === 3
              ? "inset-x-0 w-full bg-[linear-gradient(to_right,var(--ui-background,var(--background)),transparent_20px,transparent_calc(100%-20px),var(--ui-background,var(--background)))]"
              : edges === 1
                ? "left-0 bg-linear-to-r"
                : "right-0 bg-linear-to-l",
          )}
        />
      )}
    </div>
  );
}
function caseEdges(el: HTMLDivElement) {
  return (
    (el.scrollLeft > 1 ? 1 : 0) + (el.scrollLeft + el.clientWidth < el.scrollWidth - 1 ? 2 : 0)
  );
}
