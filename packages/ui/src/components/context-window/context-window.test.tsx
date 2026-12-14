import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContextWindow, type ContextPart } from "../../index.js";

const parts: ContextPart[] = [
  { id: "sys", label: "System", tokens: 100, locked: true },
  { id: "files", label: "Files", tokens: 800, items: [{ id: "f", label: "tax.ts", tokens: 300 }] },
  { id: "chat", label: "Chat", tokens: 500, compact: true },
];
afterEach(cleanup);
describe("ContextWindow", () => {
  it("明细优先计数，折叠时跳过移除操作，移除后更新警告和焦点", async () => {
    const user = userEvent.setup();
    render(<ContextWindow parts={parts} limit={1000} />);
    expect(screen.getByRole("status").textContent).toBe("100 left");
    expect(screen.queryByRole("button", { name: /Remove/ })).toBeNull();
    const files = screen.getByRole("button", { name: /Files/ });
    await user.click(files);
    await user.click(screen.getByRole("button", { name: "Remove tax.ts" }));
    await user.unhover(files);
    expect(screen.getByText(/600 of 1K tokens used/)).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("400 free");
    expect(document.activeElement).toBe(files);
  });
  it("受控移除只发出请求，锁定的分组不可移除", async () => {
    const user = userEvent.setup(),
      onRemoveItem = vi.fn<(id: string, item: string) => void>();
    const { rerender } = render(
      <ContextWindow parts={parts} limit={900} expanded={["files"]} onRemoveItem={onRemoveItem} />,
    );
    const remove = screen.getByRole("button", { name: "Remove tax.ts" });
    await user.click(remove);
    expect(onRemoveItem).toHaveBeenCalledWith("files", "f");
    expect(remove.isConnected).toBe(true);
    rerender(
      <ContextWindow parts={[{ ...parts[1]!, locked: true }]} limit={200} expanded={["files"]} />,
    );
    expect(screen.queryByRole("button", { name: /Remove/ })).toBeNull();
    expect(screen.getByText(/300 of 200 tokens used/)).toBeTruthy();
  });
  it("压缩被拒绝后允许重试，按调用方返回的用量播报节省量", async () => {
    const user = userEvent.setup();
    let resolve!: () => void;
    const promise = new Promise<void>((done) => {
      resolve = done;
    });
    const onCompact = vi
      .fn<(id: string) => Promise<void>>()
      .mockRejectedValueOnce(new Error("failed"))
      .mockReturnValue(promise);
    const { rerender } = render(<ContextWindow parts={parts} limit={1000} onCompact={onCompact} />);
    const button = screen.getByRole("button", { name: "Compact Chat" });
    await user.click(button);
    expect(screen.getByRole("status").textContent).toMatch(/failed/i);
    await user.click(button);
    await user.click(button);
    expect(onCompact).toHaveBeenCalledTimes(2);
    rerender(
      <ContextWindow parts={[{ ...parts[2]!, tokens: 150 }]} limit={1000} onCompact={onCompact} />,
    );
    resolve();
    await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Saved 350 tokens"));
  });
});
