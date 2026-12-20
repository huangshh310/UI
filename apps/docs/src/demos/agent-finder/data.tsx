/**
 * AgentFinder 示例数据。正式组件不内置任何运行记录，这里的数据只服务于展示站示例。
 */
import { Claude, DeepSeek, Gemini, Github, Google, OpenAI, Qwen } from "@lobehub/icons";
import type { FinderAgent } from "@matt-ui/motion";
import { Database, ListChecks, Terminal } from "lucide-react";
const claude = { model: "Claude Opus", logo: <Claude.Color size={16} /> };
const gpt = { model: "GPT-5", logo: <OpenAI size={16} /> };
const gemini = { model: "Gemini Pro", logo: <Gemini.Color size={16} /> };

export const FINDER_AGENTS: FinderAgent[] = [
  {
    ...claude,
    id: "planner",
    name: "规划助手",
    status: "running",
    progress: 0.62,
    task: "确定分批发布的时间和回滚条件",
    tokens: 28410,
    cost: 1.14,
    updated: "刚刚",
    children: [
      {
        ...gemini,
        id: "scope",
        name: "需求梳理",
        status: "done",
        task: "核对本次上线的导出功能",
        tokens: 8530,
        cost: 0.22,
        updated: "09:06",
      },
      {
        ...gpt,
        id: "risk",
        name: "风险排查",
        status: "running",
        progress: 0.48,
        task: "检查大批量导出时的队列积压情况",
        tokens: 12946,
        cost: 0.36,
        updated: "刚刚",
        children: [
          {
            ...gpt,
            id: "capacity",
            name: "容量评估",
            status: "done",
            task: "统计高峰期的导出耗时",
            tokens: 3260,
            cost: 0.09,
            updated: "09:12",
            files: [
              {
                id: "latency",
                name: "导出耗时.csv",
                logo: <Database size={16} />,
                tool: "analytics.query",
                size: "1 KB",
                duration: "1.3 秒",
                updated: "09:12",
                request: "SELECT rows, p95_ms FROM export_benchmark ORDER BY rows;",
                response: "rows,p95_ms\n1000,420\n5000,1860\n10000,3920",
              },
            ],
          },
        ],
      },
    ],
    files: [
      {
        id: "release-plan",
        name: "发布计划.pdf",
        logo: <Google.Color size={16} />,
        tool: "drive.files.get",
        detail: "读取发布计划，确认首批开放范围和回滚条件。",
        size: "184 KB",
        duration: "1.2 秒",
        updated: "09:03",
        request: `{
  "fileId": "1Qn8kcP4bXjA2tW9Rsz6",
  "fields": "name,mimeType,size,description"
}`,
        response: `{
  "name": "发布计划.pdf",
  "mimeType": "application/pdf",
  "size": "188416",
  "description": "10:00 向 5% 的团队开放批量导出。观察 30 分钟，失败率超过 1% 时回滚。"
}`,
      },
      {
        id: "checklist",
        name: "验收清单.md",
        logo: <ListChecks size={16} />,
        tool: "checklist.create",
        size: "2 KB",
        duration: "0.6 秒",
        updated: "09:08",
        request: '{ "version": "v2.4", "feature": "批量导出" }',
        response: "- [x] 核对账单总额\n- [x] 验证导出权限\n- [ ] 演练回滚",
      },
    ],
  },
  {
    ...gpt,
    id: "developer",
    name: "研发助手",
    status: "running",
    progress: 0.34,
    task: "修复重复导出并运行回归测试",
    tokens: 36120,
    cost: 0.98,
    updated: "刚刚",
    files: [
      {
        id: "tests",
        name: "回归测试.log",
        logo: <Terminal size={16} />,
        tool: "shell.run",
        size: "6 KB",
        duration: "8.4 秒",
        updated: "09:15",
        request: "pnpm test export-queue",
        response: "导出队列：18 项测试通过。重复提交时复用同一任务。",
      },
    ],
  },
  {
    ...gemini,
    id: "writer",
    name: "文案助手",
    status: "waiting",
    task: "根据合并记录撰写更新日志",
    tokens: 6420,
    cost: 0.17,
    updated: "09:14",
    files: [
      {
        id: "notes",
        name: "更新日志.md",
        logo: <Github size={16} />,
        tool: "github.generate_release_notes",
        detail: "生成更新日志时服务暂时不可用，请重试。",
        failed: true,
        duration: "10 秒",
        updated: "09:14",
        request: '{ "tag_name": "v2.4", "previous_tag_name": "v2.3" }',
        response: '503 Service Unavailable\n{ "message": "服务暂时不可用" }',
      },
    ],
  },
  {
    id: "reviewer",
    name: "评审助手",
    model: "DeepSeek V3",
    logo: <DeepSeek.Color size={16} />,
    status: "done",
    task: "复核账单导出权限",
    tokens: 14832,
    cost: 0.12,
    updated: "09:11",
  },
  {
    ...claude,
    id: "publisher",
    name: "发布助手",
    status: "idle",
    task: "确认预览环境后分批发布",
    updated: "09:10",
  },
  {
    id: "support",
    name: "支持助手",
    model: "Qwen3",
    logo: <Qwen.Color size={16} />,
    status: "done",
    task: "更新帮助中心的常见问题",
    tokens: 5260,
    cost: 0.06,
    updated: "09:13",
  },
];

/** 后端返回的原始运行记录结构，字段命名由你的服务决定 */
export interface RunRecord {
  run_id: string;
  agent_name: string;
  state: "RUNNING" | "SUCCEEDED" | "FAILED" | "QUEUED";
  usage: { total_tokens: number; cost_usd: number };
  calls: { call_id: string; tool: string; ok: boolean; input: string; output: string }[];
  subruns?: RunRecord[];
}

export const RUN_RECORDS: RunRecord[] = [
  {
    run_id: "run_7f2",
    agent_name: "orchestrator",
    state: "RUNNING",
    usage: { total_tokens: 18240, cost_usd: 0.42 },
    calls: [
      {
        call_id: "c1",
        tool: "github.search",
        ok: true,
        input: '{ "q": "is:pr label:release" }',
        output: '{ "total_count": 12 }',
      },
    ],
    subruns: [
      {
        run_id: "run_7f3",
        agent_name: "reviewer",
        state: "FAILED",
        usage: { total_tokens: 5120, cost_usd: 0.11 },
        calls: [
          {
            call_id: "c2",
            tool: "ci.logs",
            ok: false,
            input: '{ "job": "e2e" }',
            output: "timeout after 300s",
          },
        ],
      },
    ],
  },
  {
    run_id: "run_7f4",
    agent_name: "writer",
    state: "SUCCEEDED",
    usage: { total_tokens: 3410, cost_usd: 0.05 },
    calls: [],
  },
];

const STATE_MAP = {
  RUNNING: "running",
  SUCCEEDED: "done",
  FAILED: "failed",
  QUEUED: "waiting",
} as const;

/** 把运行记录转换为 AgentFinder 的数据模型 */
export const toFinderAgents = (records: RunRecord[]): FinderAgent[] =>
  records.map((record) => ({
    id: record.run_id,
    name: record.agent_name,
    status: STATE_MAP[record.state],
    tokens: record.usage.total_tokens,
    cost: record.usage.cost_usd,
    children: record.subruns && toFinderAgents(record.subruns),
    files: record.calls.map((call) => ({
      id: call.call_id,
      name: `${call.tool}.json`,
      tool: call.tool,
      failed: !call.ok,
      request: call.input,
      response: call.output,
    })),
  }));
