/** FileManagerBlock 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FileManagerBlock, type FileManagerBlockItem } from "../../index.js";

afterEach(cleanup);

const FILES: FileManagerBlockItem[] = [
  { id: "1", name: "tokens.css", folder: "主题", size: 2048, updatedAt: "刚刚" },
  { id: "2", name: "roadmap.md", folder: "文档", size: 1536 },
];

const StatefulBlock = ({ onDelete }: { onDelete: (ids: string[]) => void }) => {
  const [files, setFiles] = useState(FILES);
  return (
    <FileManagerBlock
      title="资产"
      data={files}
      onDeleteFiles={(ids) => {
        onDelete(ids);
        setFiles((prev) => prev.filter((f) => !ids.includes(f.id)));
      }}
    />
  );
};

describe("FileManagerBlock", () => {
  it("渲染使用者数据，删除只回调 id，由使用者更新 data", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn<(ids: string[]) => void>();
    render(<StatefulBlock onDelete={onDelete} />);

    expect(screen.getByText("2 KB")).toBeTruthy();
    expect(screen.getByText("刚刚")).toBeTruthy();
    await user.click(screen.getByRole("checkbox", { name: "选择 tokens.css" }));
    expect(screen.getByText("已选 1 项")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "删除" }));
    expect(onDelete).toHaveBeenCalledWith(["1"]);
    expect(screen.queryByText("tokens.css")).toBeNull();
  });

  it("未提供 onDeleteFiles 与 onUploadFilesChange 时不渲染删除与上传入口", async () => {
    const user = userEvent.setup();
    render(<FileManagerBlock data={FILES} />);
    expect(screen.queryByRole("button", { name: "上传文件" })).toBeNull();
    await user.click(screen.getByRole("checkbox", { name: "选择 tokens.css" }));
    expect(screen.queryByRole("button", { name: "删除" })).toBeNull();
    expect(screen.getByText("tokens.css")).toBeTruthy();
  });

  it("通过 adapter 转换自有接口数据，并按目录筛选", async () => {
    const user = userEvent.setup();
    interface Row {
      key: string;
      file: string;
      dir: string;
    }
    render(
      <FileManagerBlock
        data={[
          { key: "a", file: "a.json", dir: "清单" },
          { key: "b", file: "b.md", dir: "文档" },
        ]}
        adapter={(rows: Row[]) => rows.map((r) => ({ id: r.key, name: r.file, folder: r.dir }))}
      />,
    );
    await user.click(screen.getByRole("button", { name: /文档/ }));
    expect(screen.getByText("b.md")).toBeTruthy();
    expect(screen.queryByText("a.json")).toBeNull();
  });

  it("空、加载与错误态，重试回调与 labels 覆盖", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<FileManagerBlock title="资产" labels={{ empty: "还没有文件" }} />);
    expect(screen.getByText("还没有文件")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "资产" })).toBeTruthy();

    rerender(<FileManagerBlock title="资产" status="loading" data={FILES} />);
    expect(screen.getByRole("article", { name: "资产" }).getAttribute("aria-busy")).toBe("true");
    expect(screen.queryByText("tokens.css")).toBeNull();

    rerender(<FileManagerBlock title="资产" status="error" error="服务不可用" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("受控 selectedIds 与 activeFolder 只回调不自改，上传入口回调展开状态", async () => {
    const user = userEvent.setup();
    const onSelectedIdsChange = vi.fn<(ids: string[]) => void>();
    const onActiveFolderChange = vi.fn<(folder: string | null) => void>();
    const onUploadOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <FileManagerBlock
        data={FILES}
        selectedIds={["2"]}
        onSelectedIdsChange={onSelectedIdsChange}
        activeFolder={null}
        onActiveFolderChange={onActiveFolderChange}
        onUploadFilesChange={() => {}}
        onUploadOpenChange={onUploadOpenChange}
        labels={{ upload: "Upload" }}
      />,
    );

    const roadmap = screen.getByRole("checkbox", { name: "选择 roadmap.md" });
    expect((roadmap as HTMLInputElement).checked).toBe(true);
    await user.click(screen.getByRole("checkbox", { name: "选择 tokens.css" }));
    expect(onSelectedIdsChange).toHaveBeenLastCalledWith(["2", "1"]);
    expect(
      (screen.getByRole("checkbox", { name: "选择 tokens.css" }) as HTMLInputElement).checked,
    ).toBe(false);

    await user.click(screen.getByRole("button", { name: /主题/ }));
    expect(onActiveFolderChange).toHaveBeenCalledWith("主题");
    expect(screen.getByText("roadmap.md")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Upload" }));
    expect(onUploadOpenChange).toHaveBeenCalledWith(true);
  });
});
