import { describe, expect, it } from "vitest";

import { KEYBOARD_SHORTCUTS, isShortcutsHelpKey, isTypingTarget } from "./keyboard-shortcuts";

const el = (tagName: string, isContentEditable = false) =>
  ({ tagName, isContentEditable }) as unknown as EventTarget;

const key = (k: string, target: EventTarget | null = el("BODY"), mods = {}) => ({
  key: k,
  metaKey: false,
  ctrlKey: false,
  altKey: false,
  target,
  ...mods,
});

describe("isTypingTarget", () => {
  it("detects form fields and editable elements", () => {
    expect(isTypingTarget(el("INPUT"))).toBe(true);
    expect(isTypingTarget(el("TEXTAREA"))).toBe(true);
    expect(isTypingTarget(el("SELECT"))).toBe(true);
    expect(isTypingTarget(el("DIV", true))).toBe(true);
  });

  it("ignores non-typing elements", () => {
    expect(isTypingTarget(el("BODY"))).toBe(false);
    expect(isTypingTarget(el("BUTTON"))).toBe(false);
    expect(isTypingTarget(null)).toBe(false);
  });
});

describe("isShortcutsHelpKey", () => {
  it("opens on '?' outside of inputs", () => {
    expect(isShortcutsHelpKey(key("?"))).toBe(true);
  });

  it("does not open while typing", () => {
    expect(isShortcutsHelpKey(key("?", el("INPUT")))).toBe(false);
    expect(isShortcutsHelpKey(key("?", el("TEXTAREA")))).toBe(false);
  });

  it("does not open for other keys or modifier combos", () => {
    expect(isShortcutsHelpKey(key("/"))).toBe(false);
    expect(isShortcutsHelpKey(key("r"))).toBe(false);
    expect(isShortcutsHelpKey(key("?", el("BODY"), { ctrlKey: true }))).toBe(false);
    expect(isShortcutsHelpKey(key("?", el("BODY"), { metaKey: true }))).toBe(false);
  });
});

describe("KEYBOARD_SHORTCUTS", () => {
  it("lists R, A, F, S and ?", () => {
    const keys = KEYBOARD_SHORTCUTS.map((s) => s.keys);
    for (const k of ["R", "A", "F", "S", "?"]) expect(keys).toContain(k);
  });
});