export const ALERT_MAP_FILTERS = [
  { id: "all", label: "All" },
  { id: "warnings", label: "Warnings" },
  { id: "watches", label: "Watches" },
  { id: "advisories", label: "Advisories" },
  { id: "marine", label: "Marine" },
  { id: "network", label: "EAS & Network" },
] as const;

export type AlertMapFilter = (typeof ALERT_MAP_FILTERS)[number]["id"];
export type AlertSource = "nws" | "mwa" | "network";

interface AlertFilterFields {
  event: string;
  areas?: string;
  source?: AlertSource;
}

export function matchesAlertMapFilter(
  alert: AlertFilterFields,
  filter: AlertMapFilter,
): boolean {
  if (filter === "all") return true;

  const event = alert.event.toLowerCase();
  const areas = alert.areas?.toLowerCase() ?? "";

  switch (filter) {
    case "warnings":
      return /warning|emergency/.test(event);
    case "watches":
      return /\bwatch\b/.test(event);
    case "advisories":
      return /advisory|outlook|forecast|statement|special weather/.test(event);
    case "marine":
      return (
        /marine|gale|small craft|lakeshore|beach hazards|rip current|high surf/.test(event) ||
        /lake (superior|michigan|huron|erie)|saginaw bay|st\. clair/.test(areas)
      );
    case "network":
      return alert.source === "network" || /eas alert|miweather network/.test(event);
  }
}

export function matchesAlertSearch(alert: AlertFilterFields, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return `${alert.event} ${alert.areas ?? ""}`.toLowerCase().includes(normalized);
}

export function matchesAlertControls(
  alert: AlertFilterFields,
  filter: AlertMapFilter,
  query: string,
): boolean {
  return matchesAlertMapFilter(alert, filter) && matchesAlertSearch(alert, query);
}
