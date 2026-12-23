import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentChatRailScreen,
  type AgentChatRailData,
  type AgentChatRailSendPayload,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_DATA: AgentChatRailData = {
  workspaceName: "架构研究台",
  railItems: [
    { id: "research", label: "深度研究", badgeCount: 2 },
    { id: "code", label: "代码审计" },
  ],
  projects: [
    {
      id: "p-kernel",
      name: "检索内核",
      monogram: "RK",
      summary: "查询规划与索引",
      sessionCount: 4,
    },
    { id: "p-security", name: "安全合规", monogram: "SC", summary: "权限与审计", sessionCount: 2 },
  ],
  sessions: [
    {
      id: "s-1",
      projectId: "p-kernel",
      title: "混合召回延迟排查",
      preview: "对比 BM25 与向量重排耗时",
      updatedAt: "10:24",
      pinned: true,
      citationCount: 2,
    },
    {
      id: "s-2",
      projectId: "p-kernel",
      title: "分片副本同步策略",
      preview: "评估弱一致性读取抖动",
      updatedAt: "昨天",
    },
    {
      id: "s-3",
      projectId: "p-security",
      title: "外链白名单校验规则",
      preview: "拦截非法脚本协议",
      updatedAt: "周一",
    },
  ],
  messages: [
    {
      id: "m-1",
      sessionId: "s-1",
      role: "user",
      content: "混合召回 P99 延迟偏高，主要瓶颈在哪里？",
      timestamp: "10:21",
    },
    {
      id: "m-2",
      sessionId: "s-1",
      role: "assistant",
      content: "根据采样剖析，主要耗时集中在二次重排阶段的串行特征拉取与冷缓存穿透。",
      timestamp: "10:22",
      citations: [
        { sourceId: "src-1", index: 1, label: "索引延迟报告", domain: "docs.nova.example" },
        { sourceId: "src-2", index: 2, label: "异常外链样例", domain: "unsafe.example" },
      ],
    },
  ],
  findings: [
    {
      id: "f-1",
      title: "重排特征拉取占比 62%",
      summary: "合并批量查询可降低 P99 约 48ms。",
      tag: "高优先",
      tone: "warning",
      sourceId: "src-1",
    },
  ],
  sources: [
    {
      id: "src-1",
      index: 1,
      title: "索引延迟基准报告",
      domain: "docs.nova.example",
      excerpt: "当并发查询超过 1200 QPS 时，单条特征查询放大尾部延迟。",
      publishedAt: "2026-12-18",
      relevanceScore: 96,
      href: "https://docs.nova.example/latency-benchmark",
      highlights: ["P99 剖析", "批量重排"],
    },
    {
      id: "src-2",
      index: 2,
      title: "不安全协议测试源",
      domain: "unsafe.example",
      excerpt: "此条目用于验证非白名单协议会被拦截。",
      relevanceScore: 40,
      href: "javascript:alert(1)",
    },
  ],
  suggestedPrompts: ["生成批量特征缓存改造清单"],
};

describe("AgentChatRailScreen", () => {
  it("渲染双侧边栏与联网引用对话，支持导轨、项目切换、检索会话、发送消息与来源切换", async () => {
    const user = userEvent.setup();
    const onRailChange = vi.fn<(id: string) => void>();
    const onProjectChange = vi.fn<(id: string) => void>();
    const onSelectSource = vi.fn<(id: string) => void>();
    const onSendMessage = vi.fn<(payload: AgentChatRailSendPayload) => void>();

    render(
      <AgentChatRailScreen
        data={SAMPLE_DATA}
        onRailChange={onRailChange}
        onProjectChange={onProjectChange}
        onSelectSource={onSelectSource}
        onSendMessage={onSendMessage}
      />,
    );

    await user.click(screen.getByRole("button", { name: "代码审计" }));
    expect(onRailChange).toHaveBeenCalledWith("code");

    const searchBox = screen.getByRole("searchbox", { name: "检索会话标题或摘要…" });
    await user.type(searchBox, "分片");
    expect(screen.getByRole("button", { name: /分片副本同步策略/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /混合召回延迟排查/ })).toBeNull();
    await user.clear(searchBox);

    await user.click(screen.getByRole("button", { name: "切换当前项目" }));
    await user.click(screen.getByRole("button", { name: /安全合规/ }));
    expect(onProjectChange).toHaveBeenCalledWith("p-security");

    const safeLink = screen.getByRole("link", { name: /访问原始来源/ });
    expect(safeLink.getAttribute("href")).toBe("https://docs.nova.example/latency-benchmark");

    await user.click(screen.getByRole("button", { name: /\[2\].*异常外链样例/ }));
    expect(onSelectSource).toHaveBeenCalledWith("src-2");
    expect(screen.getByText("链接协议受限，已阻止跳转")).toBeTruthy();

    const composer = screen.getByRole("textbox", { name: "对话输入框" });
    await user.type(composer, "请给出压测指标");
    await user.click(screen.getByRole("button", { name: "发送" }));
    expect(onSendMessage).toHaveBeenCalledWith({
      content: "请给出压测指标",
      sessionId: "s-3",
      projectId: "p-security",
      webSearch: true,
    });
  });

  it("支持 adapter、数据状态、自定义文案与 shell='inset' 包装", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentChatRailScreen
        data={{ title: "外部研究空间" }}
        adapter={(raw: { title: string }) => ({
          workspaceName: raw.title,
          messages: [{ id: "m-a", role: "assistant", content: "已接入自定义研究源。" }],
        })}
        shell="inset"
        shellData={{
          workspace: { name: "Nova Studio" },
          navItems: [{ id: "chat", label: "研究台" }],
        }}
      />,
    );

    expect(screen.getByText("已接入自定义研究源。")).toBeTruthy();
    expect(screen.getByText("Nova Studio")).toBeTruthy();

    rerender(
      <AgentChatRailScreen
        data={SAMPLE_DATA}
        status="error"
        error="索引服务暂时不可用"
        onRetry={onRetry}
        labels={{ retry: "重新连接" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新连接" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
