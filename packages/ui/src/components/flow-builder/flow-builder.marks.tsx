/**
 * FlowBuilder 的图形：步骤图标（lucide）与 agent 像素点阵标记。
 */
import {
  Clock,
  Database,
  GitFork,
  Globe,
  ListChecks,
  Mail,
  MessageSquare,
  Hash,
  User,
  Webhook,
  Zap,
  CalendarClock,
  ClipboardList,
} from "lucide-react";
import type { ComponentType } from "react";
import type { FlowStepIcon } from "./flow-builder.types.js";
import { flowBuilderMark, flowBuilderMarkCell } from "./flow-builder.variants.js";

const ICONS: Record<FlowStepIcon, ComponentType<{ "aria-hidden"?: boolean | "true" }>> = {
  webhook: Webhook,
  schedule: CalendarClock,
  form: ClipboardList,
  mail: Mail,
  message: MessageSquare,
  slack: Hash,
  database: Database,
  http: Globe,
  wait: Clock,
  branch: GitFork,
  user: User,
  task: ListChecks,
  flash: Zap,
};

export function FlowIcon({ icon }: { icon: FlowStepIcon }) {
  const Glyph = ICONS[icon] ?? Zap;
  return <Glyph aria-hidden="true" />;
}

/** 点阵从左上到右下分批闪烁。 */
const MARK_CELLS = [true, true, true, false, true, false, true, false, true];

export function FlowMark() {
  return (
    <span data-slot="flow-builder-mark" className={flowBuilderMark} aria-hidden="true">
      {MARK_CELLS.map((on, index) => (
        <i
          key={index}
          data-slot={on ? "flow-builder-mark-on" : undefined}
          className={flowBuilderMarkCell}
          style={
            on
              ? {
                  animationDelay: `calc(var(--ui-duration-slow) * ${Math.floor(index / 3) + (index % 3)} / 3)`,
                }
              : undefined
          }
        />
      ))}
    </span>
  );
}
