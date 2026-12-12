import { AgentBoard } from "@matt-ui/ui";
import { Braces } from "lucide-react";

export const ProjectBoardDemo = () => (
  <AgentBoard
    className="max-w-[40rem]"
    title="研发项目概览"
    agents={[
      { id: "dev", name: "研发助手", logo: <Braces />, status: "working" },
      { id: "writer", name: "文档助手", tone: "green" },
    ]}
    projects={[
      { id: "billing", name: "结算服务" },
      { id: "system", name: "设计系统" },
    ]}
    updates={[
      { id: "1", agent: "dev", project: "billing", text: "实现迁移脚本" },
      { id: "2", agent: "dev", project: "system", text: "补充夜间模式示例" },
      { id: "3", agent: "writer", project: "system", text: "补充间距与字号的使用说明" },
    ]}
  />
);
