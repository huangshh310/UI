/**
 * AgentFlameGraph 示例数据。正式组件不内置任何调用记录，这里的数据只服务于展示站示例。
 */
import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import type { FlameNode } from "@matt-ui/motion";
import { BookOpen, GitBranch, Terminal, FileText } from "lucide-react";

const agent = (
  name: string,
  start: number,
  end: number,
  modelName: string,
  children: FlameNode[],
): FlameNode => ({ id: name, name, start, end, kind: "agent", model: modelName, children });
function tool(name: string, start: number, end: number, detail: string): FlameNode {
  const github = name.startsWith("github");
  const shell = name === "shell.run";
  const Icon = github
    ? GitBranch
    : shell
      ? Terminal
      : name.startsWith("docs")
        ? BookOpen
        : FileText;
  return {
    id: `${name}-${start}`,
    name,
    start,
    end,
    kind: "tool",
    tool: github ? "GitHub" : shell ? "Shell" : "文档",
    icon: <Icon />,
    detail,
  };
}
const models = {
  "Claude Opus": <Claude.Color size={12} />,
  "Claude Sonnet": <Claude.Color size={12} />,
  "Claude Haiku": <Claude.Color size={12} />,
  "GPT-5": <OpenAI size={12} />,
  "Gemini Pro": <Gemini.Color size={12} />,
};
function model(
  name: keyof typeof models,
  start: number,
  end: number,
  tokens: number,
  cost: number,
  detail: string,
  children?: FlameNode[],
): FlameNode {
  return {
    id: `${name}-${start}`,
    name,
    kind: "llm",
    icon: models[name],
    start,
    end,
    tokens,
    cost,
    detail,
    ...(children ? { children } : {}),
  };
}
const planning = agent("规划助手", 4500, 21000, "Claude Sonnet", [
  model("Claude Sonnet", 4800, 11200, 14800, 0.21, "梳理版本范围", [
    tool("docs.read", 5400, 7800, "读取需求说明"),
    tool("github.issues", 8200, 10500, "核对里程碑"),
  ]),
  model("Claude Sonnet", 11500, 20500, 11600, 0.17, "安排发布任务", [
    tool("github.update", 15200, 18000, "登记任务负责人"),
  ]),
]);
const research = agent("调研助手", 21500, 52500, "GPT-5", [
  tool("github.search", 22000, 25500, "查找结算页入口"),
  model("GPT-5", 26000, 33200, 18400, 0.29, "检查依赖影响范围", [
    tool("github.read", 26500, 28400, "读取结算模块"),
    tool("github.read", 30000, 32200, "读取测试配置"),
  ]),
  agent("文档检索", 33500, 45800, "Gemini Pro", [
    tool("docs.search", 33900, 35700, "检索接口约定"),
    model("Gemini Pro", 36000, 42100, 40100, 0.58, "提取迁移注意事项", [
      tool("docs.read", 36400, 37800, "读取旧版文档"),
      tool("docs.read", 39200, 40600, "读取新版文档"),
    ]),
    agent("链接检查", 42500, 45300, "GPT-5", [
      model("GPT-5", 42700, 45100, 1800, 0.005, "验证示例链接", [
        tool("github.read", 43000, 44200, "核对示例路径"),
      ]),
    ]),
  ]),
  tool("github.read", 46200, 48100, "检查变更记录"),
  model("GPT-5", 48200, 52300, 6100, 0.02, "整理接口差异"),
]);
const shard = (id: number, start: number) =>
  agent(`分组 ${id}`, start, start + 3000, "Claude Haiku", [
    model("Claude Haiku", start + 100, start + 2800, 1400, 0.005, "运行分组用例", [
      tool("shell.run", start + 300, start + 2200, `pnpm test --shard=${id}/2`),
    ]),
  ]);
