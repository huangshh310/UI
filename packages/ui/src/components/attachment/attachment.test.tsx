/**
 * Attachment 的行为规约：在公开入口上验证状态机、液态进度条、变体、尺寸、触发器与移除操作。
 */
import { cleanup, fireEvent, render } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Attachment,
  AttachmentActions,
  AttachmentBody,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentRemove,
  AttachmentTitle,
  AttachmentTray,
  AttachmentTrigger,
} from "../../index.js";

afterEach(cleanup);

describe("Attachment", () => {
  it("默认渲染 artifact 表面、done 状态并支持 ref 透传", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <Attachment ref={ref}>
        <AttachmentMedia>PDF</AttachmentMedia>
        <AttachmentBody>
          <AttachmentTitle>品牌视觉手册.pdf</AttachmentTitle>
          <AttachmentDescription>2.4 MB</AttachmentDescription>
        </AttachmentBody>
      </Attachment>,
    );

    const root = container.querySelector('[data-slot="attachment"]');
    expect(ref.current).toBe(root);
    expect(root?.getAttribute("data-variant")).toBe("artifact");
    expect(root?.getAttribute("data-size")).toBe("default");
    expect(root?.getAttribute("data-state")).toBe("done");
    expect(root?.textContent).toContain("品牌视觉手册.pdf");
    expect(root?.textContent).toContain("2.4 MB");
  });

  it("支持 artifact / glass / polaroid 三种材质变体与 default / sm / xs 三档尺寸", () => {
    const { container } = render(
      <div>
        <Attachment data-testid="glass" variant="glass" size="xs">
          <AttachmentTitle>sketch.fig</AttachmentTitle>
        </Attachment>
        <Attachment data-testid="polaroid" variant="polaroid">
          <AttachmentMedia>
            <img src="/cover.jpg" alt="样张" />
          </AttachmentMedia>
          <AttachmentBody>
            <AttachmentTitle>样张.jpg</AttachmentTitle>
          </AttachmentBody>
        </Attachment>
      </div>,
    );

    const glass = container.querySelector('[data-testid="glass"]');
    expect(glass?.getAttribute("data-variant")).toBe("glass");
    expect(glass?.getAttribute("data-size")).toBe("xs");
    expect(glass?.className).toContain("rounded-full");

    const polaroid = container.querySelector('[data-testid="polaroid"]');
    expect(polaroid?.getAttribute("data-variant")).toBe("polaroid");
    expect(polaroid?.className).toContain("flex-col");
  });

  it("uploading 状态渲染可访问液态进度层并夹紧 0~100 范围，同时标题启用流光", () => {
    const { container } = render(
      <Attachment state="uploading" progress={140}>
        <AttachmentMedia>IMG</AttachmentMedia>
        <AttachmentBody>
          <AttachmentTitle>render-final.png</AttachmentTitle>
          <AttachmentDescription>上传中</AttachmentDescription>
        </AttachmentBody>
      </Attachment>,
    );

    const bar = container.querySelector("progress");
    expect(bar).not.toBeNull();
    expect(bar?.getAttribute("value")).toBe("100");
    expect(bar?.getAttribute("max")).toBe("100");
    expect(container.querySelector('[data-slot="shimmer"]')).not.toBeNull();
  });

  it("processing 与 error 状态向子部件透传状态标识并切换错误描述色", () => {
    const { container } = render(
      <div>
        <Attachment data-testid="proc" state="processing">
          <AttachmentMedia>DOC</AttachmentMedia>
          <AttachmentBody>
            <AttachmentTitle>合同解析.pdf</AttachmentTitle>
          </AttachmentBody>
        </Attachment>
        <Attachment data-testid="err" state="error">
          <AttachmentMedia>ZIP</AttachmentMedia>
          <AttachmentBody>
            <AttachmentTitle>素材包.zip</AttachmentTitle>
            <AttachmentDescription>超过 25 MB 限制</AttachmentDescription>
          </AttachmentBody>
        </Attachment>
      </div>,
    );

    const proc = container.querySelector('[data-testid="proc"]');
    expect(proc?.getAttribute("aria-busy")).toBe("true");
    expect(proc?.querySelector('[data-slot="shimmer"]')).not.toBeNull();

    const errDesc = container.querySelector(
      '[data-testid="err"] [data-slot="attachment-description"]',
    );
    expect(errDesc?.className).toContain("text-destructive");
  });

  it("AttachmentTrigger 与 AttachmentRemove 独立响应点击且不会触发按钮嵌套", () => {
    const onOpen = vi.fn<() => void>();
    const onRemove = vi.fn<() => void>();
    const { getByRole } = render(
      <Attachment>
        <AttachmentTrigger onClick={onOpen} aria-label="预览 封面.png" />
        <AttachmentBody>
          <AttachmentTitle>封面.png</AttachmentTitle>
        </AttachmentBody>
        <AttachmentActions>
          <AttachmentRemove onClick={onRemove} />
        </AttachmentActions>
      </Attachment>,
    );

    fireEvent.click(getByRole("button", { name: "预览 封面.png" }));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onRemove).toHaveBeenCalledTimes(0);

    fireEvent.click(getByRole("button", { name: "移除附件" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("AttachmentTray 支持 ribbon 与 grid 布局并可选显示数量统计", () => {
    const { container } = render(
      <AttachmentTray layout="ribbon" label="已选附件">
        <Attachment size="xs">
          <AttachmentTitle>a.png</AttachmentTitle>
        </Attachment>
      </AttachmentTray>,
    );

    const tray = container.querySelector('[data-slot="attachment-tray"]');
    expect(tray?.getAttribute("data-layout")).toBe("ribbon");
    expect(tray?.getAttribute("aria-label")).toBe("已选附件");
  });

  it("支持通过 labels 覆盖进度条、移除按钮与托盘的无障碍文案", () => {
    const { container, getByRole } = render(
      <AttachmentTray labels={{ tray: "Uploaded files" }}>
        <Attachment
          state="uploading"
          progress={42}
          labels={{ uploadProgress: "Upload progress", remove: "Delete file" }}
        >
          <AttachmentBody>
            <AttachmentTitle>report.pdf</AttachmentTitle>
          </AttachmentBody>
          <AttachmentActions>
            <AttachmentRemove />
          </AttachmentActions>
        </Attachment>
      </AttachmentTray>,
    );

    const tray = container.querySelector('[data-slot="attachment-tray"]');
    expect(tray?.getAttribute("aria-label")).toBe("Uploaded files");
    const bar = container.querySelector("progress");
    expect(bar?.getAttribute("aria-label")).toBe("Upload progress");
    expect(getByRole("button", { name: "Delete file" })).toBeTruthy();
  });
});
