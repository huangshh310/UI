import { useAdaptedData } from "@matt-ui/ui/data-state";
import {
  type DragEvent as ReactDragEvent,
  type MutableRefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  DEFAULT_STATUS_COLUMNS,
  DEFAULT_TASK_BOARD_TEXT,
  filterBoardTasks,
  generateNextTaskKey,
  moveTaskToColumn,
} from "./task-board.a-model.js";
import type {
  TaskBoardData,
  TaskBoardProps,
  TaskItem,
  TaskLabelDef,
  TaskPerson,
} from "./task-board.types.js";

const EMPTY_TASKS: readonly TaskItem[] = [];
const EMPTY_LABELS: readonly TaskLabelDef[] = [];
const EMPTY_PEOPLE: readonly TaskPerson[] = [];
const DEFAULT_PATH: readonly string[] = ["工作区", "看板"];

const resolveBoardMeta = <TSource>(
  props: TaskBoardProps<TSource>,
  adapted: TaskBoardData | undefined,
) => ({
  variant: props.variant ?? "clean",
  pageSize: props.pageSize ?? 50,
  path: props.path ?? adapted?.path ?? DEFAULT_PATH,
  statuses: props.statuses ?? adapted?.statuses ?? DEFAULT_STATUS_COLUMNS,
});

const resolveBoardCollections = <TSource>(
  props: TaskBoardProps<TSource>,
  adapted: TaskBoardData | undefined,
) => ({
  labels: props.labels ?? adapted?.labels ?? EMPTY_LABELS,
  people: props.people ?? adapted?.people ?? EMPTY_PEOPLE,
  initialTasks: props.tasks ?? adapted?.tasks ?? EMPTY_TASKS,
});

function useTaskBoardDrag(
  commitTasks: (updater: (prev: readonly TaskItem[]) => TaskItem[]) => void,
) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{ status: string; beforeId: string | null } | null>(
    null,
  );

  const onDragStart = useCallback((taskId: string, event: ReactDragEvent<HTMLDivElement>) => {
    setDraggingId(taskId);
    try {
      event.dataTransfer.setData("text/plain", taskId);
      event.dataTransfer.effectAllowed = "move";
    } catch {
      // 忽略合成拖拽事件无 dataTransfer 的场景
    }
  }, []);

  const onDragOverColumn = useCallback(
    (status: string, beforeId: string | null, event: ReactDragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setDropTarget((prev) =>
        prev?.status === status && prev.beforeId === beforeId ? prev : { status, beforeId },
      );
    },
    [],
  );

  const onDropColumn = useCallback(
    (status: string, event: ReactDragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const droppedId = draggingId ?? event.dataTransfer?.getData("text/plain") ?? null;
      const beforeId = dropTarget?.status === status ? dropTarget.beforeId : null;
      setDraggingId(null);
      setDropTarget(null);
      if (!droppedId) return;
      commitTasks((prev) => moveTaskToColumn(prev, droppedId, status, beforeId));
    },
    [commitTasks, draggingId, dropTarget],
  );

  const onDragEnd = useCallback(() => {
    setDraggingId(null);
    setDropTarget(null);
  }, []);

  return { draggingId, dropTarget, onDragStart, onDragOverColumn, onDropColumn, onDragEnd };
}

const focusCardById = (cardRefs: MutableRefObject<Map<string, HTMLDivElement>>, id?: string) => {
  if (!id) return;
  window.requestAnimationFrame(() => {
    cardRefs.current.get(id)?.querySelector("button")?.focus();
  });
};

const createDraftTask = (prev: readonly TaskItem[], statusId: string, title: string): TaskItem => ({
  id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  key: generateNextTaskKey(prev),
  title,
  status: statusId,
  priority: 0,
  labels: [],
  created: "今天",
});

function useTaskBoardMutations(
  tasks: readonly TaskItem[],
  commitTasks: (updater: (prev: readonly TaskItem[]) => TaskItem[]) => void,
  cardRefs: MutableRefObject<Map<string, HTMLDivElement>>,
  activeTaskId: string | null,
  setActiveTaskId: (id: string | null) => void,
) {
  const createTask = useCallback(
    (statusId: string, title: string) => {
      let createdId = "";
      commitTasks((prev) => {
        const draft = createDraftTask(prev, statusId, title);
        createdId = draft.id;
        return [draft, ...prev];
      });
      focusCardById(cardRefs, createdId);
    },
    [cardRefs, commitTasks],
  );
  const updateTask = useCallback(
    (taskId: string, patch: Partial<TaskItem>) => {
      commitTasks((prev) =>
        prev.map((item) => (item.id === taskId ? { ...item, ...patch } : item)),
      );
    },
    [commitTasks],
  );
  const deleteTask = useCallback(
    (taskId: string) => {
      const idx = tasks.findIndex((item) => item.id === taskId);
      setActiveTaskId(null);
      commitTasks((prev) => prev.filter((item) => item.id !== taskId));
      focusCardById(cardRefs, tasks[idx + 1]?.id ?? tasks[idx - 1]?.id);
    },
    [cardRefs, commitTasks, setActiveTaskId, tasks],
  );
  const closePanel = useCallback(() => {
    setActiveTaskId(null);
    focusCardById(cardRefs, activeTaskId ?? undefined);
  }, [activeTaskId, cardRefs, setActiveTaskId]);

  return { createTask, updateTask, deleteTask, closePanel };
}

