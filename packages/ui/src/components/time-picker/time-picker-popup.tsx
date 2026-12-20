"use client";

/**
 * TimePicker 浮层：锚定输入框的滚动列面板与「现在/完成」底栏。
 */
import { Popover } from "@base-ui/react/popover";
import { TimeColumns } from "./time-picker-columns.js";
import { TimePickerFooter } from "./time-picker-parts.js";
import type { TimePickerRadius } from "./time-picker.types.js";
import { timePickerPopupVariants } from "./time-picker.variants.js";
import type { TimeOptions, TimeParts } from "./time-utils.js";

interface TimePickerPopupProps {
  popupId: string;
  anchor: HTMLInputElement | null;
  align: "start" | "center" | "end";
  radius: TimePickerRadius;
  parts: TimeParts;
  opts: TimeOptions;
  showNow: boolean;
  onCommit: (next: TimeParts) => void;
  onNow: () => void;
  onClose: () => void;
}

export const TimePickerPopup = ({
  popupId,
  anchor,
  align,
  radius,
  parts,
  opts,
  showNow,
  onCommit,
  onNow,
  onClose,
}: TimePickerPopupProps) => (
  <Popover.Portal>
    <Popover.Positioner
      anchor={anchor}
      sideOffset={6}
      align={align}
      className="z-(--ui-z-popover) outline-none"
    >
      <Popover.Popup
        id={popupId}
        initialFocus={false}
        className={timePickerPopupVariants({ radius })}
      >
        <TimeColumns parts={parts} opts={opts} onCommit={onCommit} />
        <TimePickerFooter
          showNow={showNow}
          nowLabel={opts.labels.now}
          doneLabel={opts.labels.done}
          onNow={onNow}
          onClose={() => {
            onClose();
            anchor?.focus();
          }}
        />
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
);
