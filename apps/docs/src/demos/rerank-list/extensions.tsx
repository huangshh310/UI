"use client";

import { RerankList, type RerankQuery } from "@matt-ui/motion";
import { useState } from "react";

const queries: RerankQuery[] = [
  {
    id: "migration",
    query: "线上大表新增非空字段，怎样避免长时间锁表？",
    chunks: [
      {
        id: "syntax",
        title: "修改字段约束的语法",
        snippet: "使用 ALTER TABLE 设置字段的非空约束。",
        similarity: 0.97,
        relevance: 0.42,
        reason: "说明了操作语法，缺少线上执行时的锁等待分析。",
      },
      {
        id: "phase",
        title: "迁移手册 › 分阶段添加非空字段",
        snippet: "先添加可空字段并部署双写，分批回填旧数据，完成校验后再启用非空约束。",
        similarity: 0.92,
        relevance: 0.99,
        reason: "将长时间的数据回填与需要加锁的结构变更分开。",
      },
      {
        id: "types",
        title: "选择合适的字段类型",
        snippet: "为有界状态值选择枚举或小整数。",
        similarity: 0.85,
        relevance: 0.12,
      },
      {
        id: "batch",
        title: "按主键分批回填",
        snippet: "每批独立提交，记录最后处理的主键，并根据复制延迟调整批量。",
        similarity: 0.83,
        relevance: 0.88,
        reason: "短事务可以减少单次回填占用行锁的时间。",
      },
      {
        id: "lock",
        title: "设置锁等待上限",
        snippet: "为迁移会话设置较短的 lock_timeout，在锁竞争时退出并择时重试。",
        similarity: 0.81,
        relevance: 0.82,
      },
      {
        id: "constraint",
        title: "约束检查与在线验证",
        snippet: "先添加 NOT VALID 的检查约束，再用 VALIDATE CONSTRAINT 验证已有数据。",
        similarity: 0.77,
        relevance: 0.95,
        reason: "把全表检查移到允许并发写入的验证阶段。",
      },
      {
        id: "rollback",
        title: "回退旧版本的写入逻辑",
        snippet: "回退前确认旧版本能够提供新列需要的值。",
        similarity: 0.74,
        relevance: 0.61,
      },
      {
        id: "default",
        title: "默认值与表重写",
        snippet: "新增列时使用易变表达式作为默认值会触发全表重写。",
        similarity: 0.73,
        relevance: 0.76,
      },
      {
        id: "index",
        title: "并发创建索引",
        snippet: "并发建索引会执行多次表扫描，需预留读取带宽。",
        similarity: 0.71,
        relevance: 0.35,
      },
      {
        id: "alert",
        title: "主从复制延迟告警",
        snippet: "复制延迟超过阈值时暂停回填任务。",
        similarity: 0.66,
        relevance: 0.54,
      },
      {
        id: "audit",
        title: "迁移前的数据抽样",
        snippet: "查询空值分布，并统计每个分区的记录数量。",
        similarity: 0.63,
        relevance: 0.5,
      },
      {
        id: "archive",
        title: "归档任务 archive_completed_migration_history_by_workspace_and_created_at",
        snippet: "按工作区归档历史变更记录。",
        similarity: 0.52,
        relevance: 0.04,
        reason: "归档历史记录与在线加列无关。",
      },
    ],
  },
];

export function RerankListExtensions() {
  const [topK, setTopK] = useState(3);
  return (
    <RerankList
      autoPlay={false}
      queries={queries}
      topK={topK}
      onTopKChange={setTopK}
      model={{ id: "postgres", name: "数据库运维手册", subtitle: "检索结果复核" }}
    />
  );
}
