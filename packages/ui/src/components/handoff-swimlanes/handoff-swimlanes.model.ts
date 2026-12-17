import type {
  SwimLane,
  SwimLaneKind,
  SwimLaneTone,
  SwimRunStatus,
  SwimTask,
  SwimTaskKind,
  SwimTaskStatus,
} from "./handoff-swimlanes.types.js";

export interface ResolvedSwimLane {
  lane: SwimLane;
  index: number;
  kind: SwimLaneKind;
  tone: SwimLaneTone;
  totalTasks: number;
  doneTasks: number;
  handedIn: number;
  handedOut: number;
  isActive: boolean;
}

export interface PositionedSwimTask {
  task: SwimTask;
  kind: SwimTaskKind;
  status: SwimTaskStatus;
  laneIndex: number;
  column: number;
  incomingIds: string[];
  outgoingIds: string[];
}

export interface SwimHandoffEdge {
  id: string;
  fromTaskId: string;
  toTaskId: string;
  fromCol: number;
  fromRow: number;
  toCol: number;
  toRow: number;
  toLaneTone: SwimLaneTone;
  toKind: SwimTaskKind;
  state: SwimTaskStatus;
  channelOffset: number;
}

export interface SwimGraphModel {
  lanes: ResolvedSwimLane[];
  laneById: Map<string, ResolvedSwimLane>;
  tasks: PositionedSwimTask[];
  taskById: Map<string, PositionedSwimTask>;
  edges: SwimHandoffEdge[];
  columnCount: number;
  doneCount: number;
  totalCount: number;
  runStatus: SwimRunStatus;
}

const AGENT_TONES: SwimLaneTone[] = ["blue", "violet", "teal", "green", "orange", "rose"];

const PERSON_CELLS: readonly (readonly [number, number])[] = [
  [0, 0],
  [0, 1],
  [0, 2],
  [1, 0],
  [1, 1],
  [1, 2],
  [2, 0],
  [2, 1],
  [2, 2],
];

const AGENT_PATTERNS: readonly (readonly (readonly [number, number])[])[] = [
  [
    [0, 0],
    [0, 2],
    [1, 0],
    [1, 1],
    [1, 2],
    [2, 1],
  ],
  [
    [0, 1],
    [1, 0],
    [1, 2],
    [2, 0],
    [2, 1],
    [2, 2],
  ],
  [
    [0, 0],
    [0, 1],
    [1, 1],
    [1, 2],
    [2, 0],
    [2, 2],
  ],
  [
    [0, 0],
    [0, 2],
    [1, 1],
    [2, 0],
    [2, 2],
  ],
];

export function resolveSwimPixels(
  laneId: string,
  kind: SwimLaneKind,
): readonly (readonly [number, number])[] {
  if (kind === "person") return PERSON_CELLS;
  let hash = 0;
  for (let i = 0; i < laneId.length; i++) {
    hash = (hash * 31 + laneId.charCodeAt(i)) >>> 0;
  }
  return AGENT_PATTERNS[hash % AGENT_PATTERNS.length] ?? AGENT_PATTERNS[0]!;
}

function normalizeTasks(rawTasks: readonly SwimTask[], laneSet: Set<string>): SwimTask[] {
  const seen = new Set<string>();
  const valid: SwimTask[] = [];
  for (const item of rawTasks) {
    if (!laneSet.has(item.lane) || seen.has(item.id)) continue;
    seen.add(item.id);
    valid.push(item);
  }
  return valid;
}

function resolveIncomingMap(tasks: readonly SwimTask[]): Map<string, string[]> {
  const idSet = new Set(tasks.map((t) => t.id));
  const rawIncoming = new Map<string, string[]>();

  tasks.forEach((task, idx) => {
    const preds =
      task.after === undefined
        ? idx > 0
          ? [tasks[idx - 1]!.id]
          : []
        : task.after.filter((pid) => pid !== task.id && idSet.has(pid));
    rawIncoming.set(task.id, preds);
  });

  const visitState = new Map<string, number>();
  const safeIncoming = new Map<string, string[]>(tasks.map((t) => [t.id, []]));

  const dfs = (id: string) => {
    visitState.set(id, 1);
    const kept: string[] = [];
    for (const pid of rawIncoming.get(id) ?? []) {
      const st = visitState.get(pid) ?? 0;
      if (st === 1) continue;
      kept.push(pid);
      if (st === 0) dfs(pid);
    }
    safeIncoming.set(id, kept);
    visitState.set(id, 2);
  };

  for (const t of tasks) {
    if ((visitState.get(t.id) ?? 0) === 0) dfs(t.id);
  }
  return safeIncoming;
}

function assignColumns(
  tasks: readonly SwimTask[],
  incomingMap: Map<string, string[]>,
): Map<string, number> {
  const cols = new Map<string, number>();
  const resolveCol = (id: string): number => {
    const cached = cols.get(id);
    if (cached !== undefined) return cached;
    const preds = incomingMap.get(id) ?? [];
    const col = preds.length === 0 ? 0 : Math.max(...preds.map((p) => resolveCol(p) + 1));
    cols.set(id, col);
    return col;
  };
  for (const t of tasks) resolveCol(t.id);
  return cols;
}

