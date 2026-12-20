import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToastProvider, useToast, type ToastInput } from "../../index.js";

afterEach(cleanup);

const Trigger = ({ input, name = "发送通知" }: { input: ToastInput; name?: string }) => {
  const { toast } = useToast();
  return (
    <button type="button" onClick={() => toast(input)}>
      {name}
    </button>
  );
};

describe("Toast", () => {
  it("推送通知、渲染动作按钮并回调 onAction", async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn<() => void>();
    render(
      <ToastProvider>
        <Trigger
          input={{
            title: "已归档 3 项记录",
            description: "随时可在回收站恢复。",
            tone: "success",
            actionLabel: "撤销",
            onAction: onUndo,
          }}
        />
      </ToastProvider>,
    );

    await user.click(screen.getByRole("button", { name: "发送通知" }));
    expect(await screen.findByText("已归档 3 项记录")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "撤销" }));
    expect(onUndo).toHaveBeenCalledTimes(1);
  });

  it("只有 actionLabel 而无 onAction 时不渲染动作按钮", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <Trigger input={{ title: "同步失败", actionLabel: "重试" }} />
      </ToastProvider>,
    );

    await user.click(screen.getByRole("button", { name: "发送通知" }));
    expect(await screen.findByText("同步失败")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "重试" })).toBeNull();
  });

  it("关闭按钮默认名称可经 labels 覆盖，点击后移除通知", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider labels={{ close: "Dismiss" }} className="custom-viewport">
        <Trigger input={{ title: "配额接近阈值", tone: "warning", timeout: 0 }} />
      </ToastProvider>,
    );

    await user.click(screen.getByRole("button", { name: "发送通知" }));
    const title = await screen.findByText("配额接近阈值");
    const card = title.closest('[data-slot="toast"]');
    expect(card?.getAttribute("data-tone")).toBe("warning");
    expect(card?.closest('[data-slot="toast-viewport"]')?.className).toContain("custom-viewport");
    expect(screen.queryByRole("button", { name: "关闭通知" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    await waitFor(() => expect(screen.queryByText("配额接近阈值")).toBeNull());
  });

  it("dismissible 为 false 时不渲染关闭按钮", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <Trigger input={{ title: "正在上传", dismissible: false }} />
      </ToastProvider>,
    );

    await user.click(screen.getByRole("button", { name: "发送通知" }));
    expect(await screen.findByText("正在上传")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "关闭通知" })).toBeNull();
  });
});
