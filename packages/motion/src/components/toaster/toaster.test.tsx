/** Toaster 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { Toaster, toast } from "../../index.js";

afterEach(() => {
  cleanup();
  toast.clear();
});

describe("Toaster", () => {
  it("支持命令式推送默认、成功、错误通知并通过 id 或关闭按钮移除", async () => {
    const user = userEvent.setup();
    render(<Toaster duration={Number.POSITIVE_INFINITY} />);

    let firstId: string | number = "";
    act(() => {
      firstId = toast("草稿已保存", { description: "版本 v3" });
      toast.success("报告已上传");
      toast.error("同步超时");
    });

    const region = screen.getByRole("region", { name: "通知消息" });
    expect(within(region).getByText("草稿已保存")).toBeTruthy();
    expect(within(region).getByText("报告已上传")).toBeTruthy();
    expect(within(region).getByText("同步超时")).toBeTruthy();

    act(() => {
      toast.dismiss(firstId);
    });
    await waitFor(() => {
      expect(within(region).queryByText("草稿已保存")).toBeNull();
    });

    await user.hover(region);
    const closeButtons = within(region).getAllByRole("button", { name: "关闭通知" });
    const firstClose = closeButtons[0];
    expect(firstClose).toBeTruthy();
    if (!firstClose) return;
    await user.click(firstClose);
    await waitFor(() => {
      expect(within(region).queryByText("同步超时")).toBeNull();
    });
  });

  it("按 visibleToasts=3 限制同时可见条数，关闭前项后排队条目自动顺位递补", async () => {
    render(<Toaster visibleToasts={3} duration={Number.POSITIVE_INFINITY} />);

    let newestId: string | number = "";
    act(() => {
      toast("通知一");
      toast("通知二");
      toast("通知三");
      newestId = toast("通知四");
    });

    const region = screen.getByRole("region", { name: "通知消息" });
    expect(within(region).getByText("通知四")).toBeTruthy();
    expect(within(region).getByText("通知三")).toBeTruthy();
    expect(within(region).getByText("通知二")).toBeTruthy();
    expect(within(region).queryByText("通知一")).toBeNull();

    act(() => {
      toast.dismiss(newestId);
    });
    await waitFor(() => {
      expect(within(region).queryByText("通知四")).toBeNull();
      expect(within(region).getByText("通知一")).toBeTruthy();
    });
  });

  it("悬停时将栈展开为 data-expanded=true，移出后恢复折叠", () => {
    render(
      <Toaster
        duration={Number.POSITIVE_INFINITY}
        defaultToasts={[{ title: "顶部通知" }, { title: "次级通知" }, { title: "底层通知" }]}
      />,
    );

    const region = screen.getByRole("region", { name: "通知消息" });
    expect(region.getAttribute("data-expanded")).toBe("false");

    fireEvent.mouseEnter(region);
    expect(region.getAttribute("data-expanded")).toBe("true");

    fireEvent.mouseLeave(region);
    expect(region.getAttribute("data-expanded")).toBe("false");
  });

  it("动作按钮默认点击后关闭通知，调用 event.preventDefault 可阻止自动关闭", async () => {
    const user = userEvent.setup();
    const events: string[] = [];
    render(<Toaster duration={Number.POSITIVE_INFINITY} expand />);

    act(() => {
      toast("保留通知", {
        action: {
          label: "保持打开",
          onClick: (event) => {
            event.preventDefault();
            events.push("keep");
          },
        },
      });
      toast("已移入回收站", {
        action: {
          label: "撤销",
          onClick: () => {
            events.push("undo");
          },
        },
      });
    });

    const region = screen.getByRole("region", { name: "通知消息" });
    await user.click(within(region).getByRole("button", { name: "撤销" }));
    expect(events).toEqual(["undo"]);
    await waitFor(() => {
      expect(within(region).queryByText("已移入回收站")).toBeNull();
    });

    await user.click(within(region).getByRole("button", { name: "保持打开" }));
    expect(events).toEqual(["undo", "keep"]);
    expect(within(region).getByText("保留通知")).toBeTruthy();
  });

  it("toast.promise 支持加载态原位变形为成功态与失败态", async () => {
    render(<Toaster duration={Number.POSITIVE_INFINITY} expand />);

    let resolveUpload!: (count: number) => void;
    let rejectSync!: (reason: Error) => void;
    const uploadPromise = new Promise<number>((resolve) => {
      resolveUpload = resolve;
    });
    const syncPromise = new Promise<void>((_, reject) => {
      rejectSync = reject;
    });

    act(() => {
      toast.promise(uploadPromise, {
        loading: "正在上传报告…",
        success: (count) => ({ title: "报告已上传", description: `已共享给 ${count} 位成员` }),
        error: "上传失败",
      });
      toast.promise(syncPromise, {
        loading: "正在同步云端文档库…",
        success: "同步完成",
        error: { title: "同步失败", description: "对象存储网关连接超时" },
      });
    });

    const region = screen.getByRole("region", { name: "通知消息" });
    const loadingItems = region.querySelectorAll('[data-type="loading"]');
    expect(loadingItems.length).toBe(2);

    await act(async () => {
      resolveUpload(4);
      rejectSync(new Error("timeout"));
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(within(region).getByText("报告已上传")).toBeTruthy();
      expect(within(region).getByText("已共享给 4 位成员")).toBeTruthy();
      expect(within(region).getByText("同步失败")).toBeTruthy();
      expect(within(region).getByText("对象存储网关连接超时")).toBeTruthy();
    });
    expect(region.querySelectorAll('[data-type="success"]').length).toBe(1);
    expect(region.querySelectorAll('[data-type="error"]').length).toBe(1);
  });

  it("按 F8 聚焦最新通知并展开栈，连续按 Escape 依次关闭并在末项关闭后归还焦点", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <button type="button">触发按钮</button>
        <Toaster
          duration={Number.POSITIVE_INFINITY}
          defaultToasts={[{ title: "最新通知" }, { title: "次新通知" }]}
        />
      </div>,
    );

    const trigger = screen.getByRole("button", { name: "触发按钮" });
    trigger.focus();
    expect(document.activeElement).toBe(trigger);

    await user.keyboard("{F8}");
    const region = screen.getByRole("region", { name: "通知消息" });
    expect(region.getAttribute("data-expanded")).toBe("true");
    expect(region.contains(document.activeElement)).toBe(true);
    expect(document.activeElement?.textContent).toContain("最新通知");

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(within(region).queryByText("最新通知")).toBeNull();
    });
    expect(document.activeElement?.textContent).toContain("次新通知");

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(within(region).queryByText("次新通知")).toBeNull();
    });
    expect(document.activeElement).toBe(trigger);
  });

  it("支持多 id 独立通知栈隔离及按既有 id 原位更新", async () => {
    render(
      <div>
        <Toaster id="builds" inline duration={Number.POSITIVE_INFINITY} />
        <Toaster id="billing" inline duration={Number.POSITIVE_INFINITY} />
      </div>,
    );

    act(() => {
      toast.info("构建排队中", { id: "job-1", toaster: "builds" });
      toast.success("本月账单已生成", { toaster: "billing" });
    });

    const buildsRegion = screen.getByRole("region", { name: "通知消息（builds）" });
    const billingRegion = screen.getByRole("region", { name: "通知消息（billing）" });
    expect(within(buildsRegion).getByText("构建排队中")).toBeTruthy();
    expect(within(buildsRegion).queryByText("本月账单已生成")).toBeNull();
    expect(within(billingRegion).getByText("本月账单已生成")).toBeTruthy();

    act(() => {
      toast.success("构建已通过", { id: "job-1", toaster: "builds" });
    });
    expect(within(buildsRegion).getByText("构建已通过")).toBeTruthy();
    expect(buildsRegion.querySelector('[data-updated="true"]')).toBeTruthy();

    act(() => {
      toast.clear("builds");
    });
    await waitFor(() => {
      expect(within(buildsRegion).queryByText("构建已通过")).toBeNull();
    });
    expect(within(billingRegion).getByText("本月账单已生成")).toBeTruthy();
  });
});