const fix = agent("修复助手", 80500, 106500, "Claude Sonnet", [
  agent("复现", 81000, 88300, "Claude Haiku", [
    model("Claude Haiku", 81200, 85200, 1600, 0.01, "分析超时原因"),
    tool("shell.run", 85400, 88200, "运行单个失败用例"),
  ]),
  agent("二分定位", 88500, 98600, "Claude Haiku", [
    model("Claude Haiku", 89000, 92000, 2100, 0.01, "缩小回归范围", [
      tool("shell.run", 89500, 91300, "检查最近的改动"),
    ]),
    shard(1, 92200),
    shard(2, 95400),
  ]),
  model("Claude Sonnet", 99000, 105700, 8200, 0.11, "修正异步断言", [
    tool("github.read", 99500, 101000, "读取测试文件"),
    tool("github.update", 102600, 104500, "保存修正"),
  ]),
]);
const failed: FlameNode = {
  ...tool("shell.run", 73000, 80000, "pnpm test"),
  status: "failed",
  error: "3 个用例超时，结算页未在 5 秒内返回结果。",
};
const development = agent("开发助手", 53000, 123500, "Claude Sonnet", [
  model("Claude Sonnet", 53500, 64500, 30900, 0.58, "修改结算逻辑和单元测试", [
    tool("github.read", 55000, 56400, "读取价格计算逻辑"),
    tool("github.search", 57000, 59000, "定位调用入口"),
    tool("github.update", 60400, 63400, "写入变更"),
  ]),
  tool("shell.run", 64800, 72000, "pnpm build"),
  agent("测试助手", 72500, 112500, "Claude Haiku", [
    failed,
    fix,
    tool("shell.run", 107000, 112000, "检查结算流程"),
  ]),
  agent("代码检查", 113000, 119000, "Claude Haiku", [
    tool("shell.run", 113500, 116000, "pnpm lint"),
    model("Claude Haiku", 116000, 118800, 2400, 0.02, "检查格式变化"),
  ]),
  tool("github.create_pr", 119400, 123200, "生成合并请求"),
]);
const release = agent("发布助手", 124000, 134000, "Gemini Pro", [
  model("Gemini Pro", 124300, 130000, 11700, 0.19, "起草版本说明", [
    tool("docs.read", 124600, 127200, "阅读上一版说明"),
    tool("docs.update", 127900, 129400, "保存发布记录"),
  ]),
  tool("notify.send", 130500, 133500, "准备发布通知"),
]);
export const run = agent("调度助手", 0, 134000, "Claude Opus", [
  model("Claude Opus", 0, 3900, 6200, 0.61, "分解结算页发布任务", [
    tool("github.issues", 1300, 2500, "读取待处理问题"),
  ]),
  planning,
  research,
  development,
  release,
]);

function isComplete(node: FlameNode, now: number, retry: string) {
  return (
    node.end! <= now && (retry === "idle" || node.start > failed.start || node.end! < failed.start)
  );
}
export function snapshot(
  node: FlameNode,
  now: number,
  retry: "idle" | "running" | "done",
): FlameNode {
  if (node === failed && retry !== "idle")
    return {
      ...tool(
        "shell.run",
        73000,
        80000,
        retry === "done" ? "重试完成，全部用例通过" : "正在重新运行测试",
      ),
      status: retry,
    };
  if (isComplete(node, now, retry)) return node;
  const progress = Math.min(1, (now - node.start) / (node.end! - node.start));
  const result = { ...node };
  if (progress < 1) {
    result.end = now;
    result.status = "running";
  }
  if (node.tokens) result.tokens = Math.round(node.tokens * progress);
  if (node.cost) result.cost = node.cost * progress;
  if (node.children)
    result.children = node.children
      .filter((child) => child.start < now)
      .map((child) => snapshot(child, now, retry));
  return result;
}

/** 链路追踪服务返回的原始 span 结构，字段命名由你的服务决定 */
export interface TraceSpan {
  span_id: string;
  operation: string;
  type: "agent" | "llm" | "tool";
  offset_ms: number;
  duration_ms: number;
  usage?: { tokens: number; usd: number };
  error?: string;
  spans?: TraceSpan[];
}

export const TRACE: TraceSpan = {
  span_id: "root",
  operation: "release-bot",
  type: "agent",
  offset_ms: 0,
  duration_ms: 9200,
  spans: [
    {
      span_id: "plan",
      operation: "plan changes",
      type: "llm",
      offset_ms: 200,
      duration_ms: 3800,
      usage: { tokens: 5200, usd: 0.08 },
    },
    {
      span_id: "tests",
      operation: "run tests",
      type: "tool",
      offset_ms: 4200,
      duration_ms: 3100,
      error: "2 tests failed",
    },
    {
      span_id: "notes",
      operation: "write notes",
      type: "llm",
      offset_ms: 7400,
      duration_ms: 1700,
      usage: { tokens: 2100, usd: 0.03 },
    },
  ],
};

/** 把 span 树转换为 AgentFlameGraph 的数据模型 */
export const toFlameNode = (span: TraceSpan): FlameNode => ({
  id: span.span_id,
  name: span.operation,
  kind: span.type,
  start: span.offset_ms,
  end: span.offset_ms + span.duration_ms,
  status: span.error ? "failed" : "done",
  error: span.error,
  tokens: span.usage?.tokens,
  cost: span.usage?.usd,
  children: span.spans?.map(toFlameNode),
});
