import type { PromptLibraryData, PromptTemplate } from "@matt-ui/motion";

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: "code-review",
    title: "架构与变更审查",
    category: "工程",
    tone: "blue",
    body: "请以 {role} 视角审查 {module} 模块的改动，重点核查 {focus} 风险，并给出可直接执行的修复清单。",
    variables: {
      role: { description: "评审角色", default: "资深前端架构师" },
      module: { description: "目标模块名", default: "推理调度层" },
      focus: { description: "核心检查项", default: "并发竞态与内存泄漏" },
    },
  },
  {
    id: "release-notes",
    title: "版本发布说明",
    category: "文档",
    tone: "violet",
    body: "基于 {version} 的提交记录，面向 {audience} 撰写一份简洁的更新日志，按新特性、修复与升级提示分组。",
    variables: {
      version: { description: "版本号", default: "v2.4.0" },
      audience: { description: "目标读者", default: "业务研发团队" },
    },
  },
  {
    id: "incident-summary",
    title: "故障复盘纪要",
    category: "运维",
    tone: "amber",
    body: "梳理 {service} 在 {window} 期间的告警与恢复过程，输出时间线、根因归类与防复发改造项。",
    variables: {
      service: { description: "受影响服务", default: "流式网关集群" },
      window: { description: "故障时间窗", default: "14:05 - 14:28" },
    },
  },
  {
    id: "meeting-digest",
    title: "会议纪要整理",
    category: "协作",
    tone: "green",
    body: "将本次 {topic} 讨论内容提炼为决策结论、待办负责人与下一里程碑日期，控制在 {limit} 字以内。",
    variables: {
      topic: { description: "会议主题", default: "Q4 组件体系评审" },
      limit: { description: "字数上限", default: "400" },
    },
  },
];

export interface PromptCatalogApiResponse {
  workspace: string;
  entries: {
    slug: string;
    name: string;
    group: string;
    template: string;
    defaults?: Record<string, string>;
  }[];
}

export const PROMPT_CATALOG_API_RESPONSE: PromptCatalogApiResponse = {
  workspace: "platform-ai",
  entries: [
    {
      slug: "rfc-review",
      name: "RFC Review",
      group: "Eng",
      template: "Review the {rfc} proposal from a {perspective} viewpoint and list top risks.",
      defaults: { rfc: "Component Contract v1", perspective: "API ergonomics" },
    },
    {
      slug: "changelog",
      name: "Release Digest",
      group: "Docs",
      template: "Summarize changes in {release} for {audience}.",
      defaults: { release: "v2.5", audience: "external developers" },
    },
  ],
};

export function toPromptLibraryData(res: PromptCatalogApiResponse): PromptLibraryData {
  return res.entries.map((entry) => ({
    id: entry.slug,
    title: entry.name,
    category: entry.group,
    body: entry.template,
    variables: entry.defaults
      ? Object.fromEntries(
          Object.entries(entry.defaults).map(([key, val]) => [key, { default: val }]),
        )
      : undefined,
  }));
}
