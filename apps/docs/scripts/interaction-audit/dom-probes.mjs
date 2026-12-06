/**
 * 浏览器上下文中的 DOM 探针。
 * 注意：Playwright 会序列化这些函数，函数体必须保持自包含，不能引用模块作用域变量。
 */

/* oxlint-disable unicorn/consistent-function-scoping -- Playwright 会序列化探针函数；浏览器上下文无法引用模块外层 helper。 */

/** 标记预览舞台内初始可见的可交互控件，并返回点击所需的稳定元数据 */
export const markInitialTargets = () => {
  const controlSelector = [
    "button:not([disabled])",
    "input:not([disabled])",
    "textarea:not([disabled])",
    "select:not([disabled])",
    '[role="button"]:not([aria-disabled="true"])',
    '[role="tab"]:not([aria-disabled="true"])',
    '[role="radio"]:not([aria-disabled="true"])',
    '[role="checkbox"]:not([aria-disabled="true"])',
    '[role="switch"]:not([aria-disabled="true"])',
    '[role="menuitem"]:not([aria-disabled="true"])',
    '[role="option"]:not([aria-disabled="true"])',
  ].join(",");
  const visible = (element) => {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return (
      rect.width > 1 &&
      rect.height > 1 &&
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      Number(style.opacity) > 0
    );
  };
  const mainStage = document.querySelector(".stage-grid");
  const elements = [...(mainStage ? mainStage.querySelectorAll(controlSelector) : [])].filter(
    (element, index, all) =>
      visible(element) &&
      !element.matches('[aria-disabled="true"]') &&
      getComputedStyle(element).clipPath !== "inset(50%)" &&
      all.indexOf(element) === index,
  );
  elements.forEach((element, index) => {
    element.dataset.auditTarget = String(index);
  });
  return elements.map((element, index) => ({
    index,
    tag: element.tagName.toLowerCase(),
    role: element.getAttribute("role") ?? "",
    text: (element.innerText || element.getAttribute("aria-label") || element.value || "")
      .trim()
      .slice(0, 80),
  }));
};

/** 标记点击后新出现的 overlay 内部控件，返回可供 Playwright 点击的 id */
export const markSpawnedOverlayTargets = (clickIndex) => {
  const overlaySelector =
    '[role="dialog"], dialog[open], [role="menu"], [data-popup]:not([hidden])';
  const controlSelector =
    'button:not([disabled]), input:not([disabled]), [role="menuitem"]:not([aria-disabled="true"]):not([disabled]), [role="option"]:not([aria-disabled="true"]):not([disabled])';
  const visible = (element) => {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return (
      rect.width > 1 && rect.height > 1 && style.display !== "none" && style.visibility !== "hidden"
    );
  };
  const overlays = [...document.querySelectorAll(overlaySelector)].filter(visible);
  const controls = overlays
    .flatMap((overlay) => [...overlay.querySelectorAll(controlSelector)])
    .filter(
      (element) =>
        visible(element) && !element.dataset.auditTarget && !element.dataset.auditSpawned,
    );
  const spawned = controls.slice(0, 5);
  spawned.forEach((element, index) => {
    element.dataset.auditSpawned = `${clickIndex}-${index}`;
  });
  return {
    overlayCount: overlays.length,
    spawned: spawned.map((element, index) => ({
      id: `${clickIndex}-${index}`,
      tag: element.tagName.toLowerCase(),
      role: element.getAttribute("role") ?? "",
      text: (element.innerText || element.getAttribute("aria-label") || "").trim().slice(0, 80),
    })),
  };
};

/** 读取点击后的页面健康状态：overlay 是否出屏、页面是否横向溢出、当前 URL 路径 */
export const collectPostClickState = () => {
  const visible = (element) => {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return (
      rect.width > 1 && rect.height > 1 && style.display !== "none" && style.visibility !== "hidden"
    );
  };
  const overlays = [
    ...document.querySelectorAll(
      '[role="dialog"], dialog[open], [role="menu"], [data-popup]:not([hidden])',
    ),
  ]
    .filter(visible)
    .map((element) => {
      const rect = element.getBoundingClientRect();
      return {
        role: element.getAttribute("role") ?? element.tagName.toLowerCase(),
        left: Math.round(rect.left),
        top: Math.round(rect.top),
        right: Math.round(rect.right),
        bottom: Math.round(rect.bottom),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      };
    });
  return {
    path: location.pathname,
    overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    overlays,
    viewport: { width: innerWidth, height: innerHeight },
  };
};

/** 统计 shadow host 与预览舞台可见性，辅助确认旧内核是否清零 */
export const collectKernelHealth = () => {
  const customHosts = [...document.querySelectorAll("*")].filter((element) =>
    element.tagName.toLowerCase().startsWith("matt-"),
  );
  const ids = [...document.querySelectorAll("[id]")].map((element) => element.id).filter(Boolean);
  const radioOwners = new Map();
  for (const input of document.querySelectorAll('matt-radio-group input[type="radio"][name]')) {
    if (!radioOwners.has(input.name)) radioOwners.set(input.name, new Set());
    radioOwners.get(input.name).add(input.closest("matt-radio-group"));
  }
  return {
    customElementCount: customHosts.length,
    shadowHostCount: customHosts.filter((element) => element.shadowRoot).length,
    stageCount: document.querySelectorAll(".stage-grid").length,
    duplicateIds: [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))],
    crossGroupRadioNames: [...radioOwners.entries()]
      .filter(([, groups]) => groups.size > 1)
      .map(([name]) => name),
  };
};
