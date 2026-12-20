/**
 * ResponseStream 示例数据。正式组件不内置任何对话数据，这里的数据只服务于展示站示例。
 */
import type { ResponseSteer, ResponseStreamData } from "@matt-ui/motion";

export const PART_ONE =
  "建议分三步灰度上线新的计费页面：先通过功能开关向内部团队开放一周，观察错误率与首次支付耗时；确认稳定后放量至 10% 的新注册用户，同时保留旧页面作为回退入口，并按日对比转化率。";

export const PART_TWO =
  "简版结论：先内部灰度，再放量 10%，连续一周转化率稳定后全量切换。接下来我会整理上线检查清单。";

export const BASIC_FULL_TEXT = `${PART_ONE}\n\n${PART_TWO}`;
export const BASIC_BEND_OFFSET = PART_ONE.length + 2;

export const INITIAL_QUEUED_STEER: ResponseSteer = {
  id: "q-finance",
  text: "顺便起草发给财务团队的同步邮件",
  kind: "queued",
};

export const AUTO_STEER_ITEM: ResponseSteer = {
  id: "s-short",
  text: "再精简一些",
  kind: "steer",
};

export const CLASSIC_RESPONSE_DATA: ResponseStreamData = {
  streamStatus: "done",
  text: `可以通过 \`createFeatureFlag\` 在路由入口控制放量比例：

\`\`\`ts
export function showNewBilling(orgId: string, ratio = 0.1) {
  return hashOrg(orgId) % 100 < Math.round(ratio * 100);
}
\`\`\`

建议同时记录 \`billing_variant\` 埋点，便于回滚前核对支付转化率。`,
  agent: { id: "builder", name: "Builder" },
  steer: [{ id: "next-1", text: "补充对应的单元测试用例", kind: "queued" }],
  meta: { ms: 4200, tokens: 138 },
};

export const EXTENSIONS_SAMPLE_TEXT =
  "已完成 3 个节点的健康检查：主库写入延迟维持在 12ms，从库复制延迟为 38ms。";

export const EXTENSIONS_INITIAL_STEERS: ResponseSteer[] = [
  { id: "s1", text: "按严重程度排序", kind: "steer" },
  { id: "q1", text: "列出需要回滚的迁移脚本", kind: "queued" },
  { id: "q2", text: "生成值班群播报摘要", kind: "queued" },
  { id: "q3", text: "附带最近一小时错误日志链接", kind: "queued" },
];

export interface CompletionApiPayload {
  id: string;
  model_name: string;
  body: string;
  finish_state: "streaming" | "stopped" | "failed" | "done";
  metrics: { latency_ms: number; completion_tokens: number };
}

export const COMPLETION_API_PAYLOAD: CompletionApiPayload = {
  id: "msg-402",
  model_name: "Release Copilot",
  body: "Enable the `billing_v2` flag for internal staff first, monitor error rate for 7 days, then ramp to 10%.",
  finish_state: "done",
  metrics: { latency_ms: 2800, completion_tokens: 94 },
};

export const toResponseStreamData = (payload: CompletionApiPayload): ResponseStreamData => ({
  text: payload.body,
  streamStatus: payload.finish_state,
  agent: { id: payload.id, name: payload.model_name },
  meta: { ms: payload.metrics.latency_ms, tokens: payload.metrics.completion_tokens },
});
