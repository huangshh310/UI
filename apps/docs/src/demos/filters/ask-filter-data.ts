import type { AskFilterClause, AskFilterItem, AskFilterReading } from "@matt-ui/ui";
import { DEMO_REQUEST_LOGS, DEMO_TOTAL_REQUESTS, type DemoRequestLog } from "./ask-filter-logs";

export { DEMO_REQUEST_LOGS, DEMO_TOTAL_REQUESTS, type DemoRequestLog };

export const ASK_FILTER_SUGGESTIONS = ["发布后 Safari 的结账慢请求", "近一小时的搜索错误请求"];

export const INITIAL_ASK_QUERY = "发布后 Safari 的结账慢请求";

const findPhrase = (text: string, candidates: string[]): string | null => {
  const lower = text.toLowerCase();
  for (const candidate of candidates) {
    const idx = lower.indexOf(candidate.toLowerCase());
    if (idx !== -1) return text.slice(idx, idx + candidate.length);
  }
  return null;
};

const matchLatencyClause = (text: string): AskFilterClause | null => {
  const phrase = findPhrase(text, ["慢", "slow"]);
  if (!phrase) return null;
  return {
    id: "latency",
    phrase,
    field: "延迟",
    question: "多慢才算慢？",
    unsureLabel: "慢？",
    readings: [
      {
        id: "gt-1000",
        label: "大于 1s",
        filter: { id: "latency:1000", field: "latency", value: "大于 1s", raw: 1000 },
      },
      {
        id: "gt-500",
        label: "大于 500ms",
        filter: { id: "latency:500", field: "latency", value: "大于 500ms", raw: 500 },
      },
      {
        id: "p95",
        label: "最慢 5%",
        detail: "超过 484ms",
        filter: { id: "latency:484", field: "latency", value: "最慢 5%", raw: 484 },
      },
    ],
  };
};

const SERVICE_PATTERNS = [
  {
    keys: ["结账", "checkout"],
    id: "checkout",
    label: "Checkout",
    value: "结账服务",
    raw: "checkout",
  },
  { keys: ["搜索", "search"], id: "search", label: "Search", value: "搜索服务", raw: "search" },
  { keys: ["认证", "登录", "auth"], id: "auth", label: "Auth", value: "认证服务", raw: "auth" },
];

const matchServiceClause = (text: string): AskFilterClause | null => {
  for (const item of SERVICE_PATTERNS) {
    const phrase = findPhrase(text, item.keys);
    if (!phrase) continue;
    return {
      id: "service",
      phrase,
      field: "服务",
      selectedIndex: 0,
      readings: [
        {
          id: item.id,
          label: item.label,
          filter: { id: `service:${item.id}`, field: "service", value: item.value, raw: item.raw },
        },
      ],
    };
  }
  return null;
};

const BROWSER_PATTERNS: Array<{ keys: string[]; readings: AskFilterReading[] }> = [
  {
    keys: ["safari"],
    readings: [
      {
        id: "safari-all",
        label: "Safari",
        detail: "含桌面端与 iOS",
        filter: { id: "browser:safari-all", field: "browser", value: "Safari", raw: "safari" },
      },
      {
        id: "safari-ios",
        label: "仅 Safari · iOS",
        filter: {
          id: "browser:safari-ios",
          field: "browser",
          value: "Safari · iOS",
          raw: "safari-ios",
        },
      },
    ],
  },
  {
    keys: ["chrome"],
    readings: [
      {
        id: "chrome",
        label: "Chrome",
        filter: { id: "browser:chrome", field: "browser", value: "Chrome", raw: "chrome" },
      },
    ],
  },
  {
    keys: ["firefox"],
    readings: [
      {
        id: "firefox",
        label: "Firefox",
        filter: { id: "browser:firefox", field: "browser", value: "Firefox", raw: "firefox" },
      },
    ],
  },
];

const matchBrowserClause = (text: string): AskFilterClause | null => {
  for (const item of BROWSER_PATTERNS) {
    const phrase = findPhrase(text, item.keys);
    if (!phrase) continue;
    return { id: "browser", phrase, field: "浏览器", selectedIndex: 0, readings: item.readings };
  }
  return null;
};

