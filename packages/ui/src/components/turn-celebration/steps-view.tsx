import { Sparkle } from "lucide-react";
import type { CSSProperties } from "react";
import type { TurnCelebrationStep } from "./turn-celebration.types.js";
import { emberPhases, stepDelay, type EmberPhase } from "./turn-celebration-choreography.js";
import {
  TC_STEP_FLIP_MS,
  TC_STEP_STAGGER_MS,
  turnCelebrationBadgeVariants,
  turnCelebrationCheckVariants,
  turnCelebrationLabelVariants,
  turnCelebrationListVariants,
  turnCelebrationNumberVariants,
  turnCelebrationStepVariants,
} from "./turn-celebration.variants.js";

const Ember = ({ ember }: { ember: EmberPhase }) => (
  <Sparkle
    data-slot="turn-celebration-ember"
    className="absolute top-1/2 left-1/2 fill-current text-success"
    size={ember.size}
    style={
      {
        marginLeft: ember.offsetX - ember.size / 2,
        marginTop: -ember.size / 2,
        animation: `mtc-ember ${ember.durationMs}ms ease-out ${ember.delayMs}ms both`,
        "--mtc-drift-x": `${ember.driftX}px`,
      } as CSSProperties
    }
  />
);

const Badge = ({ index, playing }: { index: number; playing: boolean }) => {
  const animate = (name: string): CSSProperties | undefined =>
    playing
      ? {
          animationName: name,
          animationDuration: `${TC_STEP_FLIP_MS}ms`,
          animationDelay: `${stepDelay(index)}ms`,
          animationTimingFunction: "ease-out",
          animationFillMode: "both",
        }
      : undefined;
  return (
    <span
      data-slot="turn-celebration-badge"
      className={turnCelebrationBadgeVariants()}
      style={animate("mtc-badge")}
    >
      <span
        data-slot="turn-celebration-number"
        className={turnCelebrationNumberVariants()}
        style={animate("mtc-number")}
      >
        {index + 1}
      </span>
      <svg
        data-slot="turn-celebration-check"
        className={turnCelebrationCheckVariants()}
        viewBox="0 0 12 12"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={12}
        style={animate("mtc-check")}
      >
        <path d="M2 6.3 4.7 9 10 3.5" />
      </svg>
    </span>
  );
};

const Track = ({ index, playing }: { index: number; playing: boolean }) => (
  <span
    aria-hidden="true"
    className="absolute top-3.5 right-[calc(50%+1.375rem)] h-0.5 w-[calc(100%-2.75rem)] rounded-full bg-muted"
  >
    <span
      className="block size-full origin-left rounded-full bg-success/45"
      style={
        playing
          ? {
              animation: `mtc-track ${TC_STEP_STAGGER_MS}ms ease-in-out ${stepDelay(index - 1) + TC_STEP_FLIP_MS * 0.35}ms both`,
            }
          : undefined
      }
    />
  </span>
);

interface StepsViewProps {
  steps: TurnCelebrationStep[];
  playing: boolean;
  seed: string;
  listLabel: string;
}

export const StepsView = ({ steps, playing, seed, listLabel }: StepsViewProps) => {
  const embers = playing ? emberPhases(steps.length, seed) : [];
  const columns = Math.max(1, Math.min(steps.length, 5));
  return (
    <ol
      aria-label={listLabel}
      data-slot="turn-celebration-list"
      className={turnCelebrationListVariants()}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {steps.map((step, index) => (
        <li
          key={step.id}
          data-slot="turn-celebration-step"
          className={turnCelebrationStepVariants()}
        >
          {index % columns !== 0 && <Track index={index} playing={playing} />}
          <span aria-hidden="true" className="relative inline-flex">
            <Badge index={index} playing={playing} />
            {playing && (
              <span
                data-slot="turn-celebration-particles"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
              >
                {embers.map(
                  (ember, i) => ember.stepIndex === index && <Ember key={i} ember={ember} />,
                )}
              </span>
            )}
          </span>
          <span className={turnCelebrationLabelVariants()}>{step.label}</span>
        </li>
      ))}
    </ol>
  );
};
