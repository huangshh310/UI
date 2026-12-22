import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentMemoryScreen,
  type AgentActiveMemoryItem,
  type AgentMemoryDraft,
  type AgentMemoryScreenData,
  type AgentPendingMemoryItem,
  type AppShellData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_MEMORY_DATA: AgentMemoryScreenData = {
  title: "智能体记忆管理",
  workspaceName: "ops-studio",
  pendingMemories: [
    {
      id: "pend-1",
      content: "生成变更说明时优先列出影响面与回滚步骤",
      scope: "workspace",
      kind: "preference",
      sourceConversation: "周四发布前核对",
      extractedAt: "10 分钟前",
      confidencePercent: 94,
    },
    {
      id: "pend-2",
      content: "技术方案评审输出采用中文表格而非长段落",
      scope: "personal",
      kind: "preference",
      sourceConversation: "网关限流方案讨论",
      extractedAt: "32 分钟前",
      confidencePercent: 89,
    },
  ],
  memories: [
    {
      id: "mem-1",
      content: "所有数据库迁移脚本必须附带向前兼容与回滚校验",
      scope: "workspace",
      kind: "rule",
      source: "研发交付规范 v3.1",
      lastUsedAt: "8 分钟前",
      usageCount: 24,
    },
    {
      id: "mem-2",
      content: "结算服务主链路峰值 QPS 为 4200，告警阈值设定在 3500",
      scope: "project",
      kind: "fact",
      source: "对话：结算服务压测复盘",
      lastUsedAt: "1 小时前",
      usageCount: 11,
    },
    {
      id: "mem-3",
      content: "账务流水表严禁物理删除，只允许追加红冲记录",
      scope: "domain",
      kind: "rule",
      source: "账务领域约束文档",
      lastUsedAt: "昨天 17:40",
      usageCount: 19,
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Ops", monogram: "N" },
  navItems: [{ id: "memory", label: "记忆管理" }],
};

describe("AgentMemoryScreen", () => {
  it("支持审阅待确认记忆、搜索筛选、新增记忆与删除记忆", async () => {
    const user = userEvent.setup();
    const onApproveMemory = vi.fn<(memory: AgentPendingMemoryItem) => void>();
    const onDismissMemory = vi.fn<(memory: AgentPendingMemoryItem) => void>();
    const onAddMemory = vi.fn<(draft: AgentMemoryDraft) => void>();
    const onDeleteMemory = vi.fn<(memory: AgentActiveMemoryItem) => void>();

    render(
      <AgentMemoryScreen
        data={SAMPLE_MEMORY_DATA}
        onApproveMemory={onApproveMemory}
        onDismissMemory={onDismissMemory}
        onAddMemory={onAddMemory}
        onDeleteMemory={onDeleteMemory}
      />,
    );

    await user.click(
      screen.getByRole("button", {
        name: "确认保留记忆：生成变更说明时优先列出影响面与回滚步骤",
      }),
    );
    expect(onApproveMemory).toHaveBeenCalledWith(expect.objectContaining({ id: "pend-1" }));

    await user.click(
      screen.getByRole("button", {
        name: "丢弃待确认记忆：技术方案评审输出采用中文表格而非长段落",
      }),
    );
    expect(onDismissMemory).toHaveBeenCalledWith(expect.objectContaining({ id: "pend-2" }));

    await user.type(screen.getByLabelText("搜索已生效记忆"), "红冲");
    expect(screen.getByText("账务流水表严禁物理删除，只允许追加红冲记录")).toBeTruthy();
    expect(screen.queryByText("所有数据库迁移脚本必须附带向前兼容与回滚校验")).toBeNull();

    await user.clear(screen.getByLabelText("搜索已生效记忆"));

    await user.click(screen.getByRole("button", { name: "新增记忆" }));
    await user.type(screen.getByLabelText("记忆内容"), "灰度放量默认按 5% / 25% / 100% 三档推进");
    await user.click(screen.getByRole("button", { name: "保存记忆" }));
    expect(onAddMemory).toHaveBeenCalledWith(
      expect.objectContaining({
        content: "灰度放量默认按 5% / 25% / 100% 三档推进",
        scope: "workspace",
      }),
    );
    expect(screen.getByText("灰度放量默认按 5% / 25% / 100% 三档推进")).toBeTruthy();

    await user.click(
      screen.getByRole("button", {
        name: "删除记忆：所有数据库迁移脚本必须附带向前兼容与回滚校验",
      }),
    );
    expect(onDeleteMemory).toHaveBeenCalledWith(expect.objectContaining({ id: "mem-1" }));
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentMemoryScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "自定义记忆工作台",
          suggestions: [
            {
              key: "s1",
              text: "接口超时配置统一为 8 秒",
              chat: "网关排查",
              time: "刚刚",
            },
          ],
          saved: [
            {
              key: "k1",
              text: "日志字段必须脱敏手机号",
              origin: "合规手册",
              seen: "5 分钟前",
            },
          ],
        }}
        adapter={(raw: {
          heading: string;
          suggestions: { key: string; text: string; chat: string; time: string }[];
          saved: { key: string; text: string; origin: string; seen: string }[];
        }) => ({
          title: raw.heading,
          pendingMemories: raw.suggestions.map((item) => ({
            id: item.key,
            content: item.text,
            scope: "workspace",
            sourceConversation: item.chat,
            extractedAt: item.time,
          })),
          memories: raw.saved.map((item) => ({
            id: item.key,
            content: item.text,
            scope: "domain",
            source: item.origin,
            lastUsedAt: item.seen,
          })),
        })}
        labels={{ pendingHeading: "待审阅新偏好" }}
      />,
    );

    expect(screen.getByText("Nova Ops")).toBeTruthy();
    expect(screen.getByText("自定义记忆工作台")).toBeTruthy();
    expect(screen.getByText("待审阅新偏好")).toBeTruthy();

    rerender(<AgentMemoryScreen status="loading" labels={{ loading: "正在读取记忆索引" }} />);
    expect(screen.getByText("正在读取记忆索引")).toBeTruthy();

    rerender(<AgentMemoryScreen status="empty" labels={{ empty: "暂无长期记忆条目" }} />);
    expect(screen.getByText("暂无长期记忆条目")).toBeTruthy();

    rerender(
      <AgentMemoryScreen
        status="error"
        error="记忆存储服务暂不可用"
        onRetry={onRetry}
        labels={{ retry: "重试同步记忆" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试同步记忆" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
