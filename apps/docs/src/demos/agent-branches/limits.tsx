import { AgentBranches } from "@matt-ui/ui";

export const BranchLimits = () => (
  <AgentBranches
    className="max-w-[48rem]"
    title="索引更新"
    autoPlay={false}
    startAt={30}
    window={30}
    contextLimit={32000}
    agents={[
      { id: "main", name: "索引服务", base: 3000 },
      { id: "parse", parent: "main", name: "文档解析", start: 5, summary: 800 },
    ]}
    tasks={[
      { id: "1", agent: "main", label: "扫描目录", start: 0, end: 4, tokens: 1000 },
      {
        id: "2",
        agent: "parse",
        label: "全文解析失败",
        start: 6,
        end: 14,
        failed: true,
        tokens: 31000,
      },
      { id: "3", agent: "parse", label: "分段重试", start: 15, end: 21, tokens: 5500 },
      { id: "4", agent: "main", label: "写入索引", start: 22, end: 30, tokens: 800 },
    ]}
  />
);
