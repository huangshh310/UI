/**
 * FlowBuilder 的纯逻辑：阅读顺序展开、增删移动、运行计时与汇总。
 * 路径只有一层：branch 步骤的 paths 内不再嵌套 branch。
 */
import type {
  FlowBuilderLabels,
  FlowPath,
  FlowStatus,
  FlowStatusMap,
  FlowStep,
  FlowStepKind,
  FlowTemplate,
} from "./flow-builder.types.js";

/** 步骤在流程中的位置：主序列，或某条路径内部 */
export interface FlowLocation {
  pathId: string | null;
  index: number;
}

/** 阅读顺序中的一个节点 */
export interface FlowEntry {
  step: FlowStep;
  location: FlowLocation;
}

let uid = 0;
/** 生成组件内部使用的唯一 id */
export const flowUid = (prefix: string) => `${prefix}-${++uid}`;

/** 按阅读顺序展开全部步骤：主序列，遇到 branch 依次进入各路径 */
export function flowEntries(steps: readonly FlowStep[]): FlowEntry[] {
  const out: FlowEntry[] = [];
  steps.forEach((step, index) => {
    out.push({ step, location: { pathId: null, index } });
    for (const path of step.paths ?? []) {
      path.steps.forEach((inner, innerIndex) => {
        out.push({ step: inner, location: { pathId: path.id, index: innerIndex } });
      });
    }
  });
  return out;
}

/** 找到步骤所在位置 */
export function flowLocate(steps: readonly FlowStep[], id: string): FlowLocation | null {
  const found = flowEntries(steps).find((entry) => entry.step.id === id);
  return found ? found.location : null;
}

/** 取出某个位置所在的序列 */
function listAt(steps: readonly FlowStep[], pathId: string | null): readonly FlowStep[] {
  if (pathId === null) return steps;
  for (const step of steps) {
    const path = step.paths?.find((candidate) => candidate.id === pathId);
    if (path) return path.steps;
  }
  return [];
}

/** 在指定位置替换序列；pathId 为 null 时替换主序列 */
function withList(
  steps: readonly FlowStep[],
  pathId: string | null,
  next: readonly FlowStep[],
): FlowStep[] {
  if (pathId === null) return [...next];
  return steps.map((step) => {
    if (!step.paths?.some((path) => path.id === pathId)) return step;
    return {
      ...step,
      paths: step.paths.map((path) => (path.id === pathId ? { ...path, steps: [...next] } : path)),
    };
  });
}

/** 在位置处插入一个步骤 */
export function flowInsert(
  steps: readonly FlowStep[],
  location: FlowLocation,
  step: FlowStep,
): FlowStep[] {
  const list = listAt(steps, location.pathId);
  const next = [...list.slice(0, location.index), step, ...list.slice(location.index)];
  return withList(steps, location.pathId, next);
}

export interface FlowRemoval {
  steps: FlowStep[];
  /** 删除后应获得焦点的步骤 id（被删步骤的前一个） */
  focusId: string | null;
}

/** branch 被删时接回主序列的步骤：第一条路径的内容 */
function promotedSteps(step: FlowStep): FlowStep[] {
  if (step.kind !== "branch") return [];
  return step.paths?.[0]?.steps ?? [];
}

/**
 * 删除步骤：branch 被删时把第一条路径的步骤接回主序列；
 * 焦点交给被删步骤的前一个（同序列内）；路径删空时回退到阅读顺序的前一步。
 */
export function flowRemove(steps: readonly FlowStep[], id: string): FlowRemoval {
  const entries = flowEntries(steps);
  const at = entries.findIndex((entry) => entry.step.id === id);
  const entry = entries[at];
  if (!entry) return { steps: [...steps], focusId: null };
  const { pathId, index } = entry.location;
  const list = listAt(steps, pathId);
  const nextList = [
    ...list.slice(0, index),
    ...promotedSteps(entry.step),
    ...list.slice(index + 1),
  ];
  const next = withList(steps, pathId, nextList);
  const focus = nextList[index - 1] ?? nextList[index] ?? entries[at - 1]?.step;
  return { steps: next, focusId: focus ? focus.id : null };
}

