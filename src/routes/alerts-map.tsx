import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, AlertTriangle, Search, X } from "lucide-react";
import { getMichiganAlerts } from "@/lib/weather-api";
import { MichiganAlertMap } from "@/components/MichiganAlertMap";
import { buildCountyAlertsFromNWS, buildPolygonsFromNWS, buildCountyAlertsFromShared } from "@/lib/alert-map-data";
import { useSharedAlerts } from "@/lib/alerts-store";
import {
  ALERT_MAP_FILTERS,
  matchesAlertControls,
  matchesAlertMapFilter,
  type AlertMapFilter,
  type AlertSource,
} from "@/lib/alert-map-filter";

export const Route = createFileRoute("/alerts-map")({
  head: () => ({
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
      { title: "Active Alerts Map — MIWeather" },
      { name: "description", content: "Live Michigan county map shaded by every active NWS watch, warning, and advisory." },
      { property: "og:title", content: "Michigan Active Alerts Map" },
      { property: "og:description", content: "Statewide map shaded by every active NWS alert." },
    ],
  }),
  component: AlertsMapPage,
});

type AlertListItem = {
  id: string;
  title: string;
  areas: string;
  source: AlertSource;
};

const SOURCE_LABELS: Record<AlertSource, string> = {
  nws: "National Weather Service",
  mwa: "MWA Issued",
  network: "EAS / MWA Network",
};