const matchTimeClause = (text: string): AskFilterClause | null => {
  const deploy = findPhrase(text, ["发布后", "since the deploy", "deploy"]);
  const hour = deploy ? null : findPhrase(text, ["近一小时", "最近一小时", "last hour"]);
  const phrase = deploy ?? hour;
  if (!phrase) return null;
  return {
    id: "time",
    phrase,
    field: "时间",
    selectedIndex: deploy ? 0 : 1,
    readings: [
      {
        id: "after-deploy",
        label: "13:58 之后",
        detail: "最近一次发布",
        filter: { id: "time:deploy", field: "time", value: "13:58 之后", raw: "deploy" },
      },
      {
        id: "last-hour",
        label: "最近 1 小时",
        filter: { id: "time:hour", field: "time", value: "最近 1 小时", raw: "hour" },
      },
    ],
  };
};

const matchStatusClause = (text: string): AskFilterClause | null => {
  const phrase = findPhrase(text, ["错误", "报错", "errors", "error"]);
  if (!phrase) return null;
  return {
    id: "status",
    phrase,
    field: "状态码",
    selectedIndex: 0,
    readings: [
      {
        id: "5xx",
        label: "5xx",
        detail: "服务端异常",
        filter: { id: "status:5xx", field: "status", value: "5xx 服务端错误", raw: "5xx" },
      },
      {
        id: "4xx-5xx",
        label: "4xx 与 5xx",
        detail: "全部非 2xx",
        filter: { id: "status:all-err", field: "status", value: "全部异常状态", raw: "all-err" },
      },
    ],
  };
};

const CLAUSE_MATCHERS = [
  matchLatencyClause,
  matchServiceClause,
  matchBrowserClause,
  matchTimeClause,
  matchStatusClause,
];

export const parseRequestQuery = (text: string): AskFilterClause[] =>
  CLAUSE_MATCHERS.map((fn) => fn(text)).filter((item): item is AskFilterClause => item !== null);

export const parseRequestQueryAsync = (
  text: string,
  signal: AbortSignal,
): Promise<AskFilterClause[]> =>
  new Promise((resolve, reject) => {
    const delayMs =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : 780;
    const timer = setTimeout(() => resolve(parseRequestQuery(text)), delayMs);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });

export const INITIAL_ASK_CLAUSES: AskFilterClause[] = parseRequestQuery(INITIAL_ASK_QUERY);

const FIELD_PREDICATES: Record<string, (row: DemoRequestLog, raw: unknown) => boolean> = {
  latency: (row, raw) => typeof raw !== "number" || row.durationMs >= raw,
  service: (row, raw) => typeof raw !== "string" || row.service === raw,
  browser: (row, raw) =>
    raw === "safari"
      ? row.browser.startsWith("Safari")
      : raw === "safari-ios"
        ? row.browser === "Safari · iOS"
        : typeof raw !== "string" || row.browser.toLowerCase() === raw,
  time: (row, raw) => (raw === "deploy" ? row.afterDeploy : row.minutesAgo <= 60),
  status: (row, raw) => (raw === "5xx" ? row.status >= 500 : row.status >= 400),
};

export const filterRequestLogs = (
  logs: DemoRequestLog[],
  filters: AskFilterItem[],
): DemoRequestLog[] =>
  logs.filter((row) =>
    filters.every((filter) => {
      const predicate = FIELD_PREDICATES[filter.field];
      return predicate ? predicate(row, filter.raw) : true;
    }),
  );

export const countRequestMatches = (filters: AskFilterItem[]): number => {
  if (filters.length === 0) return DEMO_TOTAL_REQUESTS;
  const matched = filterRequestLogs(DEMO_REQUEST_LOGS, filters).length;
  return matched === 0 ? 0 : matched * 8;
};

export const formatRequestReadback = (filters: AskFilterItem[]): string =>
  filters.map((item) => item.value).join("、");

export const formatDurationLabel = (durationMs: number): string =>
  durationMs >= 1000 ? `${(durationMs / 1000).toFixed(2)}s` : `${durationMs}ms`;
