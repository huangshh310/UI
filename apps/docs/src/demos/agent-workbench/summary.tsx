import { AgentWorkbench } from "@matt-ui/ui";
import { BookOpen, ChartColumn, Database, Mail, Search, Table } from "lucide-react";

export function AgentWorkbenchSummary() {
  return (
    <AgentWorkbench
      title="周报工作台"
      user={{ name: "许宁", message: "汇总上周工单，列出尚未解决的问题。" }}
      agent={{ id: "support", name: "客服分析助手", subtitle: "只读访问" }}
      done
      steps={[
        { id: "read", at: "db", text: "汇总 126 条工单" },
        { id: "write", at: "table", text: "导出 8 条待处理记录" },
      ]}
      tools={[
        { id: "db", name: "工单库", logo: <Database />, scope: "只读", last: "读取上周工单" },
        { id: "table", name: "表格", logo: <Table />, scope: "创建表格", last: "导出待处理记录" },
        { id: "search", name: "搜索", logo: <Search />, scope: "内部资料" },
        { id: "mail", name: "邮件", logo: <Mail /> },
        { id: "docs", name: "知识库", logo: <BookOpen /> },
        { id: "report", name: "数据分析", logo: <ChartColumn /> },
      ]}
    />
  );
}
