/**
 * CommitTrail 的公开入口行为：分支计数、提交详情、合并子提交、复制哈希、分支切换、adapter 与状态视图。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CommitTrail } from "../../index.js";
import type { CommitTrailBranch, CommitTrailCommit } from "../../index.js";

const INVOICE_CHILDREN: CommitTrailCommit[] = [
  {
    hash: "1111111111111111111111111111111111111111",
    message: "Render line items as a `line-items.ts` table",
    author: { name: "Claude" },
    time: "42m",
    date: "Nov 12, 2026",
    files: 2,
    additions: 74,
    deletions: 19,
  },
  {
    hash: "2222222222222222222222222222222222222222",
    message: "Embed fonts in invoice exports",
    author: { name: "Tomás Reyes", coauthor: "Claude" },
    time: "44m",
    date: "Nov 12, 2026",
    files: 3,
    additions: 22,
    deletions: 4,
  },
  {
    hash: "3333333333333333333333333333333333333333",
    message: "Add the PDF route in `routes.ts`",
    author: { name: "Tomás Reyes" },
    time: "47m",
    date: "Nov 12, 2026",
    files: 1,
    additions: 18,
    deletions: 0,
  },
];

const TAX_CHILDREN: CommitTrailCommit[] = [
  {
    hash: "4444444444444444444444444444444444444444",
    message: "Cache tax rates per region",
    author: { name: "Claude" },
    time: "52m",
    date: "Nov 12, 2026",
    files: 2,
    additions: 45,
    deletions: 7,
  },
  {
    hash: "5555555555555555555555555555555555555555",
    message: "Look up VAT by billing address",
    author: { name: "Yuki Sato" },
    time: "57m",
    date: "Nov 12, 2026",
    files: 1,
    additions: 26,
    deletions: 3,
  },
];

const BRANCHES: CommitTrailBranch[] = [
  {
    name: "main",
    commits: [
      {
        hash: "0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b",
        message: "Add idempotency keys to `refunds.ts`",
        author: { name: "Ines Okoro", coauthor: "Claude" },
        time: "11m",
        date: "Nov 12, 2026",
        files: 4,
        additions: 86,
        deletions: 12,
        kind: "feature",
        body: "Retries now reuse the same key so a double submit cannot create two refunds.",
      },
      {
        hash: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
        message: "Retry failed webhooks in `queue.ts`",
        author: { name: "Claude" },
        time: "14m",
        date: "Nov 12, 2026",
        files: 2,
        additions: 31,
        deletions: 8,
        kind: "fix",
      },
      {
        hash: "cccccccccccccccccccccccccccccccccccccccc",
        message: "Bump version in `package.json`",
        author: { name: "Mara Lind" },
        time: "27m",
        date: "Nov 12, 2026",
        files: 1,
        additions: 1,
        deletions: 1,
        kind: "release",
      },
      {
        hash: "dddddddddddddddddddddddddddddddddddddddd",
        message: "Merge `invoice-pdf` into `main`",
        author: { name: "Tomás Reyes" },
        time: "39m",
        date: "Nov 12, 2026",
        files: 0,
        additions: 0,
        deletions: 0,
        children: INVOICE_CHILDREN,
      },
      {
        hash: "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
        message: "Fix rounding in `proration.ts`",
        author: { name: "Kai Brandt" },
        time: "45m",
        date: "Nov 12, 2026",
        files: 1,
        additions: 3,
        deletions: 3,
        kind: "fix",
      },
      {
        hash: "ffffffffffffffffffffffffffffffffffffffff",
        message: "Merge `tax-rates` into `main`",
        author: { name: "Yuki Sato" },
        time: "49m",
        date: "Nov 12, 2026",
        files: 0,
        additions: 0,
        deletions: 0,
        children: TAX_CHILDREN,
      },
    ],
  },
  {
    name: "invoice-pdf",
    commits: INVOICE_CHILDREN,
  },
  {
    name: "tax-returns",
    commits: TAX_CHILDREN,
  },
];

afterEach(cleanup);

describe("CommitTrail", () => {
  it("渲染分支、提交计数与折叠的合并子提交", () => {
    render(<CommitTrail data={BRANCHES} />);

    expect(screen.getByRole("button", { name: "切换分支：main" })).toBeTruthy();
    expect(screen.getByText("11 commits")).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(6);
    expect(screen.getByRole("button", { name: /Add idempotency keys/ })).toBeTruthy();
    expect(screen.getByText("refunds.ts")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Render line items/ })).toBeNull();
  });

  it("展开普通提交显示作者、哈希、文件与增删行，并复制完整哈希", async () => {
    const user = userEvent.setup();
    const onCopyHash = vi.fn<(hash: string) => void>();
    render(<CommitTrail data={BRANCHES} onCopyHash={onCopyHash} />);

    const row = screen.getByRole("button", { name: /Add idempotency keys/ });
    await user.click(row);

    expect(row.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("Ines Okoro")).toBeTruthy();
    expect(screen.getByText("0a1b2c3")).toBeTruthy();
    expect(screen.getByText("4 files")).toBeTruthy();
    expect(screen.getByText("+86")).toBeTruthy();
    expect(screen.getByText("−12")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "复制提交哈希" }));

    expect(onCopyHash).toHaveBeenCalledWith("0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b");
    expect(screen.getByRole("button", { name: "已复制哈希" })).toBeTruthy();
  });

  it("展开合并提交后子提交进入列表与可访问树，再次点击收起", async () => {
    const user = userEvent.setup();
    render(<CommitTrail data={BRANCHES} />);

    const merge = screen.getByRole("button", { name: /Merge invoice-pdf into main/ });
    await user.click(merge);

    expect(merge.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getAllByRole("listitem")).toHaveLength(9);
    expect(screen.getByRole("button", { name: /Render line items/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Embed fonts in invoice exports/ })).toBeTruthy();

    await user.click(merge);

    expect(merge.getAttribute("aria-expanded")).toBe("false");
    expect(screen.getAllByRole("listitem")).toHaveLength(6);
    expect(screen.queryByRole("button", { name: /Embed fonts in invoice exports/ })).toBeNull();
  });

  it("运行中的提交以 Committing 替代相对时间", () => {
    const running: CommitTrailBranch[] = [
      {
        name: "main",
        commits: [{ ...BRANCHES[0]!.commits[0]!, status: "running" }],
      },
    ];
    render(<CommitTrail data={running} />);

    expect(screen.getByText("Committing")).toBeTruthy();
    expect(screen.queryByText("11m")).toBeNull();
    expect(screen.getByRole("button", { name: /Committing/ })).toBeTruthy();
  });

  it("从菜单切换分支并回调，计数和行随分支更新", async () => {
    const user = userEvent.setup();
    const onBranchChange = vi.fn<(branch: string) => void>();
    render(<CommitTrail data={BRANCHES} onBranchChange={onBranchChange} />);

    await user.click(screen.getByRole("button", { name: "切换分支：main" }));
    await user.click(await screen.findByRole("menuitemradio", { name: "invoice-pdf" }));

    expect(onBranchChange).toHaveBeenCalledWith("invoice-pdf");
    expect(screen.getByRole("button", { name: "切换分支：invoice-pdf" })).toBeTruthy();
    expect(screen.getByText("3 commits")).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("Embed fonts in invoice exports")).toBeTruthy();
  });

  it("支持受控 branch 与 adapter、labels 覆盖", async () => {
    const user = userEvent.setup();
    interface RawRef {
      ref: string;
      log: { sha: string; subject: string; committer: string; rel: string; iso: string }[];
    }
    const raw: RawRef[] = [
      {
        ref: "release",
        log: [
          {
            sha: "abcdef1234567890abcdef1234567890abcdef12",
            subject: "Cut v2.0",
            committer: "Lin",
            rel: "2m",
            iso: "2026-12-20",
          },
        ],
      },
      { ref: "staging", log: [] },
    ];
    const onBranchChange = vi.fn<(branch: string) => void>();

    render(
      <CommitTrail
        data={raw}
        adapter={(refs) =>
          refs.map((item) => ({
            name: item.ref,
            commits: item.log.map((entry) => ({
              hash: entry.sha,
              message: entry.subject,
              author: { name: entry.committer },
              time: entry.rel,
              date: entry.iso,
              files: 1,
              additions: 5,
              deletions: 1,
            })),
          }))
        }
        branch="release"
        onBranchChange={onBranchChange}
        labels={{ commitCount: (n) => `${n} 条提交`, switchBranch: (b) => `分支 ${b}` }}
      />,
    );

    expect(screen.getByText("1 条提交")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "分支 release" }));
    await user.click(await screen.findByRole("menuitemradio", { name: "staging" }));
    expect(onBranchChange).toHaveBeenCalledWith("staging");
    expect(screen.getByRole("button", { name: "分支 release" })).toBeTruthy();
  });

  it("支持空态、加载态、错误态与重试回调", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const view = render(<CommitTrail data={[]} />);
    expect(screen.getByText("这个分支还没有提交")).toBeTruthy();

    view.rerender(<CommitTrail status="loading" labels={{ loading: "正在读取提交记录" }} />);
    expect(screen.getByText("正在读取提交记录")).toBeTruthy();
    expect(view.container.querySelector('[aria-busy="true"]')).toBeTruthy();

    view.rerender(<CommitTrail status="error" error="仓库连接超时" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("仓库连接超时");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
