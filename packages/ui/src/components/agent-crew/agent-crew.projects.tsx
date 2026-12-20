import { Select } from "@base-ui/react/select";
import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, Folder } from "lucide-react";
import type { ReactNode } from "react";
import type { AgentCrewBaseProps, AgentCrewLabels, CrewProject } from "./agent-crew.types.js";
import { crewFocus } from "./agent-crew.variants.js";

const ProjectOption = ({ item, labels }: { item: CrewProject; labels: AgentCrewLabels }) => (
  <Select.Item
    value={item.id}
    className="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2 text-xs outline-none data-highlighted:bg-accent [@media(pointer:coarse)]:min-h-11"
  >
    <Folder className="size-3 shrink-0" aria-hidden="true" />
    <Select.ItemText className="min-w-0 flex-1 truncate">{item.name}</Select.ItemText>
    {!!item.working && (
      <span className="shrink-0 text-info">{labels.projectWorking(item.working)}</span>
    )}
    {!!item.needsYou && (
      <span className="shrink-0 text-warning">{labels.projectNeedsYou(item.needsYou)}</span>
    )}
    <Select.ItemIndicator>
      <Check aria-hidden="true" className="size-3" />
    </Select.ItemIndicator>
  </Select.Item>
);

const ProjectListPopup = ({
  projects,
  labels,
}: {
  projects: readonly CrewProject[];
  labels: AgentCrewLabels;
}) => (
  <Select.Portal>
    <Select.Positioner
      align="start"
      sideOffset={4}
      alignItemWithTrigger={false}
      className="z-(--ui-z-popover) outline-none"
    >
      <Select.Popup className="box-border w-[296px] max-w-[var(--available-width)] overflow-hidden rounded-xl border border-solid border-border bg-popover p-1 font-sans text-popover-foreground shadow-lg outline-none">
        <Select.List className="max-h-[var(--available-height)] overflow-y-auto">
          {projects.map((item) => (
            <ProjectOption key={item.id} item={item} labels={labels} />
          ))}
        </Select.List>
      </Select.Popup>
    </Select.Positioner>
  </Select.Portal>
);

type SwitchProps = Pick<AgentCrewBaseProps, "projects"> & {
  projectId?: string;
  onSelectProject?: (id: string) => void;
  titleNode: ReactNode;
  titleText: string;
  labels: AgentCrewLabels;
};

const ProjectSwitch = ({
  projects,
  projectId,
  onSelectProject,
  titleNode,
  titleText,
  labels,
}: SwitchProps) => {
  if (!projects?.length || !onSelectProject) {
    return (
      <span className="truncate font-medium" title={titleText}>
        {titleNode}
      </span>
    );
  }
  return (
    <Select.Root
      value={projectId ?? projects[0]!.id}
      onValueChange={(value) => {
        if (value !== null) onSelectProject(value);
      }}
    >
      <Select.Trigger
        aria-label={labels.switchProject(titleText)}
        className={cn(
          crewFocus,
          "-ml-1 flex h-7 min-w-0 items-center gap-1.5 rounded-md border-0 bg-transparent px-1 font-sans text-[13px] font-medium text-foreground hover:bg-accent data-popup-open:bg-accent [@media(pointer:coarse)]:h-10",
        )}
      >
        <Folder aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
        <span className="truncate" title={titleText}>
          {titleNode}
        </span>
        <ChevronDown aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
      </Select.Trigger>
      <ProjectListPopup projects={projects} labels={labels} />
    </Select.Root>
  );
};

export interface CrewHeaderStats {
  working: number;
  needs: number;
  total: number;
}

export const CrewHeader = ({
  stats,
  ...props
}: SwitchProps & { stats: CrewHeaderStats | null }) => (
  <div data-slot="agent-crew-header" className="flex min-h-7 items-center justify-between gap-2">
    <ProjectSwitch {...props} />
    {stats && (
      <span className="flex shrink-0 items-center gap-2 whitespace-nowrap text-[11px] tabular-nums @min-[480px]:text-xs">
        {stats.working > 0 && (
          <span className="text-info">{props.labels.workingCount(stats.working)}</span>
        )}
        {stats.needs > 0 && (
          <span className="text-warning">{props.labels.needsYouCount(stats.needs)}</span>
        )}
        <span className="hidden text-muted-foreground @min-[340px]:inline">
          {props.labels.totalCount(stats.total)}
        </span>
      </span>
    )}
  </div>
);
