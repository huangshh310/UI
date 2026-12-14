/**
 * ExtractionReview 的局部样式：色调变量、连线、高亮、表单与动效。
 */
export const exrCss = `
[data-slot="extraction-review"] {
  --exr-blue: var(--ui-trail, #0190fe);
  --exr-purple: var(--ui-context-file, #a451ec);
  --exr-teal: var(--ui-context-tool, #009a89);
  --exr-orange: var(--ui-conflict, #f28a2e);
  --exr-pink: var(--ui-context-user, #eb368a);
  --exr-green: var(--ui-kept, #1f9d5b);
  --exr-tone: var(--exr-blue);
  --exr-fg: var(--ui-card-foreground, var(--card-foreground, #131418));
}
[data-slot="extraction-review"] [data-tone="purple"] { --exr-tone: var(--exr-purple); }
[data-slot="extraction-review"] [data-tone="teal"] { --exr-tone: var(--exr-teal); }
[data-slot="extraction-review"] [data-tone="orange"] { --exr-tone: var(--exr-orange); }
[data-slot="extraction-review"] [data-tone="pink"] { --exr-tone: var(--exr-pink); }
[data-slot="extraction-review"] [data-tone="green"] { --exr-tone: var(--exr-green); }
[data-slot="extraction-review"] [data-exr-kind="input"] .exr-key {
  background-color: color-mix(in srgb, var(--exr-tone) 12%, transparent);
  color: color-mix(in oklch, var(--exr-tone) 45%, var(--exr-fg));
}
[data-slot="extraction-review"] [data-exr-wire] {
  fill: none;
  stroke: color-mix(in srgb, var(--exr-tone) 45%, transparent);
  stroke-width: 1.25px;
  stroke-linecap: round;
}
[data-slot="extraction-review"] [data-exr-port] {
  fill: var(--ui-card, #ffffff);
  stroke: color-mix(in srgb, var(--exr-tone) 45%, transparent);
  stroke-width: 1.25px;
}
[data-slot="extraction-review"] [data-exr-wire][data-hot],
[data-slot="extraction-review"] [data-exr-link-path][data-hot] { stroke: var(--exr-tone); }
[data-slot="extraction-review"] [data-exr-port][data-hot] { stroke: var(--exr-tone); }
[data-slot="extraction-review"] [data-exr-link-path] {
  fill: none;
  stroke: color-mix(in srgb, var(--exr-tone) 45%, transparent);
  stroke-width: 1.25px;
  stroke-linecap: round;
}
[data-slot="extraction-review"] .exr-quote {
  border-radius: 3px;
  padding: 1px 0;
  color: inherit;
  background-color: transparent;
  transition: background-color calc(1.5 * var(--ui-duration-normal, 160ms)) var(--ui-ease-standard, ease),
    box-shadow calc(1.5 * var(--ui-duration-normal, 160ms)) var(--ui-ease-standard, ease);
}
[data-slot="extraction-review"] .exr-quote[data-on] {
  background-color: color-mix(in srgb, var(--exr-tone) 12%, transparent);
}
[data-slot="extraction-review"] .exr-quote[data-hot] {
  background-color: color-mix(in srgb, var(--exr-tone) 22%, transparent);
  box-shadow: 0 0 0 1.5px color-mix(in srgb, var(--exr-tone) 45%, transparent);
}
[data-slot="extraction-review"] .exr-count {
  background-color: color-mix(in srgb, var(--ui-trail, #0190fe) 12%, transparent);
  color: var(--ui-trail-strong, #0069c2);
}
[data-slot="extraction-review"] [data-exr-mark] {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 2px;
  width: 13px;
  height: 13px;
}
[data-slot="extraction-review"] [data-exr-mark] i {
  display: block;
  border-radius: 1px;
  background-color: var(--exr-tone);
  opacity: 0.16;
}
[data-slot="extraction-review"] [data-exr-mark] i[data-exr-on] { opacity: 1; }
[data-slot="extraction-review"] .exr-input {
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ui-foreground, #131418) 35%, transparent);
  outline: none;
  transition: box-shadow var(--ui-duration-fast, 120ms) var(--ui-ease-standard, ease);
}
[data-slot="extraction-review"] .exr-input:focus {
  box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--ui-foreground, #131418) 68%, transparent);
}
[data-slot="extraction-review"] .exr-input::placeholder { color: var(--ui-muted-foreground, var(--muted-foreground)); opacity: 1; }
[data-slot="extraction-review"] .exr-reason {
  cursor: pointer;
  color: var(--ui-muted-foreground, #525560);
  background-color: var(--ui-card, #ffffff);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ui-foreground, #131418) 10%, transparent);
  transition: background-color var(--ui-duration-fast, 120ms) var(--ui-ease-standard, ease),
    color var(--ui-duration-fast, 120ms) var(--ui-ease-standard, ease);
}
[data-slot="extraction-review"] .exr-reason:has(input:checked) {
  color: var(--ui-foreground, #131418);
  background-color: var(--ui-accent, #e6e8f0);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ui-foreground, #131418) 30%, transparent);
}
[data-slot="extraction-review"] .exr-reason:has(input:focus-visible) {
  outline: 2px solid var(--ui-ring, #7a5ee4);
  outline-offset: 1px;
}
[data-slot="extraction-review"] .exr-skel {
  display: inline-block;
  height: 11px;
  border-radius: 4px;
  background-color: color-mix(in srgb, var(--ui-foreground, #131418) 8%, transparent);
  animation: exr-pulse calc(2.5 * var(--ui-duration-slow, 320ms)) ease-in-out infinite;
}
[data-slot="extraction-review"] .exr-skel--dot { width: 12px; height: 12px; border-radius: 4px; }
[data-slot="extraction-review"] .exr-skel--line { width: 70%; }
[data-slot="extraction-review"] .exr-skel--btn { width: 66px; height: 22px; margin-left: auto; }
[data-slot="extraction-review"] .exr-new { color: var(--ui-trail-strong, #0069c2); }
@keyframes exr-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes exr-pop { from { opacity: 0; transform: scale(0.45); } to { opacity: 1; transform: none; } }
@keyframes exr-rise { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
@keyframes exr-pulse { 50% { opacity: 0.42; } }
@keyframes exr-fresh {
  from { background-color: color-mix(in srgb, var(--ui-trail, #0190fe) 16%, transparent); }
  to { background-color: transparent; }
}
@media (prefers-reduced-motion: no-preference) {
  [data-slot="extraction-review"] [data-exr-wire][data-draw] {
    stroke-dasharray: 1;
    animation: exr-draw calc(1.2 * var(--ui-duration-slow, 320ms)) var(--ui-ease-out, ease) both;
  }
  [data-slot="extraction-review"] [data-exr-link-path][data-draw] {
    stroke-dasharray: 1;
    animation: exr-draw calc(1.2 * var(--ui-duration-slow, 320ms)) var(--ui-ease-out, ease) both;
  }
  [data-slot="extraction-review"] [data-exr-mark] i[data-exr-on] {
    animation: exr-pop calc(0.9 * var(--ui-duration-normal, 160ms)) var(--ui-ease-out, ease) both;
  }
  [data-slot="extraction-review"] .exr-swap { animation: exr-rise calc(1.1 * var(--ui-duration-normal, 160ms)) var(--ui-ease-out, ease) both; }
  [data-slot="extraction-review"] [data-exr-fresh] {
    animation: exr-fresh calc(2 * var(--ui-duration-slow, 320ms)) var(--ui-ease-out, ease) both;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="extraction-review"] .exr-skel { animation: none; }
  [data-slot="extraction-review"] .exr-quote { transition: none; }
}
@container exr (max-width: 479px) {
  [data-slot="extraction-review"] .exr-case-wrong,
  [data-slot="extraction-review"] .exr-avoided-word { display: none; }
  [data-slot="extraction-review"] .exr-case-row { gap: 6px; padding-inline: 6px; }
}
`;
