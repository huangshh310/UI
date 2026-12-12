import { Select } from "@base-ui/react/select";
import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, Folder } from "lucide-react";
import type { AgentCrewProps, CrewProject } from "./agent-crew.types.js";
import { crewFocus } from "./agent-crew.variants.js";

const ProjectOption = ({ item }: { item: CrewProject }) => (
  <Select.Item
    value={item.id}
    className="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2 text-xs outline-none data-highlighted:bg-accent [@media(pointer:coarse)]:min-h-11"
  >
    <Folder className="size-3 shrink-0" aria-hidden="true" />
    <Select.ItemText className="min-w-0 flex-1 truncate">{item.name}</Select.ItemText>
    {!!item.working && <span className="shrink-0 text-info">{item.working} 工作中</span>}
    {!!item.needsYou && <span className="shrink-0 text-warning">{item.needsYou} 待处理</span>}
    <Select.ItemIndicator>
      <Check aria-hidden="true" className="size-3" />
    </Select.ItemIndicator>
  </Select.Item>
);

type SwitchProps = Pick<AgentCrewProps, "projects" | "project" | "onProjectChange"> & {
  name: string;
};
const ProjectSwitch = ({ projects, project, onProjectChange, name }: SwitchProps) => {
  if (!projects?.length || !onProjectChange)
    return (
      <span className="truncate font-medium" title={name}>
        {name}
      </span>
    );
  return (
    <Select.Root
      value={project ?? projects[0]!.id}
      onValueChange={(value) => {
        if (value !== null) onProjectChange(value);
      }}
    >
      <Select.Trigger
        aria-label={`切换项目：${name}`}
        className={cn(
          crewFocus,
          "-ml-1 flex h-7 min-w-0 items-center gap-1.5 rounded-md border-0 bg-transparent px-1 font-sans text-[13px] font-medium text-foreground hover:bg-accent data-popup-open:bg-accent [@media(pointer:coarse)]:h-10",
        )}
      >
        <Folder aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
        <span className="truncate" title={name}>
          {name}
        </span>
        <ChevronDown aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
      </Select.Trigger>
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
                <ProjectOption key={item.id} item={item} />
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
};

export const CrewHeader = ({
  working,
  needs,
  total,
  ...props
}: SwitchProps & { working: number; needs: number; total: number }) => (
  <div className="order-first flex min-h-7 items-center justify-between gap-2">
    <ProjectSwitch {...props} />
    <span className="flex shrink-0 items-center gap-2 whitespace-nowrap text-[11px] tabular-nums @min-[480px]:text-xs">
      {working > 0 && <span className="text-info">{working} 名工作中</span>}
      {needs > 0 && <span className="text-warning">{needs} 名待处理</span>}
      <span className="hidden text-muted-foreground @min-[340px]:inline">共 {total} 名</span>
    </span>
  </div>
);
