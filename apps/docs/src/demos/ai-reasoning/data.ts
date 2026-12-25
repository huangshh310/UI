/**
 * AiReasoning 示例数据。正式组件不内置任何推理步骤，这里的数据只服务于展示站示例。
 */
import type { AiReasoningStep } from "@matt-ui/motion";

export const KYOTO_TRIP_STEPS: AiReasoningStep[] = [
  {
    id: "s1",
    tag: "天气",
    title: "查询京都本周末天气与日落时间",
    detail: "周六多云转晴 21°C，鸭川日落约 17:42，适合户外步行。",
    duration: "0.6s",
  },
  {
    id: "s2",
    tag: "路线",
    title: "按步行距离串联东山与冈崎街区",
    detail: "南禅寺 → 哲学之道 → 京瓷美术馆总步行约 3.2 公里。",
    duration: "0.9s",
  },
  {
    id: "s3",
    tag: "精选",
    title: "筛选高评分手冲咖啡馆与晚餐位置",
    detail: "剔除需长队预约门店，保留三家可直接到店的小馆。",
    duration: "0.5s",
  },
];

/** 模拟流式推理过程中已经产生的步骤 */
export const STREAMING_STEPS: AiReasoningStep[] = KYOTO_TRIP_STEPS.slice(0, 2);

/** 模拟模型推理接口返回的原始轨迹结构：字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface ReasoningTraceEvent {
  seq: number;
  kind: "tool_call" | "analysis";
  summary: string;
  output?: string;
  elapsed_ms: number;
}

export const REASONING_TRACE: ReasoningTraceEvent[] = [
  {
    seq: 1,
    kind: "tool_call",
    summary: "Search release checklist",
    output: "Found 12 open items in the release board.",
    elapsed_ms: 420,
  },
  {
    seq: 2,
    kind: "analysis",
    summary: "Compare regression results",
    output: "All 128 regression cases passed on the RC build.",
    elapsed_ms: 880,
  },
  { seq: 3, kind: "analysis", summary: "Draft go / no-go summary", elapsed_ms: 310 },
];

export const toReasoningSteps = (events: ReasoningTraceEvent[]): AiReasoningStep[] =>
  events.map((event) => ({
    id: String(event.seq),
    title: event.summary,
    detail: event.output,
    tag: event.kind === "tool_call" ? "tool" : undefined,
    duration: `${(event.elapsed_ms / 1000).toFixed(1)}s`,
  }));

/** Variant 1 (collapsible): 6 步安全审计流式推演轨迹 */
export const AUTH_AUDIT_STREAM_STEPS: AiReasoningStep[] = [
  {
    id: "jwt-1",
    title: "读取请求上下文与当前选中代码块，定位鉴权中间件中的令牌校验入口。",
  },
  {
    id: "jwt-2",
    title: "验签调用未配置算法白名单，使用 none 或弱签名算法伪造的令牌存在绕过风险。",
  },
  {
    id: "jwt-3",
    title: "追踪签名密钥的环境变量加载链路，确认不会写入审计日志或回传给客户端。",
  },
  {
    id: "jwt-4",
    title: "计划将验签算法显式锁定为 HS256，并在每次入站请求中校验签发方与受众声明。",
  },
  {
    id: "jwt-5",
    title: "检查时钟偏移容忍窗口与过期令牌错误码，确保与网关统一拦截策略一致。",
  },
  {
    id: "jwt-6",
    title: "补充畸形头部与篡改载荷回归用例，汇总可落地的最小补丁与发布核对清单。",
  },
];

export const AUTH_AUDIT_DELAYS = [700, 900, 800, 850, 800, 900] as const;

/** Variant 2 (tools): 4 步工具调用时间线（含检索、读文件、测试失败、修复编辑） */
export const AUTH_TOOL_STEPS: AiReasoningStep[] = [
  {
    id: "tool-1",
    icon: "search",
    title: "检索安全规范",
    runningDetail: "jwt alg none 攻击",
    detail: "7 条结果",
    duration: "1.6s",
    durationMs: 1600,
    status: "done",
  },
  {
    id: "tool-2",
    icon: "read",
    title: "读取 auth.ts",
    runningDetail: "src/middleware/auth.ts",
    detail: "142 行",
    duration: "0.8s",
    durationMs: 800,
    status: "done",
  },
  {
    id: "tool-3",
    icon: "terminal",
    title: "运行 npm test",
    runningDetail: "auth.middleware.test.ts",
    detail: "2 项失败",
    duration: "2.4s",
    durationMs: 2400,
    status: "failed",
  },
  {
    id: "tool-4",
    icon: "edit",
    title: "编辑 auth.ts",
    runningDetail: "锁定算法白名单 HS256",
    detail: "+8 -2",
    duration: "1.2s",
    durationMs: 1200,
    status: "done",
  },
];

/** Variant 3 & 4 (ticker / timer): 6 步精简步骤短句 */
export const AUTH_TICKER_STEPS: AiReasoningStep[] = [
  { id: "tk-1", title: "读取鉴权中间件源码与路由挂载顺序" },
  { id: "tk-2", title: "核查令牌验签参数与算法白名单配置" },
  { id: "tk-3", title: "追踪签名密钥加载路径与环境变量边界" },
  { id: "tk-4", title: "锁定 HS256 算法并校验签发方声明" },
  { id: "tk-5", title: "复核鉴权单元测试与边界异常覆盖" },
  { id: "tk-6", title: "生成最小修复补丁与回归测试用例" },
];

export const AUTH_TICKER_DELAYS = [750, 800, 850, 800, 750, 850] as const;
export const AUTH_TIMER_DELAYS = [1000, 1000, 1000, 1000, 1000, 1000] as const;

/** Variant 5 (sources): 7 条检索来源（前 4 条月牙叠放，后 3 条聚合为 +3 胶囊） */
export const AUTH_SOURCE_STEPS: AiReasoningStep[] = [
  {
    id: "src-1",
    title: "JSON Web Token 安全实践清单",
    domain: "owasp.org",
    badge: "O",
    href: "https://owasp.org",
  },
  {
    id: "src-2",
    title: "RFC 8725 · JWT 最佳当前实践",
    domain: "rfc-editor.org",
    badge: "R",
    href: "https://www.rfc-editor.org/rfc/rfc8725",
  },
  {
    id: "src-3",
    title: "令牌签名与算法校验指南",
    domain: "jwt.io",
    badge: "J",
    href: "https://jwt.io",
  },
  {
    id: "src-4",
    title: "Web Crypto HMAC 验签规范",
    domain: "w3.org",
    badge: "W",
    href: "https://www.w3.org/TR/WebCryptoAPI/",
  },
  {
    id: "src-5",
    title: "鉴权算法混淆漏洞分析",
    domain: "cwe.mitre.org",
    badge: "C",
    href: "https://cwe.mitre.org",
  },
  {
    id: "src-6",
    title: "Node.js 加密模块安全说明",
    domain: "nodejs.org",
    badge: "N",
    href: "https://nodejs.org",
  },
  {
    id: "src-7",
    title: "HTTP 认证标头与错误状态码",
    domain: "developer.mozilla.org",
    badge: "M",
    href: "https://developer.mozilla.org",
  },
];

export const AUTH_SOURCE_DELAYS = [500, 360, 320, 340, 300, 280, 300] as const;
