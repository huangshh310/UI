/** fixed / Top Layer popup 的视口跟随与物理坐标定位器（支持 RTL 与视口边缘翻转/夹紧）。 */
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

export interface PopupPositionOptions {
  gap?: number;
  margin?: number;
  matchAnchorWidth?: boolean;
  useAnchorWidth?: boolean;
}

export const openPopupLayer = (popup: HTMLElement): void => {
  popup.hidden = false;
  if (typeof popup.showPopover !== "function") return;
  if (!popup.hasAttribute("popover")) popup.setAttribute("popover", "manual");
  try {
    if (!popup.matches(":popover-open")) popup.showPopover();
  } catch {
    // 某些环境不支持或节点未连接时回退为普通 fixed 定位
  }
};

export const closePopupLayer = (popup: HTMLElement): void => {
  if (typeof popup.hidePopover === "function") {
    try {
      if (popup.matches(":popover-open")) popup.hidePopover();
    } catch {
      // 忽略已关闭状态
    }
  }
  popup.hidden = true;
};

export const positionFixedPopup = (
  anchor: HTMLElement,
  popup: HTMLElement,
  options: PopupPositionOptions = {},
): void => {
  if (popup.hidden) return;
  const gap = options.gap ?? 6;
  const margin = options.margin ?? 8;
  const rect = anchor.getBoundingClientRect();

  if (options.useAnchorWidth) {
    popup.style.width = `${rect.width}px`;
  } else if (options.matchAnchorWidth) {
    popup.style.width = `${Math.max(rect.width, popup.offsetWidth)}px`;
  }

  const width = popup.offsetWidth;
  const height = popup.offsetHeight;
  const maxLeft = Math.max(margin, window.innerWidth - width - margin);
  const left = Math.max(margin, Math.min(rect.left, maxLeft));

  const spaceBelow = window.innerHeight - rect.bottom - gap - margin;
  const spaceAbove = rect.top - gap - margin;
  const placeAbove = height > 0 && spaceBelow < height && spaceAbove > spaceBelow;
  const top = placeAbove ? Math.max(margin, rect.top - height - gap) : rect.bottom + gap;

  popup.style.insetInlineStart = "";
  popup.style.insetBlockStart = "";
  popup.style.left = `${left}px`;
  popup.style.top = `${top}px`;
};
