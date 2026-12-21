/**
 * AskFilter 的纯函数模型：短语位置解析、已生效条件提取、歧义计数区间与默认文案。
 */
import type {
  AskFilterClause,
  AskFilterItem,
  AskFilterLabels,
  AskFilterProps,
  AskFilterReading,
} from "./ask-filter.types.js";

export const DEFAULT_ASK_FILTER_LABELS: AskFilterLabels = {
  placeholder: "输入你想查看的条件",
  submit: "开始筛选",
  stop: "停止解析",
  reading: "解析中",
  readingHint: "正在理解你的筛选条件…",
  tabHint: "按 Tab 补全，按 Enter 解析",
  enterHint: "按 Enter 解析",
  tryPrefix: "试试",
  clear: "清空",
  emptyHint: "直接用自然语言描述筛选条件，组件会逐段拆解并在存在歧义时给出计数选项。",
  dirtyHint: "按 Enter 重新解析",
  showingPrefix: "当前显示 ",
  showingEverything: "全部记录",
  ofTotal: (totalText) => `/ ${totalText}`,
  readingsHeading: (phrase) => `“${phrase}”可理解为`,
  readingsAriaLabel: (phrase) => `选择“${phrase}”的筛选含义`,
  errorFallback: "解析筛选条件失败，请重试",
};

export interface AfQuerySegment {
  key: string;
  text: string;
  clause?: AskFilterClause;
}

interface AfClauseSpan {
  start: number;
  end: number;
  clause: AskFilterClause;
}

export const isAfClauseUnsure = (clause: AskFilterClause): boolean => {
  if (clause.readings.length === 0) return false;
  if (clause.selectedIndex === undefined) {
    return clause.readings.length > 1 || Boolean(clause.question);
  }
  return clause.selectedIndex < 0 || clause.selectedIndex >= clause.readings.length;
};

export const getAfSelectedReading = (clause: AskFilterClause): AskFilterReading | undefined => {
  if (clause.readings.length === 0) return undefined;
  if (clause.selectedIndex === undefined) {
    return clause.readings.length === 1 && !clause.question ? clause.readings[0] : undefined;
  }
  return clause.readings[clause.selectedIndex];
};

export const extractAfResolvedFilters = (clauses: AskFilterClause[]): AskFilterItem[] => {
  const result: AskFilterItem[] = [];
  for (const clause of clauses) {
    const reading = getAfSelectedReading(clause);
    if (reading) result.push(reading.filter);
  }
  return result;
};

export const computeAfOptionCounts = (
  clauses: AskFilterClause[],
  unsureClause: AskFilterClause,
  countFn: (filters: AskFilterItem[]) => number,
): number[] => {
  const baseFilters = clauses
    .filter((item) => item.id !== unsureClause.id)
    .map((item) => getAfSelectedReading(item)?.filter)
    .filter((item): item is AskFilterItem => item !== undefined);

  return unsureClause.readings.map((reading) => countFn([...baseFilters, reading.filter]));
};

export const computeAfCountRange = (
  optionCounts: number[],
): { min: number; max: number } | null => {
  const first = optionCounts[0];
  if (first === undefined) return null;
  let min = first;
  let max = first;
  for (let i = 1; i < optionCounts.length; i += 1) {
    const current = optionCounts[i];
    if (current === undefined) continue;
    if (current < min) min = current;
    if (current > max) max = current;
  }
  return { min, max };
};

const hasExplicitSpan = (clause: AskFilterClause, queryLength: number): boolean =>
  typeof clause.start === "number" &&
  typeof clause.end === "number" &&
  clause.start >= 0 &&
  clause.end > clause.start &&
  clause.end <= queryLength;

const locateAfClauseSpan = (
  lowerQuery: string,
  clause: AskFilterClause,
  searchFrom: number,
): AfClauseSpan | null => {
  if (hasExplicitSpan(clause, lowerQuery.length)) {
    return { start: clause.start as number, end: clause.end as number, clause };
  }
  const phrase = clause.phrase.trim();
  if (!phrase) return null;
  const lowerPhrase = phrase.toLowerCase();
  const fromCursor = lowerQuery.indexOf(lowerPhrase, searchFrom);
  const index = fromCursor !== -1 ? fromCursor : lowerQuery.indexOf(lowerPhrase);
  if (index === -1) return null;
  return { start: index, end: index + phrase.length, clause };
};

const collectAfSpans = (query: string, clauses: AskFilterClause[]): AfClauseSpan[] => {
  const lowerQuery = query.toLowerCase();
  const located: AfClauseSpan[] = [];
  let searchFrom = 0;

  for (const clause of clauses) {
    const span = locateAfClauseSpan(lowerQuery, clause, searchFrom);
    if (!span) continue;
    located.push(span);
    searchFrom = span.end;
  }
  located.sort((a, b) => a.start - b.start);
  return located;
};

export const buildAfQuerySegments = (
  query: string,
  clauses: AskFilterClause[],
): AfQuerySegment[] => {
  if (!query) return [];
  if (clauses.length === 0) return [{ key: "plain-0", text: query }];

  const segments: AfQuerySegment[] = [];
  let cursor = 0;
  for (const span of collectAfSpans(query, clauses)) {
    if (span.start < cursor) continue;
    if (span.start > cursor) {
      segments.push({ key: `text-${cursor}`, text: query.slice(cursor, span.start) });
    }
    segments.push({
      key: `clause-${span.clause.id}`,
      text: query.slice(span.start, span.end),
      clause: span.clause,
    });
    cursor = span.end;
  }
  if (cursor < query.length) {
    segments.push({ key: `text-${cursor}`, text: query.slice(cursor) });
  }
  return segments;
};

export const formatAfCount = (value: number): string => {
  if (!Number.isFinite(value)) return "0";
  return Math.max(0, Math.round(value)).toLocaleString("en-US");
};

export const defaultAfReadback = (filters: AskFilterItem[]): string =>
  filters.map((item) => item.value).join(" · ");

export const findAfTabMatch = (
  query: string,
  suggestions: string[],
  active: boolean,
): string | null => {
  if (!active) return null;
  const trimmed = query.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  return (
    suggestions.find(
      (item) => item.toLowerCase().startsWith(lower) && item.toLowerCase() !== lower,
    ) ?? null
  );
};

export const pickAfDivProps = (props: AskFilterProps) => {
  const {
    data: _d,
    label: _l,
    placeholder: _p,
    read: _r,
    count: _c,
    total: _t,
    unit: _u,
    readback: _rb,
    suggestions: _s,
    defaultQuery: _dq,
    defaultClauses: _dc,
    disabled: _dis,
    readOnly: _ro,
    error: _e,
    labels: _lb,
    handleRef: _h,
    onFilters: _of,
    onQueryChange: _oq,
    onClausesChange: _oc,
    children: _ch,
    className: _cn,
    ...rest
  } = props;
  return rest;
};
