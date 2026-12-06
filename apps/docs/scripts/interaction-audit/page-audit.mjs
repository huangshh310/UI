/** 单个详情页的真实点击审计：逐控件点击，并探索点击后出现的 overlay 控件。 */
import {
  collectKernelHealth,
  collectPostClickState,
  markInitialTargets,
  markSpawnedOverlayTargets,
} from "./dom-probes.mjs";

const overlayOutOfViewport = (overlay, viewport) =>
  overlay.right < -4 ||
  overlay.bottom < -4 ||
  overlay.left > viewport.width + 4 ||
  overlay.top > viewport.height + 4;

const locatorFor = (page, kind, id) =>
  page.locator(kind === "spawned" ? `[data-audit-spawned="${id}"]` : `[data-audit-target="${id}"]`);

const safeClick = async (page, kind, id, trial = false) => {
  const locator = locatorFor(page, kind, id);
  if ((await locator.count()) === 0) return { ok: false, reason: "target-lost" };
  try {
    await locator.scrollIntoViewIfNeeded({ timeout: 1000 });
    await locator.click({ timeout: 1600, trial });
    return { ok: true };
  } catch (error) {
    return { ok: false, reason: error.message.split("\n")[0] ?? "click failed" };
  }
};

const resetTransientUi = async (page) => {
  await page.keyboard.press("Escape").catch(() => undefined);
  await page.evaluate(() => document.body.click()).catch(() => undefined);
  await page.waitForTimeout(35);
};

const trialClickHandle = async (handle) => {
  try {
    await handle.scrollIntoViewIfNeeded({ timeout: 1000 });
    await handle.click({ timeout: 1600, trial: true });
    return { ok: true };
  } catch (error) {
    return { ok: false, reason: error.message.split("\n")[0] ?? "click failed" };
  }
};

const auditSpawnedControls = async (page, clickIndex) => {
  const state = await page.evaluate(markSpawnedOverlayTargets, clickIndex);
  const handles = [];
  for (const target of state.spawned) {
    handles.push(await locatorFor(page, "spawned", target.id).elementHandle());
  }
  const results = [];
  for (const [index, target] of state.spawned.entries()) {
    const handle = handles[index];
    const click = handle
      ? await trialClickHandle(handle)
      : { ok: false, reason: "target-lost-before-click" };
    results.push({ ...target, ...click });
    await page.waitForTimeout(30);
  }
  return { overlayCount: state.overlayCount, spawnedResults: results };
};

const auditOneClick = async (page, target, expectedPath) => {
  await page.evaluate(markInitialTargets);
  const click = await safeClick(page, "initial", target.index);
  await page.waitForTimeout(90);
  const post = await page.evaluate(collectPostClickState);
  const spawned = click.ok
    ? await auditSpawnedControls(page, target.index)
    : { overlayCount: 0, spawnedResults: [] };
  const issues = [];
  if (!click.ok) issues.push(`click-failed:${click.reason}`);
  if (post.path !== expectedPath) issues.push(`unexpected-navigation:${post.path}`);
  if (post.overflowX > 1) issues.push(`horizontal-overflow:${post.overflowX}`);
  if (post.overlays.some((overlay) => overlayOutOfViewport(overlay, post.viewport))) {
    issues.push("overlay-outside-viewport");
  }
  if (spawned.spawnedResults.some((result) => !result.ok)) issues.push("spawned-click-failed");
  await resetTransientUi(page);
  if (post.path !== expectedPath) await page.goBack().catch(() => undefined);
  return {
    target,
    click,
    issues,
    overlayCount: spawned.overlayCount,
    spawnedResults: spawned.spawnedResults,
  };
};

const classifyPage = ({ result, interactions }) => {
  const issues = new Set();
  if (result.status >= 400) issues.add(`http-${result.status}`);
  if (result.pageErrors.length) issues.add("js-error");
  if (result.consoleErrors.length) issues.add("console-error");
  if (result.kernelHealth.shadowHostCount > 0) issues.add("legacy-shadow-kernel");
  if (result.kernelHealth.duplicateIds.length > 0) issues.add("duplicate-id");
  if (result.kernelHealth.crossGroupRadioNames.length > 0) issues.add("cross-group-radio-name");
  for (const interaction of interactions) {
    for (const issue of interaction.issues) issues.add(issue);
  }
  return [...issues];
};

/** 审计一个 slug/mode 组合；mode 为 react 或 web */
export const auditPage = async (browser, { slug, mode, baseURL }) => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 980 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  const url = `${baseURL}/components/${slug}${mode === "web" ? "?framework=web" : ""}`;
  const response = await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(260);
  const kernelHealth = await page.evaluate(collectKernelHealth);
  const targets = await page.evaluate(markInitialTargets);
  const expectedPath = `/components/${slug}`;
  const interactions = [];
  for (const target of targets) {
    if (interactions.length > 0) {
      await page.goto(url, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(220);
    }
    interactions.push(await auditOneClick(page, target, expectedPath));
  }
  const result = {
    slug,
    mode,
    url,
    status: response?.status() ?? 0,
    pageErrors,
    consoleErrors,
    kernelHealth,
    targetCount: targets.length,
    clickedCount: interactions.filter((interaction) => interaction.click.ok).length,
  };
  const issues = classifyPage({ result, interactions });
  await context.close();
  return { ...result, interactions, issues };
};
