import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { RunTransit } from "../../index.js";

afterEach(cleanup);

it("正确渲染起止端点、进度条 ARIA 属性并在完成态显示耗时", async () => {
  const { rerender } = render(
    <RunTransit
      title="客户数据迁移"
      agent={{ id: "migrator", name: "迁移代理" }}
      from={{ code: "Postgres", label: "prod-eu-1" }}
      to={{ code: "Supabase", label: "eu-central-1" }}
      progress={0.42}
      eta={606_000}
      status="running"
    />,
  );
  const bar = screen.getByRole("progressbar");
  expect(bar.getAttribute("aria-valuenow")).toBe("42");
  expect(screen.getByText("10M 06S")).toBeTruthy();

  rerender(
    <RunTransit
      title="客户数据迁移"
      agent={{ id: "migrator", name: "迁移代理" }}
      from={{ code: "Postgres", label: "prod-eu-1" }}
      to={{ code: "Supabase", label: "eu-central-1" }}
      progress={1}
      took={846_000}
      status="done"
    />,
  );
  expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("100");
  expect(await screen.findByText("14M 06S")).toBeTruthy();
});

it("仅在传入 onAction 时渲染动作按钮并正确触发回调", async () => {
  const user = userEvent.setup();
  const onAction = vi.fn<() => void>();
  render(
    <RunTransit
      agent={{ id: "sync", name: "同步代理" }}
      from={{ code: "S3" }}
      to={{ code: "R2" }}
      progress={1.5}
      status="paused"
      actionLabel="打开详情"
      onAction={onAction}
    />,
  );
  expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("100");
  await user.click(screen.getByRole("button", { name: "打开详情" }));
  expect(onAction).toHaveBeenCalledTimes(1);
});
