/** fixed popup 的视口跟随器：打开期间在滚动与尺寸变化时重新计算锚点位置。 */
export class PopupPositioner {
  private active = false;

  constructor(private readonly reposition: () => void) {}

  start(): void {
    if (this.active) return;
    window.addEventListener("resize", this.reposition);
    window.addEventListener("scroll", this.reposition, true);
    this.active = true;
  }

  stop(): void {
    if (!this.active) return;
    window.removeEventListener("resize", this.reposition);
    window.removeEventListener("scroll", this.reposition, true);
    this.active = false;
  }
}
