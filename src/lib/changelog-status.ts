export type StatusId =
  | "revamp" | "major" | "minor" | "patch" | "emergency"
  | "pre-release" | "pre-alpha" | "alpha" | "open-beta" | "closed-beta"
  | "rc" | "stable" | "lts" | "lts-patch" | "eol"
  | "security" | "bug-fix" | "build-hotfix" | "lts-minor-addition"
  | "depreciated" | "coming" | "beta-update"
  | "feature" | "enhancement" | "performance" | "accessibility" | "design"
  | "mobile" | "desktop" | "navigation" | "personalization" | "theme"
  | "ai" | "hailey" | "alerts" | "forecast" | "radar" | "maps"
  | "spotter" | "great-lakes" | "winter-sports" | "notifications"
  | "privacy" | "authentication" | "reliability" | "data-quality"
  | "integration" | "compatibility" | "maintenance" | "refactor"
  | "documentation" | "dependency-update" | "rollback" | "restored";

export function effectiveStatuses(
  entry: { version: string; status: StatusId | StatusId[] },
  now: Date,
): StatusId[] {
  const statuses = Array.isArray(entry.status) ? entry.status : [entry.status];
  if (entry.version !== "3.3.0") return [...new Set(statuses)];

  const scheduled: StatusId = now >= new Date(2026, 6, 1)
    ? "stable"
    : now >= new Date(2026, 5, 29) ? "rc" : "open-beta";
  const rolloutStatuses: StatusId[] = ["open-beta", "rc", "stable"];
  return [...new Set([
    scheduled,
    ...statuses.filter((status) => !rolloutStatuses.includes(status)),
  ])];
}
