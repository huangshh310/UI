"use client";

import { Badge, Button, Calendar, Card } from "@matt-ui/ui";
import { Check, Clock } from "lucide-react";
import { useState } from "react";

const SLOTS = [
  { time: "10:00", available: true },
  { time: "11:30", available: true },
  { time: "14:00", available: true },
  { time: "15:30", available: false },
  { time: "17:00", available: true },
  { time: "19:00", available: true },
] as const;

const SlotButton = ({
  time,
  available,
  active,
  onPick,
}: {
  time: string;
  available: boolean;
  active: boolean;
  onPick: () => void;
}) => (
  <button
    type="button"
    disabled={!available}
    onClick={onPick}
    className={`cursor-pointer rounded-lg border border-solid px-2.5 py-1.5 font-mono text-xs tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40 ${
      active
        ? "border-signal bg-signal text-signal-foreground"
        : "border-border bg-card text-foreground hover:bg-accent"
    }`}
  >
    {time}
  </button>
);

interface SlotPickerRailProps {
  dateText: string;
  slot: string;
  booked: boolean;
  onPickSlot: (time: string) => void;
  onConfirm: () => void;
}

const SlotPickerRail = ({ dateText, slot, booked, onPickSlot, onConfirm }: SlotPickerRailProps) => (
  <div className="flex flex-col justify-between gap-3 border-t border-border/80 bg-muted/25 p-3.5 sm:w-48 sm:border-t-0 sm:border-l">
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-1">
        <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
          <Clock className="size-3.5 text-info" aria-hidden="true" />
          <span>可选时段</span>
        </span>
        <Badge variant="outline" size="sm">
          {dateText}
        </Badge>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {SLOTS.map((item) => (
          <SlotButton
            key={item.time}
            time={item.time}
            available={item.available}
            active={slot === item.time}
            onPick={() => onPickSlot(item.time)}
          />
        ))}
      </div>
    </div>
    <Button
      size="sm"
      variant={booked ? "outline" : "signal"}
      onClick={onConfirm}
      className="w-full"
    >
      {booked ? (
        <>
          <Check className="size-3.5" aria-hidden="true" />
          <span>已预约 {slot}</span>
        </>
      ) : (
        <span>确认 {slot} 档期</span>
      )}
    </Button>
  </div>
);

export default function CalendarTimeSlotsDemo() {
  const [date, setDate] = useState<Date | null>(new Date(2026, 10, 18));
  const [slot, setSlot] = useState<string>("14:00");
  const [booked, setBooked] = useState(false);

  const dateText = date ? `${date.getMonth() + 1}月${date.getDate()}日` : "未选择日期";

  return (
    <Card variant="elevated" className="w-fit max-w-full overflow-hidden">
      <div className="flex flex-col sm:flex-row">
        <div className="p-1">
          <Calendar
            variant="ghost"
            accent="signal"
            size="sm"
            radius="lg"
            defaultMonth={new Date(2026, 10, 1)}
            value={date}
            onValueChange={(next) => {
              setDate(next);
              setBooked(false);
            }}
            isDateDisabled={(d) => d.getDay() === 0}
            aria-label="工坊预约日期"
          />
        </div>
        <SlotPickerRail
          dateText={dateText}
          slot={slot}
          booked={booked}
          onPickSlot={(time) => {
            setSlot(time);
            setBooked(false);
          }}
          onConfirm={() => setBooked(true)}
        />
      </div>
    </Card>
  );
}
