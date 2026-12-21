import type { CSSProperties } from "react";
import type {
  DraftGroupQuery,
  LiveGroup,
  LiveItem,
  LiveListLabels,
  LiveListProps,
  LivePerson,
  ResolvedLiveListData,
} from "./live-list.types.js";

const DEFAULT_LABELS: LiveListLabels = {
  progressSuffix: (total) => ` / ${total} 已完成`,
  doneGroup: "已完成",
  emptyGroup: "已全部完成",
  emptyList: "暂无协作条目",
  justNow: (firstName) => `${firstName} · 刚刚`,
  newPillSuffix: "条新动态",
  newPillAria: (count) => `查看 ${count} 条新动态`,
  inputPlaceholder: "添加条目，输入 # 选择分组",
  inputAria: "添加新协作条目",
  addButton: "添加",
  groupsPopoverAria: "选择条目分组",
  tabHint: "Tab",
  toggleItemAria: (title, done) => `${done ? "取消完成" : "标记完成"}：${title}`,
  participantsAria: "协作成员",
  morePeopleAria: (count) => `另有 ${count} 位成员`,
  loadingLabel: "正在同步协作清单",
};

export const resolveLiveListLabels = (overrides?: Partial<LiveListLabels>): LiveListLabels => ({
  ...DEFAULT_LABELS,
  ...overrides,
});

function pick<T>(direct: T | undefined, nested: T | undefined, fallback: T): T {
  if (direct !== undefined) return direct;
  return nested !== undefined ? nested : fallback;
}

export const resolveLiveListData = (props: LiveListProps): ResolvedLiveListData => {
  const src = props.data;
  return {
    title: pick(props.title, src?.title, ""),
    people: pick(props.people, src?.people, []),
    groups: pick(props.groups, src?.groups, []),
    controlledItems: props.items !== undefined ? props.items : src?.items,
    me: pick(props.me, src?.me, ""),
  };
};

const CJK_RE = /[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/;

export const getPersonInitials = (person: LivePerson): string => {
  if (person.initials?.trim()) return person.initials.trim().slice(0, 2);
  const trimmed = person.name.trim();
  if (!trimmed) return "?";
  if (CJK_RE.test(trimmed)) return trimmed.slice(0, 1);
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0]?.[0] ?? ""}${words[1]?.[0] ?? ""}`.toUpperCase();
  }
  return trimmed.slice(0, 1).toUpperCase();
};

export const getFirstName = (name: string): string => {
  const trimmed = name.trim();
  if (!trimmed) return "";
  if (CJK_RE.test(trimmed)) return trimmed;
  return trimmed.split(/\s+/)[0] ?? trimmed;
};

const clampHue = (hue: number): number => {
  if (!Number.isFinite(hue)) return 240;
  return ((Math.round(hue) % 360) + 360) % 360;
};

export const buildAvatarStyle = (hue: number): CSSProperties => {
  const h = clampHue(hue);
  return {
    backgroundColor: `light-dark(oklch(0.92 0.055 ${h}), oklch(0.35 0.065 ${h}))`,
    color: `light-dark(oklch(0.28 0.06 ${h}), oklch(0.93 0.04 ${h}))`,
  };
};

export const buildGroupDotStyle = (hue: number): CSSProperties => ({
  backgroundColor: `oklch(0.68 0.14 ${clampHue(hue)})`,
});

export const buildFreshTintStyle = (hue: number): CSSProperties => {
  const h = clampHue(hue);
  return {
    backgroundColor: `light-dark(oklch(0.965 0.032 ${h}), oklch(0.29 0.04 ${h}))`,
    boxShadow: `inset 0 0 0 1px light-dark(oklch(0.89 0.055 ${h}), oklch(0.42 0.055 ${h}))`,
  };
};

export const buildFreshFadeStyle = (hue: number): CSSProperties => {
  const h = clampHue(hue);
  const tint = `light-dark(oklch(0.965 0.032 ${h}), oklch(0.29 0.04 ${h}))`;
  return {
    backgroundImage: `linear-gradient(to right, transparent, ${tint} 18px)`,
  };
};

export const parseDraftGroupQuery = (
  draft: string,
  groups: readonly LiveGroup[],
): DraftGroupQuery | null => {
  if (!draft || groups.length === 0) return null;
  const bounded = draft.slice(0, 256);
  const hashIndex = bounded.lastIndexOf("#");
  if (hashIndex < 0) return null;
  if (hashIndex > 0 && !/\s/.test(bounded[hashIndex - 1] ?? "")) return null;
  const afterHash = bounded.slice(hashIndex + 1);
  if (/\s/.test(afterHash)) return null;
  const lower = afterHash.toLowerCase();
  const matches = groups.filter(
    (g) => g.id.toLowerCase().startsWith(lower) || g.label.toLowerCase().startsWith(lower),
  );
  if (matches.length === 0) return null;
  return { tokenStart: hashIndex, query: afterHash, matches };
};

export const completeGroupTag = (draft: string, tokenStart: number, groupId: string): string =>
  `${draft.slice(0, tokenStart)}#${groupId} `;

