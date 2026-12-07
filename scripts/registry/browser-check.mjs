/**
 * 在真实浏览器里检查通过 matt-ui CLI 安装的多个核心组件（Button / Badge / Tabs / Dialog）。
 *
 * 运行环境是一个全新的消费方项目，使用项目自己的主题。这里确认：
 * 随组件分发的信号色与层级 Token 生效、点击/加载态正确、Tabs 可切换、Dialog 浮层具有有效 z-index 且可 Escape 关闭。
 */
import { chromium } from "@playwright/test";

/** 断言失败时抛错，中止整个验证流程 */
const assert = (condition, message) => {
  if (!condition) throw new Error(`Registry 安装验证失败：${message}`);
  console.log(`  通过：${message}`);
};

/**
 * @param url 测试项目的预览地址
 * @param screenshotPath 保存截图的位置，供人工检查
 */
export const checkInstalledButton = async (url, screenshotPath) => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(url);

    const signal = page.getByRole("button", { name: "signal" });
    const colors = await signal.evaluate((el) => {
      const probe = document.createElement("div");
      probe.style.backgroundColor = "var(--signal)";
      el.after(probe);
      const expected = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return { actual: getComputedStyle(el).backgroundColor, expected };
    });
    assert(colors.actual === colors.expected, "信号按钮的底色取自随组件安装的 --signal");

    await signal.click();
    await page.getByRole("button", { name: "primary" }).click();
    const loading = page.getByRole("button", { name: "loading" });
    await loading.focus();
    await page.keyboard.press("Enter");
    await loading.click({ force: true });
    const count = await page.getByTestId("count").textContent();
    assert(count === "2", "两次有效点击被计数，加载中的按钮没有触发");
    assert((await loading.getAttribute("aria-busy")) === "true", "加载中的按钮声明 aria-busy");

    // Tabs 交互验证
    await page.getByRole("tab", { name: "Details" }).click();
    assert(await page.getByText("Details panel").isVisible(), "Tabs 点击切换后正确展示目标面板");

    // Dialog 浮层与 --ui-z-modal 层级验证
    await page.getByRole("button", { name: "Open Dialog" }).click();
    const dialog = page.getByRole("dialog", { name: "Registry Dialog" });
    await dialog.waitFor({ state: "visible" });
    const { zIndex, modalToken } = await dialog.evaluate((el) => ({
      zIndex: Number(getComputedStyle(el).zIndex),
      modalToken: Number(
        getComputedStyle(document.documentElement).getPropertyValue("--ui-z-modal"),
      ),
    }));
    assert(
      modalToken >= 400 && zIndex === modalToken,
      `Dialog 浮层具备随包注入的 --ui-z-modal 层级（z-index=${zIndex}, token=${modalToken}）`,
    );
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert(true, "Dialog 按 Escape 正确关闭");

    await page.screenshot({ path: screenshotPath });
  } finally {
    await browser.close();
  }
};
