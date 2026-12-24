"use client";

import { AiAnswer, type AiAnswerData, type AiAnswerSourceKind } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";

interface ExternalRagPayload {
  queryText: string;
  markdownBody: string;
  elapsedSeconds: number;
  citations: readonly {
    docId: string;
    channel: string;
    heading: string;
    href: string;
    excerpt: string;
    category: AiAnswerSourceKind;
  }[];
  nextQuestions: readonly string[];
}

const PRESETS: Record<"architecture" | "release", ExternalRagPayload> = {
  architecture: {
    queryText: "前端文档站首屏体积如何控制在 120KB 以内？",
    markdownBody: [
      "核心策略是**按路由拆分示例包**并将静态清单与动态演示彻底隔离 [1,2]。",
      "",
      "- **目录裁剪**：服务端仅向目录页传递轻量摘要，不包含完整 API 表格与长源码 [1]。",
      "- **按需加载**：各组件演示通过动态映射延迟加载，首屏只拉取当前视口内示例 [2,3]。",
      "",
      "实测上述两项改动即可将首屏脚本压缩至约 98KB [3]。",
    ].join("\n"),
    elapsedSeconds: 2.3,
    citations: [
      {
        docId: "c1",
        channel: "团队文档",
        heading: "展示站路由分包与清单裁剪规范",
        href: "https://docs.workspace.example/perf/split",
        excerpt: "将组件元数据拆分为摘要与详情两层，避免目录页打包完整文档正文。",
        category: "doc",
      },
      {
        docId: "c2",
        channel: "协作频道",
        heading: "#前端性能 —— 异步演示加载压测结论",
        href: "https://chat.workspace.example/channels/perf",
        excerpt: "切换按需加载后首页首包下降 61%，交互就绪时间缩短 420ms。",
        category: "chat",
      },
      {
        docId: "c3",
        channel: "城市百科",
        heading: "静态产物分析基线报表",
        href: "https://metrics.workspace.example/reports/bundle",
        excerpt: "最近连续 14 次构建首屏 gzip 体积均稳定在 96KB 至 102KB 区间。",
        category: "wiki",
      },
    ],
    nextQuestions: ["查看各路由的分包体积明细", "如何为包体积配置自动化门禁？"],
  },
  release: {
    queryText: "下周二发版前还需要完成哪些核验？",
    markdownBody: [
      "发版前需完成**静态门禁、消费方样式核验与生成物零差异检查**三项收尾工作 [1,2]。",
      "",
      "- **代码与类型**：执行全仓静态规则扫描、格式校验与严格类型检查 [1]。",
      "- **源码分发核对**：运行生成与校验脚本，确保分发清单与组件源码完全同步 [2]。",
    ].join("\n"),
    elapsedSeconds: 1.9,
    citations: [
      {
        docId: "r1",
        channel: "团队文档",
        heading: "发版前质量门禁清单",
        href: "https://docs.workspace.example/release/checklist",
        excerpt: "所有包需通过 lint、typecheck、test 与 build 四步全量验证。",
        category: "doc",
      },
      {
        docId: "r2",
        channel: "会务场地",
        heading: "变更集与分发索引同步指引",
        href: "https://docs.workspace.example/release/registry",
        excerpt: "提交前运行生成校验命令，确认工作区无未提交的生成差异。",
        category: "venue",
      },
    ],
    nextQuestions: ["生成本周期的版本变更日志摘要"],
  },
};

const adaptRagPayload = (raw: ExternalRagPayload): AiAnswerData => ({
  question: raw.queryText,
  answer: raw.markdownBody,
  durationText: `${raw.elapsedSeconds} 秒内生成`,
  sources: raw.citations.map((item) => ({
    id: item.docId,
    site: item.channel,
    title: item.heading,
    url: item.href,
    snippet: item.excerpt,
    kind: item.category,
  })),
  followUps: raw.nextQuestions,
});

export default function AiAnswerAdapterDemo() {
  const [preset, setPreset] = useState<keyof typeof PRESETS>("architecture");

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col items-center gap-4 p-2">
      <div className="flex flex-wrap justify-center gap-2">
        <Button
          size="sm"
          variant={preset === "architecture" ? "primary" : "outline"}
          onClick={() => setPreset("architecture")}
        >
          性能架构问答
        </Button>
        <Button
          size="sm"
          variant={preset === "release" ? "primary" : "outline"}
          onClick={() => setPreset("release")}
        >
          发版核验问答
        </Button>
      </div>
      <AiAnswer
        data={PRESETS[preset]}
        adapter={adaptRagPayload}
        onFollowUp={() => setPreset(preset === "architecture" ? "release" : "architecture")}
      />
    </div>
  );
}
