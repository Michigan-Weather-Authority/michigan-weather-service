export type KeyboardShortcut = {
  /** Key shown to the user, e.g. "R" or "?" */
  keys: string;
  description: string;
  /** Where the shortcut works */
  scope: "Home page" | "Anywhere";
};

export const KEYBOARD_SHORTCUTS: KeyboardShortcut[] = [
  { keys: "R", description: "Open Satellite", scope: "Home page" },
  { keys: "A", description: "Open Active Alerts map", scope: "Home page" },
  { keys: "F", description: "Open Forecasts", scope: "Home page" },
  { keys: "S", description: "Open Settings", scope: "Home page" },
  { keys: "/", description: "Open the Changelog", scope: "Home page" },
  { keys: "?", description: "Show this list of keyboard shortcuts", scope: "Anywhere" },
];

/**
 * True when a keypress happened while the user is typing (input, textarea,
 * select or a content-editable element), so global shortcuts should be ignored.
 */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (!target || typeof (target as HTMLElement).tagName !== "string") return false;
  const el = target as HTMLElement;
  if (el.isContentEditable) return true;
  return /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
}

/** True when this keydown should open the keyboard shortcuts cheatsheet. */
export function isShortcutsHelpKey(
  e: Pick<KeyboardEvent, "key" | "metaKey" | "ctrlKey" | "altKey" | "target">,
): boolean {
  if (e.key !== "?") return false;
  if (e.metaKey || e.ctrlKey || e.altKey) return false;
  return !isTypingTarget(e.target);
}