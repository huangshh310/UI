import { cn } from "@matt-ui/utils";
import { MousePointer2 } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { measureCursors, type Placement } from "./agent-cursors.geometry.js";
import { CommentPin } from "./agent-cursors.popups.js";
import type { AgentCursor, AgentCursorsProps, CursorAgent } from "./agent-cursors.types.js";

const usePositions = (props: AgentCursorsProps) => {
  const { cursors, comments } = props;
  const page = useRef<HTMLDivElement>(null);
  const [positions, setPositions] = useState<ReturnType<typeof measureCursors>>();
  useLayoutEffect(() => {
    const node = page.current!;
    let frame: number;
    let active = true;
    const schedule = () => {
      if (!active) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        setPositions(measureCursors(node, cursors, comments ?? [])),
      );
    };
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    observer?.observe(node);
    const mutations = new MutationObserver(schedule);
    mutations.observe(node, {
      subtree: true,
      attributes: true,
      childList: true,
      characterData: true,
      attributeFilter: ["aria-controls"],
    });
    window.addEventListener("resize", schedule);
    if (
      comments?.some((comment) =>
        Object.values(cursors).some((cursor) => cursor?.block === comment.id),
      )
    )
      window.addEventListener("scroll", schedule, true);
    document.fonts?.ready.then(schedule);
    schedule();
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      mutations.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule, true);
    };
  }, [cursors, comments]);
  return { page, positions };
};

type PointerProps = {
  agent: CursorAgent;
  cursor: AgentCursor;
  spot: Placement;
  dim: boolean;
  formatCost: (amount: number) => string;
};
const CursorFlag = ({
  agent,
  cursor,
  formatCost,
}: Pick<PointerProps, "agent" | "cursor" | "formatCost">) => (
  <span className="absolute top-5 left-3.5 flex w-max max-w-44 flex-col gap-0.5 rounded-lg rounded-tl-sm bg-current px-2 py-1.5 text-[11px] leading-[14px] shadow-lg @max-[400px]:px-1.5 @max-[400px]:py-1">
    <span className="flex items-center justify-between gap-3 font-medium text-background">
      <span className="truncate">{agent.name}</span>
      {agent.cost !== undefined && (
        <span className="hidden rounded-sm bg-background/15 px-1 text-[10px] tabular-nums @min-[400px]:inline">
          {formatCost(agent.cost)}
        </span>
      )}
    </span>
    {cursor.doing && (
      <span className="hidden truncate text-background/90 @min-[400px]:inline">{cursor.doing}</span>
    )}
  </span>
);

const Pointer = ({ agent, cursor, spot, dim, formatCost }: PointerProps) => (
  <div
    aria-hidden="true"
    className={cn(
      "pointer-events-none absolute inset-0 text-foreground transition-opacity duration-(--ui-duration-normal) motion-reduce:transition-none",
      dim && "opacity-20",
    )}
    style={{ color: agent.color }}
  >
    {spot.boxes.map((box, i) => (
      <span
        key={i}
        className="absolute rounded-sm bg-current/15"
        style={{ left: box.x, top: box.y, width: box.width, height: box.height }}
      />
    ))}
    <div
      data-agent-pointer={agent.id}
      data-typing={cursor.typing || undefined}
      className="absolute top-0 left-0 origin-top-left"
      style={{ transform: "translate3d(" + spot.x + "px," + spot.y + "px,0)" }}
    >
      {cursor.typing && (
        <span
          data-caret=""
          className="absolute w-0.5 rounded-full bg-current"
          style={{ top: -spot.lineHeight * 0.6, height: spot.lineHeight }}
        />
      )}
      <MousePointer2
        className="absolute -top-0.5 -left-0.5 size-[22px] fill-current stroke-card drop-shadow-sm"
        strokeWidth={1.25}
      />
      <CursorFlag agent={agent} cursor={cursor} formatCost={formatCost} />
    </div>
  </div>
);

interface PageProps {
  props: AgentCursorsProps;
  following: string | null;
  formatCost: (amount: number) => string;
  children: React.ReactNode;
}
export const CursorPage = ({ props, following, formatCost, children }: PageProps) => {
  const { agents, cursors, height, comments, onReply, onResolveComment } = props;
  const { page, positions } = usePositions(props);
  return (
    <div className="relative overflow-hidden" style={{ height }}>
      <div ref={page} className="relative isolate">
        {children}
        {agents.map((agent) => {
          const cursor = Object.hasOwn(cursors, agent.id) ? cursors[agent.id] : null;
          const spot = positions?.placements.get(agent.id);
          return cursor && spot ? (
            <Pointer
              key={agent.id}
              agent={agent}
              cursor={cursor}
              spot={spot}
              dim={following !== null && following !== agent.id}
              formatCost={formatCost}
            />
          ) : null;
        })}
        {comments?.map((comment) => {
          const spot = positions?.pins.get(comment.id);
          return (
            spot && (
              <div key={comment.id} className="absolute" style={{ left: spot.x, top: spot.y }}>
                <CommentPin
                  comment={comment}
                  agent={agents.find((a) => a.id === comment.agent)}
                  onReply={onReply}
                  onResolveComment={onResolveComment}
                />
              </div>
            )
          );
        })}
      </div>
      {height !== undefined && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t from-card to-transparent"
        />
      )}
    </div>
  );
};
