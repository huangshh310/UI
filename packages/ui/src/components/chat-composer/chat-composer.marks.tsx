const blue = "oklch(from var(--ui-info,var(--primary)) 0.7 0.17 250)";

export function ComposerFolderMark() {
  return (
    <svg aria-hidden viewBox="0 0 20 20" width="20" height="20" fill={blue}>
      <path d="M2.5 4.7A2.7 2.7 0 0 1 5.2 2H8l2.4 2.6h4.4a2.7 2.7 0 0 1 2.7 2.7v6h-15Z" />
      <path
        fill="oklch(from var(--ui-info,var(--primary)) 0.8 0.14 225)"
        d="M1.2 11.2Q.8 9 3 9h14q2.2 0 1.8 2.2l-.8 4q-.5 2.8-3.6 2.8H5.6q-3.1 0-3.6-2.8Z"
      />
    </svg>
  );
}
