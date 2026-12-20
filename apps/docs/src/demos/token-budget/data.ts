/**
 * TokenBudget 示例数据。正式组件不内置任何运行消耗数据，这里的数据只服务于展示站示例。
 */
import type { TokenBudgetData } from "@matt-ui/motion";

export const RESEARCH_BUDGET_DATA: TokenBudgetData = {
  limit: 250_000,
  models: [
    { id: "opus", name: "Opus 5.5" },
    { id: "gpt", name: "GPT-5" },
    { id: "gemini", name: "Gemini Pro" },
    { id: "haiku", name: "Haiku 5.5" },
  ],
  runs: [
    { id: "r01", tokens: 162_000, model: "gpt" },
    { id: "r02", tokens: 94_000, model: "haiku" },
    { id: "r03", tokens: 122_000, model: "haiku" },
    { id: "r04", tokens: 185_000, model: "opus" },
    { id: "r05", tokens: 148_000, model: "opus" },
    { id: "r06", tokens: 88_000, model: "haiku" },
    { id: "r07", tokens: 132_000, model: "haiku" },
    { id: "r08", tokens: 210_000, model: "opus" },
    { id: "r09", tokens: 224_000, model: "opus" },
    { id: "r10", tokens: 308_000, model: "opus", label: "全仓深度研报" },
    { id: "r11", tokens: 174_000, model: "gpt" },
    { id: "r12", tokens: 196_000, model: "opus" },
    { id: "r13", tokens: 142_000, model: "haiku" },
    { id: "r14", tokens: 176_000, model: "gpt" },
    { id: "r15", tokens: 164_000, model: "gpt" },
    { id: "r16", tokens: 152_000, model: "gpt" },
    { id: "r17", tokens: 215_000, model: "opus" },
    { id: "r18", tokens: 184_000, model: "opus" },
    { id: "r19", tokens: 158_000, model: "opus" },
    { id: "r20", tokens: 140_000, model: "haiku" },
    { id: "r21", tokens: 220_000, model: "opus" },
    { id: "r22", tokens: 168_000, model: "opus" },
    { id: "r23", tokens: 218_000, model: "opus" },
    { id: "r24", tokens: 162_000, model: "gpt" },
    { id: "r25", tokens: 146_000, model: "gpt" },
    { id: "r26", tokens: 188_000, model: "gpt" },
  ],
};

export const CLASSIC_BUDGET_DATA: TokenBudgetData = {
  limit: 50_000,
  models: [
    { id: "fast", name: "Flash" },
    { id: "pro", name: "Pro" },
  ],
  runs: [
    { id: "c1", tokens: 18_000, model: "fast", label: "批次 A" },
    { id: "c2", tokens: 32_000, model: "fast", label: "批次 B" },
    { id: "c3", tokens: 55_000, model: "pro", label: "批次 C" },
    { id: "c4", tokens: 24_000, model: "fast", label: "批次 D" },
    { id: "c5", tokens: 62_000, model: "pro", label: "批次 E" },
  ],
};

export interface BudgetMetricsApiResponse {
  max_tokens_per_run: number;
  catalog: { code: string; display_name: string }[];
  executions: { exec_id: string; model_code: string; consumed_tokens: number; title?: string }[];
}

export const BUDGET_METRICS_API_RESPONSE: BudgetMetricsApiResponse = {
  max_tokens_per_run: 80_000,
  catalog: [
    { code: "sonnet", display_name: "Sonnet" },
    { code: "mini", display_name: "Mini" },
  ],
  executions: [
    { exec_id: "e1", model_code: "mini", consumed_tokens: 31_000, title: "Run #1" },
    { exec_id: "e2", model_code: "sonnet", consumed_tokens: 68_000, title: "Run #2" },
    { exec_id: "e3", model_code: "sonnet", consumed_tokens: 94_000, title: "Run #3" },
    { exec_id: "e4", model_code: "mini", consumed_tokens: 42_000, title: "Run #4" },
  ],
};

export const toTokenBudgetData = (res: BudgetMetricsApiResponse): TokenBudgetData => ({
  limit: res.max_tokens_per_run,
  models: res.catalog.map((m) => ({ id: m.code, name: m.display_name })),
  runs: res.executions.map((e) => ({
    id: e.exec_id,
    model: e.model_code,
    tokens: e.consumed_tokens,
    label: e.title,
  })),
});
