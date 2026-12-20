import { Clock } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@matt-ui/utils";
import { MailPixelMark, SourceGlyph, teamColor } from "./agent-mailroom.art.js";
import { formatMailCount, type OpenMail } from "./agent-mailroom.model.js";
import { mailroomStates } from "./agent-mailroom.variants.js";
import type { AgentMailroomLabels, MailroomMail, MailroomTeam } from "./agent-mailroom.types.js";

function TeamMailCard(props: {
  item: MailroomMail;
  team: MailroomTeam;
  color: string;
  reduced: boolean;
  onOpen: OpenMail;
}) {
  const { item, team } = props;
  const agent = team.agents.find((candidate) => candidate.id === item.to);
  return (
    <motion.button
      layout={!props.reduced}
      initial={props.reduced ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      type="button"
      data-slot="agent-mailroom-card"
      className={mailroomStates.mailCard}
      onClick={(event) => props.onOpen(item, event.currentTarget)}
    >
      <span className="flex min-w-0 items-start gap-2">
        <span className="mt-0.5">
          <SourceGlyph source={item.source} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-[13px] font-semibold text-foreground">{item.subject}</span>
          <span className="truncate text-xs text-muted-foreground">{item.from}</span>
        </span>
      </span>
      <span className="flex min-w-0 items-center justify-between gap-2 pt-0.5 text-[11px] text-muted-foreground">
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <MailPixelMark id={agent?.id ?? team.id} color={props.color} size={11} />
          <span className="truncate">{agent?.name ?? team.name}</span>
        </span>
        {item.at ? (
          <span className="inline-flex shrink-0 items-center gap-1 tabular-nums">
            <Clock aria-hidden="true" size={11} />
            <span>{item.at}</span>
          </span>
        ) : null}
      </span>
      <span className="sr-only">，{team.name}</span>
    </motion.button>
  );
}

function TeamColumn(props: {
  team: MailroomTeam;
  index: number;
  items: MailroomMail[];
  reduced: boolean;
  labels: AgentMailroomLabels;
  formatValue?: (value: number) => string;
  onOpen: OpenMail;
}) {
  const { team, items, labels } = props;
  const color = teamColor(team, props.index);
  const total = (team.count ?? 0) + items.length;
  return (
    <div data-slot="agent-mailroom-team" data-mr-team={team.id} className={mailroomStates.column}>
      <div className="flex items-center justify-between gap-2 px-1 pb-0.5">
        <span className="inline-flex shrink-0 items-center gap-1" aria-hidden="true">
          {team.agents.slice(0, 3).map((agent) => (
            <MailPixelMark key={agent.id} id={agent.id} color={color} size={11} />
          ))}
        </span>
        <span className="truncate text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
          {team.name}
        </span>
        <span className="shrink-0 text-[11px] font-medium tabular-nums text-muted-foreground">
          {formatMailCount(total, props.formatValue)}
        </span>
      </div>
      <div className="flex flex-col gap-2">
        {items.length === 0 ? (
          <div className="flex h-[88px] items-center justify-center rounded-xl border border-dashed border-border text-[11px] text-muted-foreground">
            {labels.teamEmpty}
          </div>
        ) : (
          items.map((item) => (
            <TeamMailCard
              key={item.id}
              item={item}
              team={team}
              color={color}
              reduced={props.reduced}
              onOpen={props.onOpen}
            />
          ))
        )}
      </div>
    </div>
  );
}

export function MailroomBoard(props: {
  teams: MailroomTeam[];
  byTeam: Map<string, MailroomMail[]>;
  narrow: boolean;
  labels: AgentMailroomLabels;
  formatValue?: (value: number) => string;
  onOpen: OpenMail;
}) {
  const reduced = Boolean(useReducedMotion());
  const cols = props.narrow
    ? "grid-cols-1"
    : props.teams.length === 2
      ? "grid-cols-2"
      : "grid-cols-3";
  return (
    <div data-slot="agent-mailroom-board" className={cn("grid gap-3.5", cols)}>
      {props.teams.map((team, index) => (
        <TeamColumn
          key={team.id}
          team={team}
          index={index}
          items={props.byTeam.get(team.id) ?? []}
          reduced={reduced}
          labels={props.labels}
          formatValue={props.formatValue}
          onOpen={props.onOpen}
        />
      ))}
    </div>
  );
}
