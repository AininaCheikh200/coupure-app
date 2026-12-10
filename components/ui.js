// Shared class names, so every screen uses the same look.

const buttonBase =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-edge px-4 py-2 text-sm font-bold motion-safe:transition-colors disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-ink-3";

export const ui = {
  buttonBase,
  button: `${buttonBase} border-transparent bg-ink text-surface hover:bg-ink-2`,
  buttonSecondary: `${buttonBase} bg-surface text-ink hover:bg-surface-2`,
  input:
    "h-11 w-full min-w-0 rounded-lg border border-edge-strong bg-field px-3 text-base text-ink placeholder:text-ink-4 disabled:bg-surface-2 disabled:text-ink-3",
  label: "text-sm font-semibold text-ink-2",
  card: "rounded-xl border border-edge bg-surface shadow-sm",
  badge:
    "inline-flex items-center gap-1.5 rounded-full border border-edge px-2.5 py-1 text-xs font-bold leading-tight text-ink",
  h1: "max-w-[19ch] text-[clamp(1.95rem,6.5vw,3.65rem)] font-extrabold leading-[1.02] tracking-[-0.065em]",
  h2: "text-sm font-extrabold leading-tight tracking-[-0.035em] sm:text-base",
  h3: "text-xl font-extrabold leading-tight tracking-[-0.035em]",
  error:
    "rounded-sm border border-danger/30 bg-danger-soft px-3 py-2 text-sm font-semibold text-danger",
};
