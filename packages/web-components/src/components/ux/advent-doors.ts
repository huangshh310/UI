/**
 * matt-advent-doors / matt-advent-door：SSR-first 跨框架倒数日历内核。
 *
 * SSR 契约：宿主可带 heading、today、opened（逗号分隔编号）、columns、size 与 label-* 文案模板；
 * 每扇门是一个 <matt-advent-door day="N" color="success">惊喜内容</matt-advent-door> 子元素，
 * 无 JS 时直接呈现内容格。升级后原地接管：门元素把原有内容收进 data-part="content"，
 * 追加 data-part="door" 原生按钮；宿主补齐标题栏与 aria-live 提示区，不重建子节点。
 * 交互与 canonical React AdventDoors 对称：到期的门可开启并派发 change / matt-change（detail.opened）
 * 与 matt-open（detail.day、detail.label），未到日期的门抖动并派发 matt-locked（detail.day、detail.daysLeft）。
 */
import { emitChange, SafeHTMLElement, upgradeProperties } from "../../utils/dom.js";

const PALETTE = ["destructive", "success", "trail", "warning", "signal", "info"] as const;
const MESSAGE_MS = 1800;

const DEFAULT_LABELS = {
  "label-remaining": "还有 {count} 扇门可开",
  "label-locked": "还没到时间 · 再等 {days} 天",
  "label-door-locked": "第 {day} 扇门，未到日期",
  "label-door-closed": "第 {day} 扇门，可以打开",
  "label-door-open": "第 {day} 扇门，已打开",
} as const;

type LabelKey = keyof typeof DEFAULT_LABELS;
type DoorState = "locked" | "closed" | "open";

const fill = (template: string, values: Record<string, number>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) =>
    Object.hasOwn(values, key) ? String(values[key]) : match,
  );

const parseDays = (raw: string | null): number[] =>
  (raw ?? "")
    .split(",")
    .map((part) => Number.parseInt(part.trim(), 10))
    .filter((day) => Number.isFinite(day));

export class MattAdventDoor extends SafeHTMLElement {
  static observedAttributes = ["color"];

  connectedCallback(): void {
    this.ensureStructure();
    this.syncColor();
    // 子元素晚于宿主升级：通知宿主批量重算状态
    const host = this.closest("matt-advent-doors");
    if (host instanceof MattAdventDoors) host.queueSync();
  }

  attributeChangedCallback(): void {
    if (this.isConnected) this.syncColor();
  }

  get day(): number {
    return Number.parseInt(this.getAttribute("day") ?? "", 10);
  }

  get label(): string {
    return (this.querySelector('[data-part="content"]') ?? this).textContent?.trim() ?? "";
  }

  get door(): HTMLButtonElement | null {
    return this.querySelector('button[data-part="door"]');
  }

  /** 原地接管：已有内容移入 content 容器，门按钮只补一次 */
  private ensureStructure(): void {
    if (!this.querySelector('[data-part="content"]')) {
      const content = document.createElement("span");
      content.setAttribute("data-part", "content");
      while (this.firstChild) content.append(this.firstChild);
      this.append(content);
    }
    if (!this.door) {
      const door = document.createElement("button");
      door.type = "button";
      door.setAttribute("data-part", "door");
      door.textContent = String(this.day);
      this.append(door);
    }
  }

  private syncColor(): void {
    const index = Math.max(0, this.day - 1) % PALETTE.length;
    const color = this.getAttribute("color") ?? PALETTE[index] ?? "trail";
    this.style.setProperty("--matt-advent-door-bg", `var(--ui-${color})`);
    this.style.setProperty("--matt-advent-door-fg", `var(--ui-${color}-foreground)`);
  }

  /** 宿主统一写入状态、无障碍名称与抖动标记 */
  applyState(state: DoorState, label: string): void {
    this.setAttribute("data-state", state);
    const content = this.querySelector('[data-part="content"]');
    if (state === "open") content?.removeAttribute("aria-hidden");
    else content?.setAttribute("aria-hidden", "true");
    const door = this.door;
    if (!door) return;
    door.setAttribute("aria-label", label);
    if (state === "locked") door.removeAttribute("aria-expanded");
    else door.setAttribute("aria-expanded", String(state === "open"));
  }
}

export class MattAdventDoors extends SafeHTMLElement {
  static observedAttributes = ["today", "opened", "heading", ...Object.keys(DEFAULT_LABELS)];

