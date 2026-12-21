/** Dropzone 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Dropzone, type DropzoneItem, type DropzoneUploader } from "../../index.js";

afterEach(cleanup);

function makeFile(name: string, sizeBytes: number, type = "application/octet-stream"): File {
  const file = new File(["x"], name, { type });
  Object.defineProperty(file, "size", { value: sizeBytes });
  return file;
}

describe("Dropzone", () => {
  it("空态展示拖拽区、默认限制提示与底栏空态文案，支持 clean / classic 表面", () => {
    const { rerender } = render(<Dropzone accept={[".pdf", ".png"]} maxSize={10 * 1024 * 1024} />);

    const root = screen.getByRole("article", { name: "文件上传" });
    expect(root.getAttribute("data-surface")).toBe("clean");
    expect(within(root).getByText(/PDF、PNG/)).toBeTruthy();
    expect(within(root).getByText(/10 MB/)).toBeTruthy();
    expect(within(root).getByText("暂无文件")).toBeTruthy();

    rerender(<Dropzone surface="classic" />);
    expect(root.getAttribute("data-surface")).toBe("classic");
  });

  it("对超出体积与不支持类型的文件标记为 rejected，未传 onUpload 时合法文件进入 ready 态", () => {
    const onItemsChange = vi.fn<(items: DropzoneItem[]) => void>();
    render(
      <Dropzone
        accept={[".pdf", ".png"]}
        maxSize={5 * 1024 * 1024}
        onItemsChange={onItemsChange}
      />,
    );

    const input = screen.getByLabelText("选择要上传的文件") as HTMLInputElement;
    const valid = makeFile("Report.pdf", 2 * 1024 * 1024, "application/pdf");
    const tooLarge = makeFile("Video.pdf", 8 * 1024 * 1024, "application/pdf");
    const wrongType = makeFile("Notes.txt", 1024, "text/plain");

    fireEvent.change(input, { target: { files: [valid, tooLarge, wrongType] } });

    expect(screen.getByText("Report.pdf")).toBeTruthy();
    expect(screen.getByText("Video.pdf")).toBeTruthy();
    expect(screen.getByText("Notes.txt")).toBeTruthy();
    expect(screen.getByText(/超出上限 5 MB/)).toBeTruthy();
    expect(screen.getByText(/仅支持/)).toBeTruthy();
    expect(onItemsChange).toHaveBeenCalled();
  });

  it("通过 onUpload 执行真实异步上传、进度上报、失败重试、单条移除与一键清空", async () => {
    let attempt = 0;
    const onUpload = vi.fn<DropzoneUploader>(async (_file, { onProgress }) => {
      attempt += 1;
      onProgress(0.5);
      if (attempt === 1) throw new Error("网络连接中断");
      onProgress(1);
    });

    render(<Dropzone onUpload={onUpload} />);
    const input = screen.getByLabelText("选择要上传的文件") as HTMLInputElement;
    fireEvent.change(input, { target: { files: [makeFile("Budget.xlsx", 1_300_000)] } });

    await waitFor(() => expect(screen.getByText("网络连接中断")).toBeTruthy());
    const retryBtn = screen.getByRole("button", { name: "重试 Budget.xlsx" });
    await userEvent.click(retryBtn);

    await waitFor(() => expect(screen.getByText("已上传 1 个文件")).toBeTruthy());
    expect(onUpload).toHaveBeenCalledTimes(2);

    await userEvent.click(screen.getByRole("button", { name: "移除 Budget.xlsx" }));
    expect(screen.getByText("暂无文件")).toBeTruthy();
  });

  it("支持受控 items 渲染完整多态列表（done / uploading / error / rejected）与清空回调", async () => {
    const onClear = vi.fn<() => void>();
    const onRetry = vi.fn<(item: DropzoneItem) => void>();
    const controlled: DropzoneItem[] = [
      { id: "1", name: "Q3-Report.pdf", size: 4_200_000, status: "done", progress: 1 },
      {
        id: "2",
        name: "Budget.xlsx",
        size: 1_300_000,
        status: "error",
        progress: 0.56,
        error: "连接已断开",
      },
      {
        id: "3",
        name: "Demo.mp4",
        size: 32_000_000,
        status: "rejected",
        progress: 0,
        error: "文件过大，上限 25 MB",
      },
    ];

    render(<Dropzone items={controlled} onClear={onClear} onRetry={onRetry} />);
    expect(screen.getByText("已上传 1 / 3")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "重试 Budget.xlsx" }));
    expect(onRetry).toHaveBeenCalledWith(controlled[1]);

    await userEvent.click(screen.getByRole("button", { name: "清空" }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it("支持 disabled、readOnly、required 与外部 error 提示", () => {
    const { rerender } = render(<Dropzone disabled required error="请至少上传一个文件" />);
    const trigger = screen.getByRole("button", { name: /拖拽文件到此处/ });
    expect((trigger as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByRole("alert").textContent).toContain("请至少上传一个文件");

    const items: DropzoneItem[] = [
      { id: "1", name: "Spec.pdf", size: 1_000_000, status: "done", progress: 1 },
    ];
    rerender(<Dropzone items={items} readOnly />);
    expect(screen.queryByRole("button", { name: "移除 Spec.pdf" })).toBeNull();
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();
  });
});
