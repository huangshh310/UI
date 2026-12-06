/** 非模态浮层的外部点击与 Escape 关闭控制器。 */
export type OverlayCloseReason = "outside" | "escape";

export class OverlayController {
  private active = false;

  constructor(
    private readonly host: HTMLElement,
    private readonly close: (reason: OverlayCloseReason) => void,
  ) {}

  start(): void {
    if (this.active) return;
    document.addEventListener("click", this.handleClick, true);
    document.addEventListener("keydown", this.handleKeydown, true);
    this.active = true;
  }

  stop(): void {
    if (!this.active) return;
    document.removeEventListener("click", this.handleClick, true);
    document.removeEventListener("keydown", this.handleKeydown, true);
    this.active = false;
  }

  private handleClick = (event: MouseEvent): void => {
    if (!event.composedPath().includes(this.host)) this.close("outside");
  };

  private handleKeydown = (event: KeyboardEvent): void => {
    if (event.key === "Escape") this.close("escape");
  };
}
