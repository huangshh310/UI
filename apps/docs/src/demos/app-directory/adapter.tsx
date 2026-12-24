"use client";

import { AppDirectory, type AppDirectoryData } from "@matt-ui/motion";
import { useState } from "react";
import { APP_DIRECTORY_CATEGORIES } from "./data";

interface PluginCatalogPayload {
  heading: string;
  desc: string;
  plugins: readonly {
    slug: string;
    displayName: string;
    publisher: string;
    summary: string;
    groups: readonly string[];
    featured: boolean;
    official: boolean;
    installed: boolean;
  }[];
}

const EXTERNAL_PLUGINS: PluginCatalogPayload = {
  heading: "工作区连接器中心",
  desc: "通过 adapter 对接内部插件注册服务并受控管理已安装状态。",
  plugins: [
    {
      slug: "alert-relay",
      displayName: "告警中继站",
      publisher: "可观测团队",
      summary: "将链路告警与值班排班打通，自动分派至责任小组频道。",
      groups: ["communication", "automation"],
      featured: true,
      official: true,
      installed: true,
    },
    {
      slug: "schema-sync",
      displayName: "数据模型同步",
      publisher: "数据平台组",
      summary: "实时监听表结构变更并自动推送至文档知识库与变更日志。",
      groups: ["docs", "development"],
      featured: true,
      official: true,
      installed: false,
    },
    {
      slug: "ledger-audit",
      displayName: "财务对账桥",
      publisher: "结算平台组",
      summary: "每日定时汇总渠道流水并生成自动化对账差异报告。",
      groups: ["billing", "analytics"],
      featured: false,
      official: true,
      installed: false,
    },
  ],
};

const adaptCatalog = (src: PluginCatalogPayload): AppDirectoryData => ({
  title: src.heading,
  subtitle: src.desc,
  categories: APP_DIRECTORY_CATEGORIES.slice(0, 6),
  apps: src.plugins.map((item, idx) => ({
    id: item.slug,
    name: item.displayName,
    vendor: item.publisher,
    description: item.summary,
    categories: item.groups,
    essential: item.featured,
    verified: item.official,
    connected: item.installed,
    tileTone: idx === 0 ? "blue" : idx === 1 ? "ink" : "purple",
    glyph: idx === 0 ? "spark-bolt" : idx === 1 ? "git-node" : "ledger-bars",
  })),
});

export default function AppDirectoryAdapterDemo() {
  const [connectedIds, setConnectedIds] = useState<string[]>(["alert-relay"]);

  return (
    <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-secondary/60 px-3 py-2 text-xs text-muted-foreground">
        <span>受控已连接标识：{connectedIds.length > 0 ? connectedIds.join("、") : "暂无"}</span>
        <span className="font-medium text-foreground tabular-nums">
          共 {connectedIds.length} 项
        </span>
      </div>
      <AppDirectory
        data={EXTERNAL_PLUGINS}
        adapter={adaptCatalog}
        connectedIds={connectedIds}
        connectDelayMs={200}
        onConnectChange={(id, next) =>
          setConnectedIds((prev) =>
            next ? [...new Set([...prev, id])] : prev.filter((x) => x !== id),
          )
        }
        label="应用集成目录（外部数据适配）"
      />
    </div>
  );
}