function useTaskBoardFilters(
  tasks: readonly TaskItem[],
  labelMap: ReadonlyMap<string, TaskLabelDef>,
) {
  const [query, setQuery] = useState("");
  const [selectedLabels, setSelectedLabels] = useState<Set<string>>(() => new Set());
  const filteredTasks = useMemo(
    () => filterBoardTasks(tasks, query, selectedLabels, labelMap),
    [tasks, query, selectedLabels, labelMap],
  );
  const toggleLabel = useCallback((labelId: string) => {
    setSelectedLabels((prev) => {
      const next = new Set(prev);
      if (next.has(labelId)) next.delete(labelId);
      else next.add(labelId);
      return next;
    });
  }, []);
  const clearLabels = useCallback(() => setSelectedLabels(new Set()), []);
  const clearFilters = useCallback(() => {
    setQuery("");
    setSelectedLabels(new Set());
  }, []);
  const isFiltered = query.trim().length > 0 || selectedLabels.size > 0;
  return {
    query,
    selectedLabels,
    filteredTasks,
    isFiltered,
    setQuery,
    toggleLabel,
    clearLabels,
    clearFilters,
  };
}

function useCommittedTasks(
  initialTasks: readonly TaskItem[],
  onChange?: (tasks: TaskItem[]) => void,
) {
  const [tasks, setTasks] = useState<TaskItem[]>(() => [...initialTasks]);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  const commitTasks = useCallback((updater: (prev: readonly TaskItem[]) => TaskItem[]) => {
    setTasks((prev) => {
      const next = updater(prev);
      onChangeRef.current?.(next);
      return next;
    });
  }, []);
  return { tasks, commitTasks };
}

function useBoardPreferences(
  defaultCompact?: boolean,
  defaultFavorite?: boolean,
  onFavoriteChange?: (favorite: boolean) => void,
) {
  const [compact, setCompact] = useState(defaultCompact ?? false);
  const [favorite, setFavorite] = useState(defaultFavorite ?? false);
  const toggleFavorite = useCallback(() => {
    setFavorite((prev) => {
      const next = !prev;
      onFavoriteChange?.(next);
      return next;
    });
  }, [onFavoriteChange]);
  return { compact, favorite, setCompact, toggleFavorite };
}

export function useTaskBoardState<TSource>(props: TaskBoardProps<TSource>) {
  const adapted = useAdaptedData<TaskBoardData, TSource>(props);
  const meta = resolveBoardMeta(props, adapted);
  const cols = resolveBoardCollections(props, adapted);
  const { tasks, commitTasks } = useCommittedTasks(cols.initialTasks, props.onChange);
  const prefs = useBoardPreferences(
    props.defaultCompact,
    props.defaultFavorite,
    props.onFavoriteChange,
  );
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const drag = useTaskBoardDrag(commitTasks);
  const text = useMemo(
    () => ({ ...DEFAULT_TASK_BOARD_TEXT, ...props.textLabels }),
    [props.textLabels],
  );
  const labelMap = useMemo(() => new Map(cols.labels.map((l) => [l.id, l])), [cols.labels]);
  const personMap = useMemo(() => new Map(cols.people.map((p) => [p.id, p])), [cols.people]);
  const filters = useTaskBoardFilters(tasks, labelMap);
  const mutations = useTaskBoardMutations(
    tasks,
    commitTasks,
    cardRefs,
    activeTaskId,
    setActiveTaskId,
  );
  const registerCardRef = useCallback((id: string, el: HTMLDivElement | null) => {
    if (el) cardRefs.current.set(id, el);
    else cardRefs.current.delete(id);
  }, []);

  return {
    ...meta,
    ...cols,
    ...prefs,
    ...filters,
    ...mutations,
    tasks,
    activeTask: activeTaskId ? tasks.find((item) => item.id === activeTaskId) : undefined,
    text,
    labelMap,
    personMap,
    drag,
    setActiveTaskId,
    registerCardRef,
  };
}