  private header?: HTMLElement;
  private message?: HTMLElement;
  private messageTimer: number | undefined;
  private syncQueued = false;
  private readonly handleClick = (event: Event): void => {
    const door = (event.target as Element | null)?.closest('button[data-part="door"]');
    const item = door?.closest("matt-advent-door");
    if (!(item instanceof MattAdventDoor) || item.closest("matt-advent-doors") !== this) return;
    this.activate(item);
  };
  private readonly handleAnimationEnd = (event: Event): void => {
    (event.target as Element | null)?.closest("matt-advent-door")?.removeAttribute("data-shake");
  };

  connectedCallback(): void {
    upgradeProperties(this, ["today", "opened"]);
    this.ensureStructure();
    this.addEventListener("click", this.handleClick);
    this.addEventListener("animationend", this.handleAnimationEnd);
    this.sync();
  }

  disconnectedCallback(): void {
    this.removeEventListener("click", this.handleClick);
    this.removeEventListener("animationend", this.handleAnimationEnd);
    window.clearTimeout(this.messageTimer);
    this.messageTimer = undefined;
  }

  attributeChangedCallback(): void {
    if (this.isConnected) this.sync();
  }

  get today(): number {
    const raw = this.getAttribute("today");
    return raw === null ? Number.POSITIVE_INFINITY : Number.parseInt(raw, 10);
  }

  set today(next: number) {
    this.setAttribute("today", String(next));
  }

  get opened(): number[] {
    return parseDays(this.getAttribute("opened"));
  }

  set opened(next: number[]) {
    this.setAttribute("opened", next.join(","));
  }

  private get doors(): MattAdventDoor[] {
    return [...this.querySelectorAll("matt-advent-door")].filter(
      (item): item is MattAdventDoor =>
        item instanceof MattAdventDoor && item.closest("matt-advent-doors") === this,
    );
  }

  private label(key: LabelKey, values: Record<string, number>): string {
    return fill(this.getAttribute(key) ?? DEFAULT_LABELS[key], values);
  }

  /** 同一轮任务内多扇门先后升级时只重算一次 */
  queueSync(): void {
    if (this.syncQueued) return;
    this.syncQueued = true;
    queueMicrotask(() => {
      this.syncQueued = false;
      if (this.isConnected) this.sync();
    });
  }

  private ensureStructure(): void {
    this.header ??=
      this.querySelector(':scope > [data-part="header"]') ?? this.createPart("header");
    this.message ??=
      this.querySelector(':scope > [data-part="message"]') ?? this.createPart("message");
    this.message.setAttribute("aria-live", "polite");
    this.prepend(this.header);
    this.append(this.message);
  }

  private createPart(part: string): HTMLElement {
    const element = document.createElement("div");
    element.setAttribute("data-part", part);
    return element;
  }

  private stateOf(day: number, opened: readonly number[]): DoorState {
    if (day > this.today) return "locked";
    return opened.includes(day) ? "open" : "closed";
  }

  private sync(): void {
    const opened = this.opened;
    const doors = this.doors;
    for (const item of doors) {
      const state = this.stateOf(item.day, opened);
      item.applyState(state, this.label(`label-door-${state}`, { day: item.day }));
    }
    const remaining = doors.filter((item) => this.stateOf(item.day, opened) === "closed").length;
    if (!this.header) return;
    this.header.replaceChildren(
      Object.assign(document.createElement("span"), {
        textContent: this.getAttribute("heading") ?? "",
      }),
      Object.assign(document.createElement("span"), {
        textContent: this.label("label-remaining", { count: remaining }),
      }),
    );
  }

  private say(text: string): void {
    if (!this.message) return;
    this.message.textContent = text;
    this.message.setAttribute("data-visible", "true");
    window.clearTimeout(this.messageTimer);
    this.messageTimer = window.setTimeout(() => {
      this.message?.setAttribute("data-visible", "false");
    }, MESSAGE_MS);
  }

  private activate(item: MattAdventDoor): void {
    const daysLeft = item.day - this.today;
    if (daysLeft > 0) {
      item.setAttribute("data-shake", "");
      this.say(this.label("label-locked", { days: daysLeft }));
      this.dispatchEvent(
        new CustomEvent("matt-locked", { bubbles: true, detail: { day: item.day, daysLeft } }),
      );
      return;
    }
    if (this.opened.includes(item.day)) return;
    const opened = [...this.opened, item.day];
    this.opened = opened;
    this.say(item.label);
    emitChange(this, { opened });
    this.dispatchEvent(
      new CustomEvent("matt-open", { bubbles: true, detail: { day: item.day, label: item.label } }),
    );
  }
}

/** 本模块提供的自定义元素：标签名与元素类，由 components/ux/index.ts 汇总注册 */
export const elementDefinitions = [
  ["matt-advent-door", MattAdventDoor],
  ["matt-advent-doors", MattAdventDoors],
] as const satisfies readonly (readonly [string, CustomElementConstructor])[];
