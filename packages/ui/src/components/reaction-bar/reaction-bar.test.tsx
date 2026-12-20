import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ReactionBar, type ReactionBarItem } from "../../index.js";

afterEach(cleanup);

const REACTIONS: ReactionBarItem[] = [
  { id: "like", kind: "like", label: "点赞", count: 128 },
  { id: "comment", kind: "comment", label: "评论", count: 24 },
  { id: "repost", kind: "repost", label: "转发", count: 9 },
  { id: "share", kind: "share", label: "分享" },
];

describe("ReactionBar", () => {
  it("渲染使用者提供的反应项、计数与未激活状态", () => {
    render(<ReactionBar reactions={REACTIONS} />);

    expect(screen.getByRole("group", { name: "消息操作" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "点赞，128" }).getAttribute("aria-pressed")).toBe(
      "false",
    );
    // 分享无计数，可访问名称只有标签
    expect(screen.getByRole("button", { name: "分享" })).toBeTruthy();
  });

  it("计数逐位渲染为独立滚动列", () => {
    render(<ReactionBar reactions={REACTIONS} />);

    const likeButton = screen.getByRole("button", { name: "点赞，128" });
    const columns = likeButton.querySelectorAll(".overflow-hidden");
    // 128 → 三个独立数字列，每列内含 0–9 数字条
    expect(columns.length).toBe(3);
    expect(columns[0]?.querySelectorAll("span span").length).toBeGreaterThanOrEqual(10);
  });

  it("点击激活：心形填充红色并 pop、计数滚动进位", async () => {
    const user = userEvent.setup();
    const onReact = vi.fn<(id: string, active: boolean) => void>();

    render(<ReactionBar reactions={REACTIONS} onReact={onReact} />);
    await user.click(screen.getByRole("button", { name: "点赞，128" }));

    expect(onReact).toHaveBeenCalledWith("like", true);
    const likeButton = screen.getByRole("button", { name: "点赞，129" });
    expect(likeButton.getAttribute("aria-pressed")).toBe("true");
    const iconWrap = likeButton.querySelector("span");
    expect(iconWrap?.className).toContain("mui-reaction-pop");
    expect(iconWrap?.className).toContain("fill-rose-500");
    // 进位后仍是三列，高位保持 1、低位滚动
    expect(likeButton.querySelectorAll(".overflow-hidden").length).toBe(3);

    await user.click(screen.getByRole("button", { name: "点赞，129" }));
    expect(onReact).toHaveBeenLastCalledWith("like", false);
    expect(screen.getByRole("button", { name: "点赞，128" })).toBeTruthy();
  });

  it("转发激活变绿，评论计数同步", async () => {
    const user = userEvent.setup();
    render(<ReactionBar reactions={REACTIONS} />);

    await user.click(screen.getByRole("button", { name: "转发，9" }));
    const repostButton = screen.getByRole("button", { name: "转发，10" });
    expect(repostButton.querySelector("span")?.className).toContain("text-emerald-600");

    await user.click(screen.getByRole("button", { name: "评论，24" }));
    expect(screen.getByRole("button", { name: "评论，25" })).toBeTruthy();
  });

  it("受控模式只回调，激活与计数都以外部传入为准", async () => {
    const user = userEvent.setup();
    const onReact = vi.fn<(id: string, active: boolean) => void>();
    const { rerender } = render(
      <ReactionBar reactions={REACTIONS} activeIds={[]} onReact={onReact} />,
    );

    await user.click(screen.getByRole("button", { name: "点赞，128" }));
    expect(onReact).toHaveBeenCalledWith("like", true);
    const like = screen.getByRole("button", { name: "点赞，128" });
    expect(like.getAttribute("aria-pressed")).toBe("false");

    const updated = REACTIONS.map((item) => (item.id === "like" ? { ...item, count: 129 } : item));
    rerender(<ReactionBar reactions={updated} activeIds={["like"]} onReact={onReact} />);
    expect(screen.getByRole("button", { name: "点赞，129" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });

  it("defaultActiveIds 初始激活，取消后计数回退；labels 覆盖文案", async () => {
    const user = userEvent.setup();
    render(
      <ReactionBar
        reactions={[{ id: "like", label: "Like", count: 5 }]}
        defaultActiveIds={["like"]}
        labels={{ group: "Reactions", itemWithCount: (label, count) => `${label} (${count})` }}
      />,
    );

    expect(screen.getByRole("group", { name: "Reactions" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Like (5)" }));
    expect(screen.getByRole("button", { name: "Like (4)" }).getAttribute("aria-pressed")).toBe(
      "false",
    );
  });
});
