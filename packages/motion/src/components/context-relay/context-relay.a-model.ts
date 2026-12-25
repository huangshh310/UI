import type {
  ContextRelayData,
  ContextRelayLabels,
  RelayBridgeState,
  RelayContextLevel,
  RelayHandoff,
  RelayInstance,
  RelayInstanceStatus,
  RelayLaneModel,
  RelayTask,
} from "./context-relay.types.js";

export const CTXR_DEFAULT_SLOTS = 2;
export const CTXR_MIN_SLOTS = 1;
export const CTXR_MAX_SLOTS = 4;
export const CTXR_DEFAULT_WARN_AT = 0.8;
export const CTXR_CRITICAL_AT = 0.95;

export const clampRelaySlots = (slots?: number): number => {
  if (typeof slots !== "number" || !Number.isFinite(slots)) return CTXR_DEFAULT_SLOTS;
  return Math.min(CTXR_MAX_SLOTS, Math.max(CTXR_MIN_SLOTS, Math.trunc(slots)));
};

export const clampRelayWarnAt = (warnAt?: number): number => {
  if (typeof warnAt !== "number" || !Number.isFinite(warnAt)) return CTXR_DEFAULT_WARN_AT;
  return Math.min(0.95, Math.max(0.1, warnAt));
};

export const formatRelayTokens = (count: number): string => {
  if (!Number.isFinite(count) || count <= 0) return "0";
  if (count < 1000) return `${Math.round(count)}`;
  const thousands = count / 1000;
  if (thousands >= 10) return `${Math.round(thousands)}k`;
  const rounded = Math.round(thousands * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}k`;
};

export const computeContextRatio = (used: number, limit: number): number => {
  if (!Number.isFinite(used) || !Number.isFinite(limit) || limit <= 0) return 0;
  return Math.min(1, Math.max(0, used / limit));
};

export const resolveContextLevel = (
  status: RelayInstanceStatus,
  ratio: number,
  warnAt: number,
): RelayContextLevel => {
  if (status === "retired") return "retired";
  if (ratio >= CTXR_CRITICAL_AT) return "critical";
  if (ratio >= warnAt) return "warn";
  return "normal";
};

export const resolveInstanceStatusLabel = (
  status: RelayInstanceStatus,
  labels: ContextRelayLabels,
): string => {
  if (status === "working") return labels.statusWorking;
  if (status === "handing-off") return labels.statusHandingOff;
  if (status === "done") return labels.statusDone;
  if (status === "retired") return labels.statusRetired;
  return labels.statusIdle;
};

const hashRelaySeed = (input: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

/** 按实例 id 生成左右对称的 3×3 点阵，避免无自定义图标时头像雷同 */
export const buildRelayPixelGrid = (id: string): readonly boolean[] => {
  const seed = hashRelaySeed(id || "relay");
  const cells = Array.from({ length: 9 }, () => false);
  for (let row = 0; row < 3; row += 1) {
    const outerOn = Boolean((seed >>> (row * 2)) & 1);
    const centerOn = Boolean((seed >>> (row * 2 + 1)) & 1);
    cells[row * 3] = outerOn;
    cells[row * 3 + 2] = outerOn;
    cells[row * 3 + 1] = centerOn;
  }
  cells[4] = true;
  if (cells.filter(Boolean).length < 4) {
    cells[0] = true;
    cells[2] = true;
    cells[7] = true;
  }
  return cells;
};

export interface RelayDirectInputs {
  instances?: readonly RelayInstance[];
  tasks?: readonly RelayTask[];
  handoffs?: readonly RelayHandoff[];
}

export const resolveContextRelayData = (
  direct: RelayDirectInputs,
  adapted: ContextRelayData | undefined,
): ContextRelayData | undefined => {
  const base = adapted ?? { instances: [], tasks: [], handoffs: [] };
  const instances = direct.instances ?? base.instances;
  if (instances.length === 0) return undefined;
  return {
    instances,
    tasks: direct.tasks ?? base.tasks,
    handoffs: direct.handoffs ?? base.handoffs ?? [],
  };
};

export const resolveBridgeState = (
  left: RelayInstance | undefined,
  right: RelayInstance | undefined,
  handoffs: readonly RelayHandoff[],
  warnAt: number,
): RelayBridgeState => {
  if (!left) return { active: false, pulsing: false };
  const ratio = computeContextRatio(left.contextUsed, left.contextLimit);
  const linked = handoffs.some((item) => item.from === left.id && (!right || item.to === right.id));
  const handingOff = left.status === "handing-off";
  const warnActive = left.status !== "retired" && left.status !== "done" && ratio >= warnAt;
  const active = handingOff || linked || warnActive;
  const pulsing = handingOff || warnActive || (linked && right?.status !== "done");
  return { active, pulsing };
};

const groupTasksByAssignee = (tasks: readonly RelayTask[]): Map<string, RelayTask[]> => {
  const map = new Map<string, RelayTask[]>();
  for (const task of tasks) {
    const bucket = map.get(task.assignee);
    if (bucket) bucket.push(task);
    else map.set(task.assignee, [task]);
  }
  return map;
};

export const deriveRelayLanes = (
  data: ContextRelayData,
  slots: number,
  warnAt: number,
): readonly RelayLaneModel[] => {
  const laneCount = Math.max(data.instances.length, clampRelaySlots(slots));
  const handoffs = data.handoffs ?? [];
  const tasksByAssignee = groupTasksByAssignee(data.tasks);
  const nameById = new Map<string, string>();
  for (const inst of data.instances) nameById.set(inst.id, inst.name);

  return Array.from({ length: laneCount }, (_, index): RelayLaneModel => {
    const instance = data.instances[index];
    const nextInstance = data.instances[index + 1];
    const tasks = instance ? (tasksByAssignee.get(instance.id) ?? []) : [];
    const handoff = instance ? handoffs.find((item) => item.to === instance.id) : undefined;
    const handoffFromName = handoff ? (nameById.get(handoff.from) ?? handoff.from) : undefined;
    const bridge =
      index < laneCount - 1
        ? resolveBridgeState(instance, nextInstance, handoffs, warnAt)
        : undefined;
    return { index, instance, tasks, handoff, handoffFromName, bridge };
  });
};