/** 在同序列内上移/下移一步；越界时返回原数组引用（调用方据此判断无变更） */
export function flowMove(steps: readonly FlowStep[], id: string, delta: -1 | 1): FlowStep[] {
  const location = flowLocate(steps, id);
  if (!location) return steps as FlowStep[];
  const list = listAt(steps, location.pathId);
  const target = location.index + delta;
  if (target < 0 || target >= list.length) return steps as FlowStep[];
  if (list[target]?.kind === "trigger" || list[location.index]?.kind === "trigger")
    return steps as FlowStep[];
  const next = [...list];
  const moved = next.splice(location.index, 1)[0];
  if (!moved) return steps as FlowStep[];
  next.splice(target, 0, moved);
  return withList(steps, location.pathId, next);
}

/** 由模板实例化一个新步骤；branch 模板的 paths 变成空的命名路径 */
export function flowFromTemplate(template: FlowTemplate, labels: FlowBuilderLabels): FlowStep {
  const step: FlowStep = {
    id: flowUid("step"),
    kind: template.kind,
    title: template.title,
    detail: template.detail,
    icon: template.icon,
  };
  if (template.kind === "branch") {
    const paths = template.paths ?? [{ label: labels.branchYes }, { label: labels.branchNo }];
    step.paths = paths.map((path): FlowPath => ({
      id: path.id ?? flowUid("path"),
      label: path.label,
      steps: [],
    }));
  }
  return step;
}

/** 步骤的生效状态：所在路径被 skipped 时整步视为 skipped */
export function flowStatusOf(
  status: FlowStatusMap | undefined,
  step: FlowStep,
  pathId: string | null,
): FlowStatus {
  if (!status) return "idle";
  if (pathId !== null && status[pathId] === "skipped") return "skipped";
  return status[step.id] ?? "idle";
}

export interface FlowRunSummary {
  tone: "ok" | "bad" | "run";
  label: string;
  text: string;
}

/** 底部运行汇总；没有任何非 idle 状态时返回 null（显示操作提示） */
export function flowSummary(
  entries: readonly FlowEntry[],
  status: FlowStatusMap | undefined,
  labels: FlowBuilderLabels,
): FlowRunSummary | null {
  if (!status) return null;
  const counts: Record<FlowStatus, number> = {
    idle: 0,
    running: 0,
    done: 0,
    failed: 0,
    skipped: 0,
  };
  let running: FlowStep | null = null;
  for (const entry of entries) {
    const value = flowStatusOf(status, entry.step, entry.location.pathId);
    counts[value] += 1;
    if (value === "running") running = entry.step;
  }
  if (running) return { tone: "run", label: labels.statusRunning, text: running.title };
  if (counts.failed > 0) {
    return {
      tone: "bad",
      label: labels.statusFailed,
      text: labels.summaryFailed(counts.failed, entries.length),
    };
  }
  if (counts.done > 0) {
    return { tone: "ok", label: labels.statusPassed, text: labels.summaryPassed(counts.done) };
  }
  return null;
}

const KIND_LABEL_KEYS = {
  trigger: "kindTrigger",
  action: "kindAction",
  agent: "kindAgent",
  branch: "kindBranch",
  wait: "kindWait",
} as const satisfies Record<FlowStepKind, keyof FlowBuilderLabels>;

/** 未运行时标签上的类别名 */
export const flowKindLabel = (kind: FlowStepKind, labels: FlowBuilderLabels): string =>
  labels[KIND_LABEL_KEYS[kind]];

const STATUS_LABEL_KEYS = {
  running: "statusRunning",
  done: "statusPassed",
  failed: "statusFailed",
  skipped: "statusSkipped",
} as const satisfies Record<Exclude<FlowStatus, "idle">, keyof FlowBuilderLabels>;

/** 运行中状态标签的文案 */
export const flowStatusLabel = (
  status: Exclude<FlowStatus, "idle">,
  labels: FlowBuilderLabels,
): string => labels[STATUS_LABEL_KEYS[status]];
