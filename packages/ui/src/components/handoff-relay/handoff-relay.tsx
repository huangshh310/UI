"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import { RelayFooter, RelayHeader } from "./handoff-relay.chrome.js";
import { useRelayClock, useRelayProgressEffects } from "./handoff-relay.clock.js";
import { RelayLogList } from "./handoff-relay.log.js";
import { defaultFormatRelayCost, deriveRelaySnapshot } from "./handoff-relay.model.js";
import { RelayAgentRail } from "./handoff-relay.rail.js";
import type { HandoffRelayProps } from "./handoff-relay.types.js";
import { relayMotion, relaySurfaceStyles } from "./handoff-relay.variants.js";

function extractRelaySectionProps(props: HandoffRelayProps) {
  const {
    agents: _a,
    events: _e,
    title: _t,
    task: _tk,
    surface: _sf,
    time: _tm,
    initialTime: _it,
    autoPlay: _ap,
    speed: _sp,
    formatCost: _fc,
    onHandoff: _oh,
    onFinish: _of,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function HandoffRelayBody({ props, headingId }: { props: HandoffRelayProps; headingId: string }) {
  const surface = props.surface ?? "clean";
  const formatCost = props.formatCost ?? defaultFormatRelayCost;
  const totalDurationMs = useMemo(
    () => props.events.reduce((max, ev) => Math.max(max, ev.at), 0),
    [props.events],
  );
  const clock = useRelayClock(props, totalDurationMs);
  const snapshot = useMemo(
    () => deriveRelaySnapshot(props.agents, props.events, clock.currentTime),
    [clock.currentTime, props.agents, props.events],
  );
  const announce = useRelayProgressEffects(
    snapshot.currentTime,
    snapshot.totalDurationMs,
    snapshot.activeAgentId,
    snapshot.endStatus,
    props.onHandoff,
    props.onFinish,
  );

  return (
    <>
      <RelayHeader
        headingId={headingId}
        title={props.title ?? "接力交接"}
        task={props.task}
        currentTime={snapshot.currentTime}
        totalCost={snapshot.totalCost}
        formatCost={formatCost}
        surface={surface}
      />
      <div className={relaySurfaceStyles[surface].bodyWell}>
        <RelayAgentRail
          snapshots={snapshot.agentSnapshots}
          paused={!clock.playing && !clock.controlled}
          controlled={clock.controlled}
          formatCost={formatCost}
          onJump={clock.jumpTo}
        />
        <RelayLogList events={snapshot.visibleEvents} agentById={snapshot.agentById} />
        <RelayFooter snapshot={snapshot} clock={clock} surface={surface} />
      </div>
      <output aria-live="polite" className="sr-only">
        {announce}
      </output>
    </>
  );
}

export function HandoffRelay(props: HandoffRelayProps) {
  const surface = props.surface ?? "clean";
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      data-slot="handoff-relay"
      data-surface={surface}
      className={cn(relaySurfaceStyles[surface].shell, props.className)}
      {...extractRelaySectionProps(props)}
    >
      <style>{relayMotion}</style>
      <HandoffRelayBody props={props} headingId={headingId} />
    </section>
  );
}
