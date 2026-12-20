/**
 * AnimatedFileUpload 单元测试：验证文件选择、受控/非受控模式、表单属性（disabled/readOnly/required/error）、
 * 校验、uploadAdapter 进度与重试、labels 与 formatSize 覆盖。
 */
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AnimatedFileUpload, type UploadAdapter, type UploadFileItem } from "../../index.js";

afterEach(cleanup);

function makeItem(name: string, content = "hello", type = "text/plain"): UploadFileItem {
  const file = new File([content], name, { type });
  return {
    id: `item-${name}`,
    file,
    name: file.name,
    size: file.size,
    type: file.type,
    status: "ready",
    progress: 100,
  };
}

describe("AnimatedFileUpload", () => {
  it("选择文件后展示列表，并支持移除与清空", async () => {
    const user = userEvent.setup();
    const onFilesChange = vi.fn<(files: UploadFileItem[]) => void>();

    render(<AnimatedFileUpload onFilesChange={onFilesChange} />);

    const input = screen.getByLabelText("选择要上传的文件");
    const file = new File(["hello"], "spec.md", { type: "text/markdown" });
    await user.upload(input, file);

    expect(await screen.findByText("spec.md")).toBeTruthy();
    expect(onFilesChange).toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "移除 spec.md" }));
    await waitFor(() => {
      expect(screen.queryByText("spec.md")).toBeNull();
    });
  });

  it("拦截超出大小或数量限制的文件并给出错误提示与 aria-invalid", async () => {
    const user = userEvent.setup();

    render(<AnimatedFileUpload maxSize={10} maxFiles={1} />);
    const input = screen.getByLabelText("选择要上传的文件");
    const largeFile = new File(["0123456789abcdef"], "huge.txt", { type: "text/plain" });

    await user.upload(input, largeFile);

    expect(screen.getByRole("alert").textContent).toContain("huge.txt");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(screen.queryByRole("button", { name: "移除 huge.txt" })).toBeNull();
  });

  it("通过 uploadAdapter 汇报上传进度、失败态并支持重试成功", async () => {
    const user = userEvent.setup();
    let attempt = 0;
    const adapter = vi.fn<UploadAdapter>(async (_file, { onProgress }) => {
      attempt += 1;
      onProgress(60);
      if (attempt === 1) throw new Error("网络断开");
      onProgress(100);
    });

    render(<AnimatedFileUpload uploadAdapter={adapter} />);
    const input = screen.getByLabelText("选择要上传的文件");
    await user.upload(input, new File(["ok"], "report.pdf", { type: "application/pdf" }));

    expect(await screen.findByText("网络断开")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "重试 report.pdf" }));
    expect(await screen.findByText("已上传")).toBeTruthy();
    expect(adapter).toHaveBeenCalledTimes(2);
  });

  it("支持受控 files、defaultFiles 与 onFilesChange 回调", async () => {
    const user = userEvent.setup();
    const initial = [makeItem("contract.pdf", "pdf-bytes", "application/pdf")];
    const onFilesChange = vi.fn<(files: UploadFileItem[]) => void>();

    const { rerender } = render(
      <AnimatedFileUpload files={initial} onFilesChange={onFilesChange} />,
    );
    expect(screen.getByText("contract.pdf")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "移除 contract.pdf" }));
    expect(onFilesChange).toHaveBeenCalledWith([]);
    expect(screen.getByText("contract.pdf")).toBeTruthy();

    rerender(<AnimatedFileUpload files={[]} onFilesChange={onFilesChange} />);
    await waitFor(() => {
      expect(screen.queryByText("contract.pdf")).toBeNull();
    });
  });

  it("支持 disabled、readOnly、required、外部 error、labels 与 formatSize 覆盖", () => {
    const item = makeItem("brief.md", "0123456789");
    render(
      <AnimatedFileUpload
        defaultFiles={[item]}
        readOnly
        required
        error="请补充附件"
        formatSize={(bytes) => `${bytes} bytes`}
        labels={{
          defaultLabel: "Drop files here",
          statusReady: "Ready",
          selectedSummary: (count, total) => `${count} file(s) · ${total}`,
        }}
      />,
    );

    const dropzone = screen.getByRole("button", { name: /Drop files here/ });
    const input = screen.getByLabelText("选择要上传的文件");
    expect(dropzone.hasAttribute("disabled")).toBe(true);
    expect(input.getAttribute("aria-readonly")).toBe("true");
    expect(input.getAttribute("aria-required")).toBe("true");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("alert").textContent).toBe("请补充附件");
    expect(screen.getByText("Ready")).toBeTruthy();
    expect(screen.getByText("1 file(s) · 10 bytes")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /移除/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();
  });
});
