import { AgentBranches, type BranchAgent, type BranchTask } from "@matt-ui/ui";

const agents: BranchAgent[] = [
  { id: "lead", name: "报告主笔", base: 3000 },
  { id: "market", name: "市场调研", parent: "lead", start: 6.5, summary: 2400 },
  { id: "pricing", name: "竞品分析", parent: "lead", start: 6.5, summary: 3100 },
  { id: "voice", name: "客户反馈", parent: "lead", start: 6.5, summary: 1500 },
  { id: "verify", name: "事实核查", parent: "lead", start: 46, summary: 1600 },
  { id: "style", name: "文字校对", parent: "lead", start: 46, summary: 600 },
];
const tasks: BranchTask[] = [
  { id: "outline", agent: "lead", label: "拟定提纲", start: 0, end: 6, tokens: 4000 },
  { id: "search", agent: "market", label: "检索资料", start: 8, end: 14, tokens: 23000 },
  { id: "read", agent: "market", label: "阅读 12 份报告", start: 14, end: 22, tokens: 92000 },
  { id: "market-result", agent: "market", label: "总结", start: 22, end: 25, tokens: 4000 },
  { id: "crawl", agent: "pricing", label: "抓取 5 个站点", start: 8, end: 18, tokens: 57000 },
  { id: "price", agent: "pricing", label: "对比定价", start: 18, end: 28, tokens: 20000 },
  { id: "price-result", agent: "pricing", label: "总结", start: 28, end: 32, tokens: 4000 },
  { id: "query", agent: "voice", label: "查询工单", start: 8, end: 13, tokens: 21000 },
  { id: "tickets", agent: "voice", label: "归类 1,284 条反馈", start: 13, end: 23, tokens: 34000 },
  { id: "draft", agent: "lead", label: "撰写初稿", start: 34, end: 45, tokens: 14000 },
  { id: "check", agent: "verify", label: "核对 18 项数据", start: 48, end: 55, tokens: 29000 },
  { id: "tone", agent: "style", label: "润色", start: 48, end: 52, tokens: 11000 },
  { id: "final", agent: "lead", label: "定稿", start: 56, end: 62, tokens: 5000 },
];

export const AgentBranchesBasic = () => (
  <AgentBranches
    className="max-w-[48rem]"
    title="第四季度市场报告"
    agents={agents}
    tasks={tasks}
    duration={64}
    startAt={20}
  />
);
