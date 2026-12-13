import { useLayoutEffect, useState, type RefObject } from "react";
import { motion, useReducedMotion } from "motion/react";
import { teamColor } from "./agent-mailroom.art.js";
import { mailStateOf, resolveDestination } from "./agent-mailroom.model.js";
import type { MailroomMail, MailroomTeam } from "./agent-mailroom.types.js";

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
  cx: number;
  cy: number;
}

interface LayoutBoxes {
  inbox?: Box;
  dispatcher?: Box;
  you?: Box;
  teams: Array<{ id: string; box: Box }>;
}

function measureBox(host: DOMRect, node: Element | null): Box | undefined {
  if (!node) return undefined;
  const r = node.getBoundingClientRect();
  return {
    left: r.left - host.left,
    right: r.right - host.left,
    top: r.top - host.top,
    bottom: r.bottom - host.top,
    cx: r.left - host.left + r.width / 2,
    cy: r.top - host.top + r.height / 2,
  };
}

function useMailroomBoxes(
  root: RefObject<HTMLDivElement | null>,
  teams: MailroomTeam[],
  narrow: boolean,
): LayoutBoxes {
  const [boxes, setBoxes] = useState<LayoutBoxes>({ teams: [] });
  useLayoutEffect(() => {
    if (narrow) return;
    const measure = () => {
      const el = root.current;
      if (!el) return;
      const host = el.getBoundingClientRect();
      const teamBoxes: Array<{ id: string; box: Box }> = [];
      for (const team of teams) {
        const box = measureBox(host, el.querySelector('[data-mr-team="' + team.id + '"]'));
        if (box) teamBoxes.push({ id: team.id, box });
      }
      setBoxes({
        inbox: measureBox(host, el.querySelector("[data-mr-inbox]")),
        dispatcher: measureBox(host, el.querySelector("[data-mr-dispatcher]")),
        you: measureBox(host, el.querySelector("[data-mr-you]")),
        teams: teamBoxes,
      });
    };
    const frame = requestAnimationFrame(measure);
    if (typeof ResizeObserver === "undefined" || !root.current) {
      return () => cancelAnimationFrame(frame);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(root.current);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [root, teams, narrow]);
  return boxes;
}

function branchPath(x1: number, y1: number, x2: number, y2: number): string {
  if (Math.abs(x1 - x2) < 2) return `M ${x1} ${y1} V ${y2}`;
  const midY = y1 + (y2 - y1) * 0.52;
  const dir = x2 > x1 ? 1 : -1;
  const r = Math.min(6, Math.abs(x2 - x1) / 2, Math.abs(midY - y1));
  return `M ${x1} ${y1} V ${midY - r} Q ${x1} ${midY} ${x1 + dir * r} ${midY} H ${x2 - dir * r} Q ${x2} ${midY} ${x2} ${midY + r} V ${y2}`;
}

function Connector(props: {
  d: string;
  p1: [number, number];
  p2: [number, number];
  active: boolean;
  color: string;
  reduced: boolean;
}) {
  const stroke = props.active ? props.color : "var(--ui-border)";
  return (
    <g>
      <path d={props.d} fill="none" stroke={stroke} strokeWidth={1.5} strokeLinecap="round" />
      {props.active && !props.reduced ? (
        <motion.path
          d={props.d}
          fill="none"
          stroke={props.color}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeDasharray="12 160"
          initial={{ strokeDashoffset: 172 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 1.15, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
        />
      ) : null}
      <circle
        cx={props.p1[0]}
        cy={props.p1[1]}
        r={3.2}
        fill="var(--ui-card)"
        stroke={stroke}
        strokeWidth={1.5}
      />
      <circle
        cx={props.p2[0]}
        cy={props.p2[1]}
        r={3.2}
        fill="var(--ui-card)"
        stroke={stroke}
        strokeWidth={1.5}
      />
    </g>
  );
}

function TeamBranches(props: {
  disp: Box;
  boxes: Array<{ id: string; box: Box }>;
  teams: MailroomTeam[];
  activeTeamId?: string;
  reduced: boolean;
}) {
  const count = props.boxes.length;
  return (
    <>
      {props.boxes.map(({ id, box }, index) => {
        const spread = count > 1 ? (index - (count - 1) / 2) * 52 : 0;
        const startX = props.disp.cx + spread;
        return (
          <Connector
            key={id}
            d={branchPath(startX, props.disp.bottom, box.cx, box.top)}
            p1={[startX, props.disp.bottom]}
            p2={[box.cx, box.top]}
            active={props.activeTeamId === id}
            color={teamColor(props.teams[index], index)}
            reduced={props.reduced}
          />
        );
      })}
    </>
  );
}

function TopConnectors(props: {
  boxes: LayoutBoxes;
  disp: Box;
  state?: ReturnType<typeof mailStateOf>;
  isYou: boolean;
  reduced: boolean;
}) {
  const { boxes, disp } = props;
  const portY = disp.top + 32;
  return (
    <>
      {boxes.inbox ? (
        <Connector
          d={`M ${boxes.inbox.right} ${portY} H ${disp.left}`}
          p1={[boxes.inbox.right, portY]}
          p2={[disp.left, portY]}
          active={props.state === "reading"}
          color="var(--mr-blue)"
          reduced={props.reduced}
        />
      ) : null}
      {boxes.you ? (
        <Connector
          d={`M ${disp.right} ${portY} H ${boxes.you.left}`}
          p1={[disp.right, portY]}
          p2={[boxes.you.left, portY]}
          active={props.state === "routing" && props.isYou}
          color="var(--mr-rose)"
          reduced={props.reduced}
        />
      ) : null}
    </>
  );
}

export function MailroomLines(props: {
  root: RefObject<HTMLDivElement | null>;
  teams: MailroomTeam[];
  active?: MailroomMail;
  narrow: boolean;
}) {
  const reduced = Boolean(useReducedMotion());
  const boxes = useMailroomBoxes(props.root, props.teams, props.narrow);
  if (props.narrow || !boxes.dispatcher) return null;

  const state = props.active ? mailStateOf(props.active) : undefined;
  const dest = props.active ? resolveDestination(props.teams, props.active.to) : undefined;
  const disp = boxes.dispatcher;

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-1 size-full overflow-visible"
    >
      <TopConnectors
        boxes={boxes}
        disp={disp}
        state={state}
        isYou={Boolean(dest?.isYou)}
        reduced={reduced}
      />
      <TeamBranches
        disp={disp}
        boxes={boxes.teams}
        teams={props.teams}
        activeTeamId={state === "routing" ? dest?.team?.id : undefined}
        reduced={reduced}
      />
    </svg>
  );
}
