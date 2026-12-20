import type { AiTestResultsData } from "@matt-ui/ui";

export const TEST_REPORT: AiTestResultsData = {
  summary: { passed: 39, failed: 2, skipped: 1, duration: "6.3s" },
  files: [
    {
      id: "file-pricing",
      path: "src/cart/pricing.test.ts",
      durationMs: 134,
      totalCount: 6,
      cases: [
        {
          id: "t-1",
          suite: "applyCoupon",
          name: "按小计减免 10% 折扣",
          status: "passed",
          durationMs: 3,
        },
        {
          id: "t-2",
          suite: "applyCoupon",
          name: "同一张优惠券仅生效一次",
          status: "failed",
          durationMs: 4,
          failure: {
            name: "AssertionError",
            message:
              "expected { subtotal: 4200, discount: 840, ...(1) } to deeply equal { subtotal: 4200, discount: 420, ...(1) }",
            diff: [
              { type: "context", text: "Object {" },
              { type: "expected", text: '  "discount": 420,' },
              { type: "received", text: '  "discount": 840,' },
              { type: "context", text: '  "subtotal": 4200,' },
              { type: "expected", text: '  "total": 3780,' },
              { type: "received", text: '  "total": 3360,' },
              { type: "context", text: "}" },
            ],
          },
        },
        {
          id: "t-3",
          suite: "applyCoupon",
          name: "兼容旧版多币种四舍五入",
          status: "skipped",
          durationMs: 0,
        },
      ],
    },
    {
      id: "file-checkout",
      path: "src/cart/checkout.test.ts",
      durationMs: 812,
      totalCount: 4,
      cases: [
        {
          id: "t-4",
          suite: "checkoutBatch",
          name: "批量结算 500 笔订单",
          status: "passed",
          durationMs: 418,
        },
        {
          id: "t-5",
          suite: "checkoutBatch",
          name: "幂等键防重放校验",
          status: "failed",
          durationMs: 265,
          failure: {
            name: "AssertionError",
            message: "expected 200 to strictly equal 409",
            diff: [
              { type: "expected", text: "409" },
              { type: "received", text: "200" },
            ],
          },
        },
      ],
    },
  ],
};

/** 测试运行器输出的原始 JSON（字段命名由运行器决定） */
export interface RunnerReport {
  testResults: {
    name: string;
    duration: number;
    assertionResults: {
      ancestorTitles: string[];
      title: string;
      status: "passed" | "failed" | "pending";
      duration: number | null;
      failureMessages: string[];
    }[];
  }[];
}

export const RUNNER_REPORT: RunnerReport = {
  testResults: [
    {
      name: "src/billing/invoice.test.ts",
      duration: 96,
      assertionResults: [
        {
          ancestorTitles: ["Invoice"],
          title: "renders line items",
          status: "passed",
          duration: 14,
          failureMessages: [],
        },
        {
          ancestorTitles: ["Invoice"],
          title: "rounds tax to cents",
          status: "failed",
          duration: 9,
          failureMessages: ["expected 12.345 to equal 12.35"],
        },
        {
          ancestorTitles: ["Invoice"],
          title: "supports credit notes",
          status: "pending",
          duration: null,
          failureMessages: [],
        },
      ],
    },
  ],
};

const STATUS_MAP = { passed: "passed", failed: "failed", pending: "skipped" } as const;

export const toTestResults = (report: RunnerReport): AiTestResultsData => ({
  files: report.testResults.map((file) => ({
    id: file.name,
    path: file.name,
    durationMs: file.duration,
    cases: file.assertionResults.map((test, index) => ({
      id: `${file.name}-${index}`,
      suite: test.ancestorTitles.join(" › ") || undefined,
      name: test.title,
      status: STATUS_MAP[test.status],
      durationMs: test.duration ?? 0,
      failure: test.failureMessages[0]
        ? { name: "AssertionError", message: test.failureMessages[0] }
        : undefined,
    })),
  })),
});