function AlertsMapPage() {
  const [filter, setFilter] = useState<AlertMapFilter>("all");
  const [query, setQuery] = useState("");
  const alerts = useQuery({
    queryKey: ["mi-alerts-map"],
    queryFn: getMichiganAlerts,
    refetchInterval: 60_000,
  });
  const { alerts: shared } = useSharedAlerts();
  const nwsCounty = alerts.data ? buildCountyAlertsFromNWS(alerts.data) : [];
  const sharedCounty = buildCountyAlertsFromShared(shared);
  const allCountyData = [...nwsCounty, ...sharedCounty];
  const allPolygons = alerts.data ? buildPolygonsFromNWS(alerts.data) : [];

  const allAlerts: AlertListItem[] = [
    ...shared.filter((a) => a.kind !== "weather").map((a) => ({
      id: a.id,
      title: a.custom_name ?? a.headline,
      areas: a.areas.join("; "),
      source: "network" as const,
    })),
    ...shared.filter((a) => a.kind === "weather").map((a) => ({
      id: a.id,
      title: a.custom_name ?? a.headline,
      areas: a.areas.join("; "),
      source: "mwa" as const,
    })),
    ...(alerts.data ?? []).map((a) => ({
      id: a.id,
      title: a.properties.event,
      areas: a.properties.areaDesc ?? "",
      source: "nws" as const,
    })),
  ];

  const filterCounts = Object.fromEntries(
    ALERT_MAP_FILTERS.map((item) => [
      item.id,
      allAlerts.filter((alert) => matchesAlertMapFilter({ ...alert, event: alert.title }, item.id)).length,
    ]),
  ) as Record<AlertMapFilter, number>;

const visibleAlerts = allAlerts.filter((alert) =>
  matchesAlertControls({ ...alert, event: alert.title }, filter, query),
);
  const countyData = allCountyData.filter((alert) =>
    matchesAlertControls({ event: alert.event, areas: alert.county }, filter, query),
  );
  const polys = allPolygons.filter((polygon) =>
    matchesAlertControls({ event: polygon.event, areas: polygon.areaDesc, source: "nws" }, filter, query),
  );
  const controlsActive = filter !== "all" || query.trim().length > 0;

  const clearControls = () => {
    setFilter("all");
    setQuery("");
  };

  return (
    <ToolShell
      icon={<AlertTriangle className="h-5 w-5" />}
      eyebrow="Tool · Live"
      title="Statewide alerts map"
      blurb="Every active NWS alert plus MWA-issued alerts for Michigan, shaded onto county and polygon geometry with corresponding NWS colors."
    >
      <section aria-label="Alert filters" className="glass rounded-xl p-3 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <label htmlFor="alert-map-search" className="sr-only">Search active alerts by name or area</label>
          <input
            id="alert-map-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search alerts or areas…"
            className="h-10 w-full rounded-lg border border-border bg-background pl-10 pr-10 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear alert search"
              className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter alerts by type">
          {ALERT_MAP_FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors ${
                filter === item.id
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-border bg-background text-muted-foreground hover:border-accent/50 hover:text-foreground"
              }`}
            >
              {item.label}
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${filter === item.id ? "bg-background/20" : "bg-muted"}`}>
                {filterCounts[item.id]}
              </span>
            </button>
          ))}
        </div>
      </section>

      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6">
        <div className="space-y-3">
          <MichiganAlertMap alertsByCounty={countyData} polygons={polys} width={620} height={680} />
          <AlertLegend />
        </div>
        <div className="space-y-3">
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-display text-2xl">Active alerts ({visibleAlerts.length})</h2>
            {controlsActive && (
              <button type="button" onClick={clearControls} className="shrink-0 text-xs font-medium text-accent hover:underline">
                Clear filters
              </button>
            )}
          </div>
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-muted-foreground">
            {controlsActive ? `${allAlerts.length} total · ` : ""}Auto-refresh · every 60s
          </p>
          <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1" aria-live="polite">
            {visibleAlerts.map((alert) => (
              <article key={`${alert.source}-${alert.id}`} className="glass rounded-lg border border-border p-3">
                <div className="text-[10px] font-mono uppercase tracking-wider text-accent">
                  {SOURCE_LABELS[alert.source]}
                </div>
                <h3 className="mt-1 text-sm font-medium">{alert.title}</h3>
                <p className="mt-1 text-[11px] text-muted-foreground line-clamp-2">{alert.areas || "Michigan"}</p>
              </article>
            ))}
            {visibleAlerts.length === 0 && (
              <div className="rounded-lg border border-dashed border-border p-6 text-center">
                <p className="text-sm font-medium">No alerts match these controls.</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {allAlerts.length === 0 ? "There are no active alerts statewide." : "Try another alert type or search area."}
                </p>
                {controlsActive && allAlerts.length > 0 && (
                  <button type="button" onClick={clearControls} className="mt-3 text-xs font-medium text-accent hover:underline">
                    Show all alerts
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolShell>
  );
}

const LEGEND_ITEMS: { label: string; swatch: string; desc: string }[] = [
  { label: "Extreme / Emergency", swatch: "bg-severe", desc: "Tornado Emergency, Flash Flood Emergency, Blizzard — take shelter now." },
  { label: "Warning", swatch: "bg-warning", desc: "Hazard is imminent or occurring in the alerted area." },
  { label: "Watch", swatch: "bg-watch", desc: "Conditions are favorable for the hazard to develop — stay aware." },
  { label: "Advisory", swatch: "bg-advisory", desc: "Less serious than a warning but still worth planning around." },
  { label: "Statement / Special", swatch: "bg-statement", desc: "Informational updates, SPS, or non-precipitation advisories." },
  { label: "MWA Issued", swatch: "bg-amber-alert", desc: "Weather alerts issued from the MWA Command console." },
  { label: "EAS / Network", swatch: "bg-accent", desc: "Emergency Alert System or MWA Network broadcast (not weather)." },
];

function AlertLegend() {
  return (
    <div className="glass rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-display tracking-wider text-[11px] uppercase text-muted-foreground">Alert legend</h3>
        <span className="text-[10px] font-mono text-muted-foreground">Hover a swatch for details</span>
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
        {LEGEND_ITEMS.map((it) => (
          <li key={it.label} className="flex items-start gap-2 text-xs" title={it.desc}>
            <span className={`mt-0.5 h-3 w-3 rounded-sm shrink-0 ${it.swatch}`} aria-hidden />
            <div className="min-w-0">
              <div className="font-medium">{it.label}</div>
              <div className="text-[11px] text-muted-foreground leading-snug">{it.desc}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ToolShell({ icon, eyebrow, title, blurb, children }: {
  icon: React.ReactNode; eyebrow: string; title: string; blurb: string; children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen relative z-10">
      <header className="border-b border-border/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-accent">
            <ArrowLeft className="w-4 h-4" /> Back to MWA
          </Link>
          <span className="text-[10px] uppercase tracking-[0.32em] text-muted-foreground font-mono inline-flex items-center gap-2">
            {icon} {eyebrow}
          </span>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div>
          <h1 className="font-display text-5xl md:text-6xl leading-[0.95] text-aurora">{title}</h1>
          <p className="mt-4 text-base text-muted-foreground max-w-2xl">{blurb}</p>
          <div className="hairline mt-8" />
        </div>
        {children}
      </main>
    </div>
  );
}