export const extractGroupAndTitle = (
  draft: string,
  groups: readonly LiveGroup[],
): { title: string; groupId: string } | null => {
  const trimmed = draft.trim();
  if (!trimmed) return null;
  let matchedGroupId = groups[0]?.id ?? "";
  const cleanedParts: string[] = [];
  for (const part of trimmed.split(/\s+/)) {
    if (part.startsWith("#") && part.length > 1) {
      const token = part.slice(1).toLowerCase();
      const found = groups.find(
        (g) => g.id.toLowerCase() === token || g.label.toLowerCase() === token,
      );
      if (found) {
        matchedGroupId = found.id;
        continue;
      }
    }
    cleanedParts.push(part);
  }
  const title = cleanedParts.join(" ").trim();
  if (!title) return null;
  return { title, groupId: matchedGroupId };
};

export interface VisibleListBuckets {
  byGroup: Map<string, LiveItem[]>;
  doneItems: LiveItem[];
  queuedItems: LiveItem[];
  finishedCount: number;
  totalCount: number;
}

const shouldShowInDone = (
  item: LiveItem,
  settlingIds: ReadonlySet<string>,
  snapDoneIds: ReadonlySet<string> | null,
): boolean => {
  if (!item.done || settlingIds.has(item.id)) return false;
  if (!snapDoneIds) return true;
  return snapDoneIds.has(item.id);
};

const countDoneItems = (items: readonly LiveItem[]): number => {
  let count = 0;
  for (const item of items) {
    if (item.done) count += 1;
  }
  return count;
};

const resolveSnapOverlay = (
  liveItems: readonly LiveItem[],
  snapItems: readonly LiveItem[] | null,
) => {
  if (!snapItems) {
    return { displayItems: liveItems, queuedItems: [] as LiveItem[], snapDoneIds: null };
  }
  const liveById = new Map(liveItems.map((it) => [it.id, it]));
  const snapIds = new Set(snapItems.map((it) => it.id));
  const snapDoneIds = new Set(snapItems.filter((it) => it.done).map((it) => it.id));
  const displayItems = snapItems.map((snap) => liveById.get(snap.id) ?? snap);
  const queuedItems = liveItems.filter((it) => !snapIds.has(it.id) && !it.done);
  return { displayItems, queuedItems, snapDoneIds };
};

export const computeVisibleBuckets = (
  liveItems: readonly LiveItem[],
  snapItems: readonly LiveItem[] | null,
  groups: readonly LiveGroup[],
  settlingIds: ReadonlySet<string>,
): VisibleListBuckets => {
  const { displayItems, queuedItems, snapDoneIds } = resolveSnapOverlay(liveItems, snapItems);
  const byGroup = new Map<string, LiveItem[]>(groups.map((g) => [g.id, []]));
  const doneItems: LiveItem[] = [];
  const fallbackGroupId = groups[0]?.id ?? "";

  for (const item of displayItems) {
    if (shouldShowInDone(item, settlingIds, snapDoneIds)) {
      doneItems.push(item);
    } else {
      const bucket = byGroup.get(item.group) ?? byGroup.get(fallbackGroupId);
      bucket?.push(item);
    }
  }

  return {
    byGroup,
    doneItems,
    queuedItems,
    finishedCount: countDoneItems(liveItems),
    totalCount: liveItems.length,
  };
};

export const collectPillContributors = (
  queuedItems: readonly LiveItem[],
  peopleById: ReadonlyMap<string, LivePerson>,
  limit: number,
): LivePerson[] => {
  const seen = new Set<string>();
  const list: LivePerson[] = [];
  for (const item of queuedItems) {
    if (seen.has(item.by)) continue;
    seen.add(item.by);
    const person = peopleById.get(item.by);
    if (person) list.push(person);
    if (list.length >= limit) break;
  }
  return list;
};
