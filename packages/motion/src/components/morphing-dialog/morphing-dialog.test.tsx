import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MorphingDialog } from "../../index.js";

afterEach(cleanup);

const ControlledDialog = ({ onOpenChange }: { onOpenChange: (open: boolean) => void }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        外部打开
      </button>
      <MorphingDialog
        title="发布说明"
        open={open}
        onOpenChange={(next) => {
          onOpenChange(next);
          setOpen(next);
        }}
        labels={{ close: "收起详情" }}
      >
        <p>正文</p>
      </MorphingDialog>
    </>
  );
};

describe("MorphingDialog", () => {
  it("受控模式由外部 open 驱动，关闭按钮名称可经 labels 覆盖并回调 onOpenChange", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(<ControlledDialog onOpenChange={onOpenChange} />);

    expect(screen.queryByRole("dialog")).toBeNull();
    await user.click(screen.getByRole("button", { name: "外部打开" }));
    expect(screen.getByRole("dialog", { name: "发布说明" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "收起详情" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("受控 open 为 true 时点击关闭不会在父组件未更新时自行关闭", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <MorphingDialog title="固定展开" open onOpenChange={onOpenChange}>
        <p>正文</p>
      </MorphingDialog>,
    );
    await user.click(screen.getByRole("button", { name: "关闭弹窗" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("dialog", { name: "固定展开" })).toBeTruthy();
  });

  it("点击触发卡片后平滑展开为具名对话框并支持 Escape 关闭", async () => {
    const user = userEvent.setup();
    render(
      <MorphingDialog
        title="边缘节点监控"
        subtitle="东京 · ap-northeast-1"
        tag="运行中"
        tagTone="success"
        meta="P95 14ms"
        size="lg"
        footer={<button type="button">关闭预览</button>}
      >
        <p>过去 24 小时平均延迟 14ms。</p>
      </MorphingDialog>,
    );

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByText("P95 14ms")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /边缘节点监控/ }));

    const dialog = screen.getByRole("dialog", { name: "边缘节点监控" });
    expect(dialog).toBeTruthy();
    expect(dialog.getAttribute("data-size")).toBe("lg");
    expect(screen.getByText("过去 24 小时平均延迟 14ms。")).toBeTruthy();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
