import { describe, expect, it } from "vitest";
import { effectiveStatuses } from "./changelog-status";

describe("changelog release tags", () => {
  const now = new Date(2026, 11, 12);

  it("keeps existing single-tag entries supported", () => {
    expect(effectiveStatuses({ version: "5.0.0", status: "bug-fix" }, now))
      .toEqual(["bug-fix"]);
  });

  it("supports multiple tags including Depreciated without duplicates", () => {
    expect(effectiveStatuses({ version: "5.0.0", status: ["bug-fix", "depreciated", "bug-fix"] }, now))
      .toEqual(["bug-fix", "depreciated"]);
  });

  it.each([
    [new Date(2026, 5, 28), "open-beta"],
    [new Date(2026, 5, 29), "rc"],
    [new Date(2026, 6, 1), "stable"],
  ] as const)("preserves the 3.3.0 rollout and additional tags on %s", (date, status) => {
    expect(effectiveStatuses({ version: "3.3.0", status: ["open-beta", "security"] }, date))
      .toEqual([status, "security"]);
  });
});