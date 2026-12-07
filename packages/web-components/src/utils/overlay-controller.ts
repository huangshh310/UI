/** 非模态浮层的外部点击与 Escape 关闭控制器（维护打开栈，确保 Escape 只关闭栈顶浮层）。 */
export type OverlayCloseReason = "outside" | "escape";

const activeStack: OverlayController[] = [];

export class OverlayController {
  private active = false;

  constructor(
    private readonly host: HTMLElement,
    private readonly close: (reason: OverlayCloseReason) => void,
  ) {}

  start(): void {
    if (this.active) return;
    activeStack.push(this);
    document.addEventListener("click", this.handleClick, true);
    document.addEventListener("keydown", this.handleKeydown, true);
    this.active = true;
  }

  stop(): void {
    if (!this.active) return;
    const index = activeStack.lastIndexOf(this);
    if (index >= 0) activeStack.splice(index, 1);
    document.removeEventListener("click", this.handleClick, true);
    document.removeEventListener("keydown", this.handleKeydown, true);
    this.active = false;
  }

  private handleClick = (event: MouseEvent): void => {
    if (!event.composedPath().includes(this.host)) this.close("outside");
  };

  private handleKeydown = (event: KeyboardEvent): void => {
    if (event.key !== "Escape") return;
    if (activeStack.at(-1) !== this) return;
    event.stopPropagation();
    this.close("escape");
  };
}
