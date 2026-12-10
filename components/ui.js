// Shared class names, so every screen uses the same look.

const buttonBase =
  "inline-flex h-11 items-center justify-center gap-2 rounded-sm border border-edge px-4 text-[15px] font-extrabold shadow-sm transition active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50";

export const ui = {
  buttonBase,
  button: `${buttonBase} bg-yellow text-[#111] hover:brightness-95`,
  buttonSecondary: `${buttonBase} bg-surface text-ink hover:bg-surface-2`,
  input:
    "h-11 w-full rounded-sm border border-edge-strong bg-field px-3 text-[15px] text-ink placeholder:text-ink-4",
  label: "text-xs font-semibold text-ink-3",
  card: "rounded-xl border border-edge bg-surface shadow-md",
  badge:
    "inline-flex items-center rounded-full border border-edge px-2.5 py-1 text-[13px] font-bold leading-none text-[#111]",
  h1: "text-[42px] font-extrabold leading-[0.95] tracking-[-0.04em] sm:text-[56px]",
  h2: "text-2xl font-extrabold leading-none tracking-[-0.03em]",
  h3: "text-[21px] font-extrabold leading-none tracking-[-0.025em]",
  error:
    "rounded-sm border border-danger/30 bg-danger-soft px-3 py-2 text-sm font-semibold text-danger",
};