function deriveRunStatus(
  tasks: readonly PositionedSwimTask[],
  taskById: Map<string, PositionedSwimTask>,
): { doneCount: number; totalCount: number; runStatus: SwimRunStatus } {
  const countable = tasks.filter((t) => t.kind === "task" || t.kind === "gate");
  const totalCount = countable.length;
  const doneCount = countable.filter((t) => t.status === "done").length;

  const hasWaiting = countable.some((t) => t.status === "waiting");
  const hasActive = countable.some((t) => t.status === "active");
  const hasUnrecoveredFail = countable.some(
    (t) =>
      t.status === "failed" && !t.outgoingIds.some((oid) => taskById.get(oid)?.status === "done"),
  );

  let runStatus: SwimRunStatus = "idle";
  if (hasWaiting) runStatus = "waiting";
  else if (hasActive) runStatus = "running";
  else if (hasUnrecoveredFail) runStatus = "failed";
  else if (totalCount > 0 && doneCount === totalCount) runStatus = "done";

  return { doneCount, totalCount, runStatus };
}

function createResolvedLanes(rawLanes: readonly SwimLane[]): ResolvedSwimLane[] {
  let agentOrdinal = 0;
  return rawLanes.map((lane, index) => {
    const kind = lane.kind ?? "agent";
    const tone =
      lane.tone ?? (kind === "agent" ? AGENT_TONES[agentOrdinal++ % AGENT_TONES.length]! : "ink");
    return {
      lane,
      index,
      kind,
      tone,
      totalTasks: 0,
      doneTasks: 0,
      handedIn: 0,
      handedOut: 0,
      isActive: false,
    };
  });
}

function recordLaneTaskStats(
  laneInfo: ResolvedSwimLane,
  kind: SwimTaskKind,
  status: SwimTaskStatus,
) {
  if (kind === "task" || kind === "gate") {
    laneInfo.totalTasks += 1;
    if (status === "done") laneInfo.doneTasks += 1;
  }
  if (status === "active" || status === "waiting") laneInfo.isActive = true;
}

function positionSwimTasks(
  validTasks: readonly SwimTask[],
  laneById: Map<string, ResolvedSwimLane>,
  incomingMap: Map<string, string[]>,
  colMap: Map<string, number>,
): PositionedSwimTask[] {
  const outgoingMap = new Map<string, string[]>(validTasks.map((t) => [t.id, []]));
  for (const [id, preds] of incomingMap.entries()) {
    for (const pid of preds) outgoingMap.get(pid)?.push(id);
  }

  const list = validTasks.map((task) => {
    const laneInfo = laneById.get(task.lane)!;
    const kind = task.kind ?? "task";
    const status = task.status ?? "queued";
    recordLaneTaskStats(laneInfo, kind, status);
    return {
      task,
      kind,
      status,
      laneIndex: laneInfo.index,
      column: colMap.get(task.id) ?? 0,
      incomingIds: incomingMap.get(task.id) ?? [],
      outgoingIds: outgoingMap.get(task.id) ?? [],
    };
  });

  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig lib 为 ES2022，此处对新建副本排序
  list.sort((a, b) => (a.column !== b.column ? a.column - b.column : a.laneIndex - b.laneIndex));
  return list;
}

function buildHandoffEdges(
  tasks: readonly PositionedSwimTask[],
  taskById: Map<string, PositionedSwimTask>,
  laneById: Map<string, ResolvedSwimLane>,
): SwimHandoffEdge[] {
  const edges: SwimHandoffEdge[] = [];
  for (const target of tasks) {
    const toLane = laneById.get(target.task.lane)!;
    target.incomingIds.forEach((fromId, idx) => {
      const source = taskById.get(fromId);
      if (!source) return;
      const fromLane = laneById.get(source.task.lane)!;
      if (fromLane.lane.id !== toLane.lane.id) {
        fromLane.handedOut += 1;
        toLane.handedIn += 1;
      }
      edges.push({
        id: `${fromId}->${target.task.id}`,
        fromTaskId: fromId,
        toTaskId: target.task.id,
        fromCol: source.column,
        fromRow: source.laneIndex,
        toCol: target.column,
        toRow: target.laneIndex,
        toLaneTone: toLane.tone,
        toKind: target.kind,
        state: target.status,
        channelOffset: (idx - (target.incomingIds.length - 1) / 2) * 8,
      });
    });
  }
  return edges;
}

export function buildSwimGraph(
  rawLanes: readonly SwimLane[],
  rawTasks: readonly SwimTask[],
): SwimGraphModel {
  const lanes = createResolvedLanes(rawLanes);
  const laneById = new Map(lanes.map((item) => [item.lane.id, item]));
  const validTasks = normalizeTasks(rawTasks, new Set(laneById.keys()));
  const incomingMap = resolveIncomingMap(validTasks);
  const colMap = assignColumns(validTasks, incomingMap);
  const tasks = positionSwimTasks(validTasks, laneById, incomingMap, colMap);
  const taskById = new Map(tasks.map((t) => [t.task.id, t]));
  const edges = buildHandoffEdges(tasks, taskById, laneById);
  const columnCount = tasks.reduce((max, t) => Math.max(max, t.column + 1), 1);
  return {
    lanes,
    laneById,
    tasks,
    taskById,
    edges,
    columnCount,
    ...deriveRunStatus(tasks, taskById),
  };
}
