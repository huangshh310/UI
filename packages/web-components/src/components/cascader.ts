/**
 * matt-cascader：SSR-first 跨框架层级数据分层选择器（drill 单选行为内核）。
 * 扁平行 + parent 指针声明层级：行始终平铺在 listbox 里，内核按当前路径逐行切换 hidden。
 * 焦点稳定留在搜索输入框，支持原生 FormData/reset、面包屑返回、Top Layer 物理定位。
 * 分层：行数据（cascader-rows）、DOM 派生件（cascader-parts）、键盘决策（cascader-keyboard）、
 * 导航状态机（cascader-navigation）；本类只持有生命周期、部件接管与 sync 渲染管线。
 */
import { emitChange, SafeHTMLElement, upgradeProperties } from "../utils/dom.js";
import { bindFormReset, syncHiddenFormInput } from "../utils/form-control.js";
import { ListNavigator } from "../utils/list-navigation.js";
import { OverlayController } from "../utils/overlay-controller.js";
import {
  closePopupLayer,
  openPopupLayer,
  PopupPositioner,
  positionFixedPopup,
} from "../utils/popup-positioner.js";
import { resolveCascaderKeyAction } from "./cascader-keyboard.js";
import { CascaderNavigation } from "./cascader-navigation.js";
import {
  adoptCascaderParts,
  ensureCascaderSemantics,
  renderCascaderBreadcrumb,
  syncCascaderActiveRow,
  syncCascaderPopupDom,
  syncCascaderRows,
  syncCascaderTrigger,
} from "./cascader-parts.js";
import {
  CASCADER_ROOT,
  cascaderChain,
  cascaderLevelRows,
  filterCascaderRows,
  readCascaderRows,
  type CascaderRow,
} from "./cascader-rows.js";

let nextCascaderId = 0;

export class MattCascader extends SafeHTMLElement {
  static observedAttributes = [
    "disabled",
    "label",
    "name",
    "open",
    "placeholder",
    "required",
    "value",
  ];
  private trigger?: HTMLButtonElement;
  private input?: HTMLInputElement;
  private popup?: HTMLElement;
  private listbox?: HTMLElement;
  private breadcrumb?: HTMLElement;
  private rows: CascaderRow[] = [];
  private syncQueued = false;
  private observer?: MutationObserver;
  private initialValue: string | null = null;
  private unbindReset?: () => void;
  private readonly instanceId = `matt-cascader-${nextCascaderId++}`;
  private readonly navigator = new ListNavigator(
    () =>
      this.visibleRows().map((row) => ({
        value: row.value,
        label: row.label,
        disabled: row.disabled,
      })),
    (index) => syncCascaderActiveRow(this.input, this.visibleRows(), index),
  );
  private readonly nav = new CascaderNavigation(
    () => this.input,
    () => this.navigator.clear(),
    () => this.sync(),
  );
  private readonly overlay = new OverlayController(this, (reason) =>
    this.close(reason === "escape"),
  );
  private readonly positioner = new PopupPositioner(() => {
    if (this.trigger && this.popup) {
      positionFixedPopup(this.trigger, this.popup, { useAnchorWidth: false });
    }
  });

  connectedCallback(): void {
    upgradeProperties(this, ["value"]);
    this.adoptParts();
    if (this.initialValue === null) this.initialValue = this.getAttribute("value") ?? "";
    this.unbindReset?.();
    this.unbindReset = bindFormReset(this, () => {
      this.nav.reset();
      if (this.initialValue) this.setAttribute("value", this.initialValue);
      else this.removeAttribute("value");
      this.sync();
    });
    this.observer ??= new MutationObserver(() => this.scheduleSync());
    this.observer.observe(this, {
      attributes: true,
      attributeFilter: ["value", "disabled", "parent", "label"],
      childList: true,
      subtree: true,
      characterData: true,
    });
    this.scheduleSync();
  }

  disconnectedCallback(): void {
    this.observer?.disconnect();
    this.unbindReset?.();
    this.unbindReset = undefined;
    if (this.popup) closePopupLayer(this.popup);
    this.overlay.stop();
    this.positioner.stop();
  }

  attributeChangedCallback(): void {
    if (this.trigger && this.popup) this.sync();
    else this.scheduleSync();
  }

  get value(): string {
    return this.getAttribute("value") ?? "";
  }

  set value(value: string) {
    this.setAttribute("value", String(value ?? ""));
  }

  /** 接管 SSR 输出的 light DOM 部件并接线事件 */
  private adoptParts(): void {
    const refs = adoptCascaderParts(
      this,
      {
        trigger: this.trigger,
        input: this.input,
        popup: this.popup,
        listbox: this.listbox,
        breadcrumb: this.breadcrumb,
      },
      {
        onTriggerClick: () => this.toggleOpen(),
        onInput: () => this.nav.setQuery(this.input?.value ?? ""),
        onInputKeydown: (event) => this.handleInputKeydown(event),
        onRowClick: (event) => this.handleRowClick(event),
        onBreadcrumbClick: (event) => this.handleBreadcrumbClick(event),
      },
    );
    this.trigger = refs.trigger;
    this.input = refs.input;
    this.popup = refs.popup;
    this.listbox = refs.listbox;
    this.breadcrumb = refs.breadcrumb;
    ensureCascaderSemantics(refs, this.instanceId);
  }

  private levelKey(): string {
    const path = this.nav.path;
    return path.length > 0 ? (path[path.length - 1] ?? CASCADER_ROOT) : CASCADER_ROOT;
  }

  /** 当前层级行经 level 范围搜索过滤后的可见行 */
  private visibleRows(): CascaderRow[] {
    return filterCascaderRows(
      cascaderLevelRows(this.rows, this.levelKey()),
      this.nav.query.trim().toLocaleLowerCase(),
    );
  }

  private chainOf(value: string): CascaderRow[] {
    return cascaderChain(this.rows, value);
  }

  private scheduleSync(): void {
    if (this.syncQueued) return;
    this.syncQueued = true;
    queueMicrotask(() => {
      this.syncQueued = false;
      if (this.isConnected) this.sync();
    });
  }

  /** 渲染管线：读行 → 触发器回显 → 行可见性/选中态 → 面包屑 → 弹层开闭 → 表单隐藏值 */
  private sync(): void {
    if (!this.trigger || !this.popup || !this.input) return;
    this.rows = readCascaderRows(this.listbox);
    this.syncTriggerEcho();
    const visible = this.visibleRows();
    syncCascaderRows(this.rows, visible, this.value, this.instanceId);
    if (!visible[this.navigator.activeIndex]) this.navigator.clear();
    if (this.breadcrumb) renderCascaderBreadcrumb(this.breadcrumb, this.rows, this.nav.path);
    this.syncPopupLifecycle();
    syncHiddenFormInput(this, this.value);
    this.observer?.takeRecords();
  }

  /** 触发器回显：完整路径以 " / " 连接，空值回退占位文案 */
  private syncTriggerEcho(): void {
    if (!this.trigger) return;
    const chain = this.value ? this.chainOf(this.value) : [];
    const placeholder = this.getAttribute("placeholder") ?? "请选择…";
    syncCascaderTrigger(this.trigger, {
      disabled: this.hasAttribute("disabled"),
      label: this.getAttribute("label") ?? "级联选择",
      placeholder,
      text: chain.length > 0 ? chain.map((row) => row.label).join(" / ") : placeholder,
      empty: chain.length === 0,
    });
  }

  /** 弹层开闭：Top Layer 切换与外部点击/Escape 监听、定位观察随开闭启停 */
  private syncPopupLifecycle(): void {
    const open = this.hasAttribute("open");
    syncCascaderPopupDom({ trigger: this.trigger, input: this.input, popup: this.popup }, open, {
      open: openPopupLayer,
      close: closePopupLayer,
    });
    if (open) {
      this.overlay.start();
      this.positioner.start();
    } else {
      this.overlay.stop();
      this.positioner.stop();
    }
  }

  private toggleOpen(): void {
    if (this.hasAttribute("disabled")) return;
    if (this.hasAttribute("open")) {
      this.close(true);
      return;
    }
    this.setAttribute("open", "");
    // 打开时恢复导航位置：已选叶子回到其所在层级，无选中回到根层（不保留陈旧路径）
    const chain = this.value ? this.chainOf(this.value) : [];
    if (chain.length > 0) this.nav.reveal(chain.slice(0, -1).map((row) => row.value));
    else this.nav.jumpTo(0);
    queueMicrotask(() => this.input?.focus());
  }

  private close(focusTrigger: boolean): void {
    if (!this.hasAttribute("open")) return;
    this.removeAttribute("open");
    if (focusTrigger) this.trigger?.focus();
  }

  private isRtl(): boolean {
    const explicit = this.closest("[dir]")?.getAttribute("dir")?.toLowerCase();
    if (explicit) return explicit === "rtl";
    return document.documentElement.getAttribute("dir")?.toLowerCase() === "rtl";
  }

  private caretAtBoundary(end: boolean): boolean {
    if (!this.input) return false;
    const position = end ? this.input.value.length : 0;
    return this.input.selectionStart === position && this.input.selectionEnd === position;
  }

  private handleInputKeydown(event: KeyboardEvent): void {
    if (!this.hasAttribute("open")) return;
    if (this.navigator.handleMovementKey(event)) return;
    const active = this.visibleRows()[this.navigator.activeIndex];
    const action = resolveCascaderKeyAction({
      key: event.key,
      isComposing: event.isComposing,
      caretAtStart: this.caretAtBoundary(false),
      caretAtEnd: this.caretAtBoundary(true),
      queryEmpty: this.nav.query.length === 0,
      pathDepth: this.nav.path.length,
      activeBranch: active?.branch === true,
      rtl: this.isRtl(),
    });
    if (!action) return;
    event.preventDefault();
    if (action === "close") {
      this.close(true);
      return;
    }
    if (action === "pop") {
      this.nav.pop();
      return;
    }
    if (!active) return;
    if (action === "drill") this.nav.drill(active.value);
    else if (action === "commit") this.press(active);
  }

  private handleRowClick(event: MouseEvent): void {
    const target = (event.target as HTMLElement).closest("matt-cascader-option");
    const row = this.rows.find((entry) => entry.element === target);
    if (row) this.press(row);
  }

  private handleBreadcrumbClick(event: MouseEvent): void {
    const button = (event.target as HTMLElement).closest("button[data-depth]");
    if (!(button instanceof HTMLButtonElement)) return;
    this.nav.jumpTo(Number(button.dataset.depth ?? "0"));
  }

  /** 行按下：禁用行忽略，分支下钻，叶子提交 */
  private press(row: CascaderRow): void {
    if (row.disabled) return;
    if (row.branch) {
      this.nav.drill(row.value);
      return;
    }
    if (this.value !== row.value) {
      this.value = row.value;
      emitChange(this, { value: row.value, label: row.label });
    } else {
      this.sync();
    }
    this.close(false);
  }
}
