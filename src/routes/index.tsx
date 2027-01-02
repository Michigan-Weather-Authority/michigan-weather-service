import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle, MapPin, Radio, RefreshCw, Search, Wind, Droplets,
  Thermometer, Sunrise, Eye, Gauge, Megaphone, ListOrdered,
  Sun, Activity, UserCircle2, FileText, LogIn, Sunset, Cloud,
  Bell, BellOff, ShieldAlert, Smartphone, Settings2, Mountain,
  BookOpen, FlaskConical, Sparkles, Crosshair, ChevronRight, Newspaper,
} from "lucide-react";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { MICHIGAN_CITIES, type MichiganCity } from "@/lib/michigan-cities";
import { getZipValidationError } from "@/lib/zip-validation";
import { findCityByZip, parseZipSearchParam } from "@/lib/zip-url";
import { useGeolocation, nearestMichiganCity } from "@/lib/use-geolocation";

import { getCityWeather, getMichiganAlerts, getExtraStats } from "@/lib/weather-api";
import {
  aqiCategory,
  uvCategory,
  type NWSAlert,
  type ExtraStats,
} from "@/lib/weather-api";
import { useSharedAlerts, type SharedAlert } from "@/lib/alerts-store";
import { getAlertType } from "@/lib/nws-alert-types";
import { getEasType, MWA_NETWORK_TYPE } from "@/lib/eas-alert-types";
import { MICHIGAN_COUNTIES } from "@/lib/michigan-counties";
import { colorForEvent, isLightColor } from "@/lib/nws-colors";
import { RadarPanel } from "@/components/RadarPanel";
import { HourlyMeteogram } from "@/components/HourlyMeteogram";
import { AlertHistoryPanel } from "@/components/AlertHistoryPanel";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import { IosInstallBanner } from "@/components/IosInstallBanner";
import { InstallAppButton } from "@/components/InstallAppButton";
import { MiWeatherLogo } from "@/components/MiWeatherLogo";
import { WeatherBriefing } from "@/components/WeatherBriefing";
import { MobileMenu } from "@/components/MobileMenu";
import { MoonPhase } from "@/components/MoonPhase";
import { RoleDashboard } from "@/components/RoleDashboard";
import { PowerOutageRoadOverlay } from "@/components/PowerOutageRoadOverlay";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { zip?: number } => ({
    zip: parseZipSearchParam(search.zip),
  }),
  head: () => ({
    meta: [
      { title: "MIWeather â€” Live Forecasts & Alerts" },
      { name: "description", content: "Live weather, forecasts, alerts, air quality, and UV for every city in Michigan from the MIWeather." },
      { property: "og:title", content: "MIWeather" },
      { property: "og:description", content: "Live weather, forecasts, and alerts for every city in Michigan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HomePage,
});

type AlertEntry =
  | { kind: "shared"; alert: SharedAlert }
  | { kind: "nws"; alert: NWSAlert };

function severityFromEvent(event: string) {
  const e = event.toLowerCase();
  if (e.includes("tornado") || e.includes("flash flood") || e.includes("blizzard")) return "bg-severe text-white";
  if (e.includes("warning")) return "bg-warning text-white";
  if (e.includes("watch")) return "bg-watch text-black";
  if (e.includes("advisory")) return "bg-advisory text-black";
  return "bg-statement text-white";
}

function severityFromShared(a: SharedAlert) {
  if (a.severity === "extreme") return "bg-severe text-white";
  if (a.category === "warning") return "bg-warning text-white";
  if (a.category === "watch") return "bg-watch text-black";
  if (a.category === "advisory") return "bg-advisory text-black";
  return "bg-statement text-white";
}

function alertTitle(entry: AlertEntry): string {
  if (entry.kind === "shared") {
    const id = entry.alert.type_id;
    if (id) {
      const t = getAlertType(id) ?? getEasType(id);
      if (t) return t.name;
    }
    return entry.alert.custom_name ?? "Alert";
  }
  return entry.alert.properties.event;
}

const SEV_RANK: Record<string, number> = { extreme: 4, severe: 3, moderate: 2, minor: 1 };
function entrySevRank(e: AlertEntry): number {
  if (e.kind === "shared") return SEV_RANK[e.alert.severity] ?? 0;
  const s = (e.alert.properties.severity ?? "").toLowerCase();
  return SEV_RANK[s] ?? (e.alert.properties.event.toLowerCase().includes("warning") ? 3 : 2);
}

function entryEventName(e: AlertEntry): string {
  if (e.kind === "shared") {
    const id = e.alert.type_id;
    if (id) {
      const t = getAlertType(id) ?? getEasType(id);
      if (t) return t.name;
    }
    return e.alert.custom_name ?? "Alert";
  }
  return e.alert.properties.event;
}

function entryCounties(e: AlertEntry): Array<{ county: string; partial: boolean }> {
  const raw = e.kind === "shared" ? e.alert.areas.join("; ") : e.alert.properties.areaDesc;
  const text = raw.toLowerCase();
  if (e.kind === "shared" && e.alert.areas.some((a) => a.toLowerCase() === "statewide")) {
    return MICHIGAN_COUNTIES.map((c) => ({ county: c, partial: false }));
  }
  const segments = raw.split(/;|,/).map((s) => s.trim().toLowerCase()).filter(Boolean);
  const partialKeywords = /(portion|portions of|part of|northern|southern|eastern|western|northeast|northwest|southeast|southwest|north central|south central|central)/;
  const found = new Map<string, boolean>();
  for (const c of MICHIGAN_COUNTIES) {
    const cl = c.toLowerCase();
    let matched = false;
    let partial = false;
    for (const seg of segments) {
      if (seg.includes(cl)) {
        matched = true;
        if (partialKeywords.test(seg)) partial = true;
      }
    }
    if (!matched && text.includes(cl)) {
      matched = true;
      const idx = text.indexOf(cl);
      const window = text.slice(Math.max(0, idx - 40), idx);
      if (partialKeywords.test(window)) partial = true;
    }
    if (matched) {
      const prev = found.get(c);
      found.set(c, prev === false ? false : partial);
    }
  }
  return Array.from(found.entries()).map(([county, partial]) => ({ county, partial }));
}

function buildCountyAlerts(entries: AlertEntry[]) {
  const out: Array<{ county: string; event: string; rank: number; partial: boolean }> = [];
  for (const e of entries) {
    const ev = entryEventName(e);
    const rank = entrySevRank(e);
    for (const c of entryCounties(e)) out.push({ county: c.county, event: ev, rank, partial: c.partial });
  }
  return out;
}

function buildAlertPolygons(entries: AlertEntry[]) {
  const out: Array<{ event: string; rank: number; geometry: any; areaDesc?: string }> = [];
  for (const e of entries) {
    if (e.kind !== "nws") continue;
    const g = (e.alert as any).geometry;
    if (!g || (g.type !== "Polygon" && g.type !== "MultiPolygon")) continue;
    out.push({
      event: entryEventName(e),
      rank: entrySevRank(e),
      geometry: g,
      areaDesc: e.alert.properties.areaDesc,
    });
  }
  return out;
}

function useClock() {
  const [t, setT] = useState<string>("");
  useEffect(() => {
    const tick = () => setT(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return t;
}

function useAuthUser() {
  const [user, setUser] = useState<{ id: string; email?: string | null } | null>(null);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user ? { id: data.user.id, email: data.user.email } : null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ? { id: session.user.id, email: session.user.email } : null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);
  return user;
}

type NotifyCategory = "warning" | "watch" | "advisory" | "statement";
type NotifySeverity = "extreme" | "severe" | "moderate" | "minor";
interface NotifyPrefs {
  notify_alerts: boolean;
  notify_forecast: boolean;
  notify_hourly_forecast: boolean;
  notify_marine: boolean;
  notify_eas: boolean;
  notify_only_my_area: boolean;
  notify_categories: NotifyCategory[];
  notify_event_types: string[];
  min_severity: NotifySeverity;
  work_city?: string | null;
  work_county?: string | null;
}

const LS_CITY = "mwa.home.city";

function HomePage() {
  const user = useAuthUser();
  useEffect(() => {
    const map: Record<string, string> = { r: "/satellite", a: "/alerts-map", f: "/forecasts", s: "/settings", "/": "/changelog" };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.metaKey || e.ctrlKey || e.altKey || (t && (t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName)))) return;
      const to = map[e.key.toLowerCase()];
      if (to) { e.preventDefault(); window.location.assign(to); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const { isAdmin } = useIsAdmin();

  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/" });
  // A valid ?zip= link (e.g. /?zip=48381) wins over the saved city and profile home ZIP.
  const [zipFromUrl] = useState(() => findCityByZip(search.zip));
  const [city, setCity] = useState<MichiganCity>(zipFromUrl ?? MICHIGAN_CITIES[0]);
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (zipFromUrl) return;
    // Remove an invalid or out-of-state ?zip= so the URL doesn't point at the wrong place.
    if (new URLSearchParams(window.location.search).has("zip")) {
      navigate({
        search: (prev) => ({ ...prev, zip: undefined }),
        replace: true,
        resetScroll: false,
      });
    }
    try {
      const raw = localStorage.getItem(LS_CITY);
      if (raw) {
        const saved = JSON.parse(raw) as MichiganCity;
        if (saved?.zip) setCity(saved);
      }
    } catch {}
  }, [navigate, zipFromUrl]);

  const [prefs, setPrefs] = useState<NotifyPrefs | null>(null);
  useEffect(() => {
    if (!user) { setPrefs(null); return; }
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("home_zip, home_city, home_lat, home_lon, work_zip, work_city, notify_alerts, notify_forecast, notify_hourly_forecast, notify_marine, notify_eas, notify_only_my_area, notify_categories, notify_event_types, min_severity")
        .eq("id", user.id)
        .maybeSingle();
      if (cancelled || !data) return;
      const d = data as any;
      if (d.home_zip && !zipFromUrl) {
        const match = MICHIGAN_CITIES.find((c) => c.zip === d.home_zip);
        if (match) setCity(match);
      }
      const workMatch = d.work_zip ? MICHIGAN_CITIES.find((c) => c.zip === d.work_zip) : null;
      setPrefs({
        notify_alerts: !!d.notify_alerts,
        notify_forecast: !!d.notify_forecast,
        notify_hourly_forecast: !!d.notify_hourly_forecast,
        notify_marine: !!d.notify_marine,
        notify_eas: d.notify_eas ?? true,
        notify_only_my_area: d.notify_only_my_area ?? true,
        notify_categories: d.notify_categories ?? ["warning", "watch", "advisory", "statement"],
        notify_event_types: d.notify_event_types ?? [],
        min_severity: d.min_severity ?? "moderate",
        work_city: workMatch?.name ?? d.work_city ?? null,
        work_county: workMatch?.county ?? null,
      });
    })();
    return () => { cancelled = true; };
  }, [user, zipFromUrl]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try { localStorage.setItem(LS_CITY, JSON.stringify(city)); } catch {}
  }, [city]);

  // Keep ?zip= in sync with the selected city, without reloading the page.
  // Compare with the previous city (not a "first run" flag) so StrictMode's double effect run is a no-op.
  const syncedCity = useRef(city);
  useEffect(() => {
    if (syncedCity.current === city) return;
    syncedCity.current = city;
    const zip = Number(city.zip);
    if (search.zip === zip) return;
    navigate({ search: (prev) => ({ ...prev, zip }), replace: true, resetScroll: false });
  }, [city, search.zip, navigate]);

  const weather = useQuery({
    queryKey: ["weather", city.lat, city.lon],
    queryFn: () => getCityWeather(city.lat, city.lon),
    staleTime: 5 * 60 * 1000,
    refetchInterval: 10 * 60 * 1000,
  });

  const extra = useQuery({
    queryKey: ["extra", city.lat, city.lon],
    queryFn: () => getExtraStats(city.lat, city.lon),
    staleTime: 10 * 60 * 1000,
    refetchInterval: 15 * 60 * 1000,
  });

  const nwsAlerts = useQuery({
    queryKey: ["mi-alerts"],
    queryFn: getMichiganAlerts,
    staleTime: 60 * 1000,
    refetchInterval: 2 * 60 * 1000,
  });

  const clock = useClock();
  const { alerts: shared } = useSharedAlerts();

  const allAlerts: AlertEntry[] = useMemo(
    () => [
      ...shared.map((a) => ({ kind: "shared" as const, alert: a })),
      ...(nwsAlerts.data ?? []).map((a) => ({ kind: "nws" as const, alert: a })),
    ].sort((a, b) => entrySevRank(b) - entrySevRank(a)),
    [shared, nwsAlerts.data],
  );

  const weatherAlerts = useMemo(
    () => allAlerts.filter((a) => a.kind === "nws" || (a.kind === "shared" && (a.alert.kind ?? "weather") === "weather")),
    [allAlerts],
  );
  const easAlerts = useMemo(
    () => allAlerts.filter((a) => a.kind === "shared" && (a.alert.kind === "eas" || a.alert.kind === "mwa-network")),
    [allAlerts],
  );

  useAlertNotifications(allAlerts, city, prefs);
  useForecastNotifications(city, weather.data, prefs);

  const cityAlerts = useMemo(
    () => allAlerts.filter((a) => entryMatchesArea(a, city)),
    [allAlerts, city],
  );

  const current = weather.data?.hourly.properties.periods[0];
  const today = weather.data?.forecast.properties.periods[0];

  return (
    <div className="min-h-screen weather-home bg-[#070B14] text-slate-100 selection:bg-sky-500/30 selection:text-sky-200 relative overflow-x-hidden">
      {/* Ambient Atmospheric Glow */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-sky-600/15 blur-[120px]" />
        <div className="absolute top-1/3 -right-40 h-[600px] w-[600px] rounded-full bg-indigo-600/10 blur-[140px]" />
        <div className="absolute -bottom-40 left-1/3 h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-[130px]" />
      </div>

      {/* Header â€” Floating Glass Bar */}
      <header className="weather-header sticky top-0 z-50 px-3 sm:px-6 pt-[calc(env(safe-area-inset-top,0px)+12px)] pb-2">
        <div className="max-w-[1440px] mx-auto rounded-2xl border border-white/10 bg-[#0D1322]/75 backdrop-blur-2xl shadow-2xl shadow-black/40 px-4 py-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <Link to="/" className="flex min-w-0 items-center gap-3 min-h-11 py-1">
            <MiWeatherLogo size="lg" />
          </Link>
          <nav className="flex items-center gap-1 sm:gap-2 shrink-0">
            <Link to="/tools" className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-slate-300 hover:text-sky-400 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl px-3 min-h-10 transition" aria-label="Tools">
              <Radio className="h-4 w-4 text-sky-400" /> <span className="hidden md:inline">Tools</span>
            </Link>
            <Link to="/tools" className="sm:hidden inline-flex items-center justify-center text-slate-300 hover:text-sky-400 min-h-11 min-w-11" aria-label="Tools">
              <Radio className="h-5 w-5" />
            </Link>
            <Link to="/forecasts" className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-slate-300 hover:text-sky-400 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl px-3 min-h-10 transition" aria-label="Forecasts">
              <FileText className="h-4 w-4 text-sky-400" /> <span className="hidden md:inline">Forecasts</span>
            </Link>
            <Link to="/forecasts" className="sm:hidden inline-flex items-center justify-center text-slate-300 hover:text-sky-400 min-h-11 min-w-11" aria-label="Forecasts">
              <FileText className="h-5 w-5" />
            </Link>
            {isAdmin && (
              <>
                <Link to="/command" className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-rose-300 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 rounded-xl px-3 min-h-10 transition" aria-label="Command">
                  <ShieldAlert className="h-4 w-4" /> <span className="hidden md:inline">Command</span>
                </Link>
                <Link to="/command" className="sm:hidden inline-flex items-center justify-center text-rose-400 hover:opacity-80 min-h-11 min-w-11" aria-label="Command">
                  <ShieldAlert className="h-5 w-5" />
                </Link>
              </>
            )}
            <InstallAppButton />
            <NotifyToggle />
            <MobileMenu />

            {user ? (
              <Link to="/settings" className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-sky-300 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl min-h-10 min-w-10 px-3 justify-center transition" aria-label="Account">
                <UserCircle2 className="h-4 w-4" /> <span className="hidden md:inline">Account</span>
              </Link>
            ) : (
              <Link to="/auth" className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-slate-950 font-semibold bg-sky-400 hover:bg-sky-300 rounded-xl min-h-10 min-w-10 px-3.5 justify-center transition shadow-lg shadow-sky-500/20" aria-label="Sign in">
                <LogIn className="h-4 w-4" /> <span className="hidden md:inline">Sign in</span>
              </Link>
            )}
            <div className="hidden xl:flex items-center gap-2 text-xs text-slate-300 font-mono shrink-0 bg-white/5 border border-white/5 rounded-xl px-3 min-h-10">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span suppressHydrationWarning>{clock || "--:--"} ET</span>
            </div>
          </nav>
        </div>
      </header>

      {/* Vertical Glass Sidebar (Works directly with your existing .weather-rail CSS) */}
      <aside
        className="weather-rail flex flex-col gap-1.5 border-r border-white/10 bg-[#0D1322]/75 backdrop-blur-xl px-3 py-4 text-sm overflow-y-auto"
        aria-label="Weather navigation"
      >
        <span className="text-xs font-mono uppercase tracking-[0.2em] text-sky-400 font-semibold px-2.5 pb-2 mb-1 border-b border-white/10">
          MIWeather / LIVE
        </span>

        <Link to="/" aria-current="page" className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium bg-sky-500/20 text-sky-300 border border-sky-400/30 transition">
          <Sun className="h-4 w-4 shrink-0" /> Overview
        </Link>
                <Link to="/develop" className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition">
          <Cloud className="h-4 w-4 shrink-0" /> For Developers
        </Link>
        <Link to="/contributors" className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition">
          <Cloud className="h-4 w-4 shrink-0" /> Contributors and Staff
        </Link>
        <Link to="/ai" className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition">
          <Sparkles className="h-4 w-4 shrink-0 text-sky-400" /> MIWeather Assistant
        </Link>
        <Link to="/alerts-map" className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" /> Active alerts
        </Link>
        <Link to="/forecasts" className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition">
          <FileText className="h-4 w-4 shrink-0" /> Forecasts
        </Link>
        <Link to="/satellite" className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition">
          <Eye className="h-4 w-4 shrink-0" /> Satellite
        </Link>
        <Link to="/great-lakes" className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition">
          <Droplets className="h-4 w-4 shrink-0 text-cyan-400" /> Great Lakes
        </Link>
        <Link to="/snow" className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition">
          <Cloud className="h-4 w-4 shrink-0" /> Snow day
        </Link>
        <Link to="/snow-report" className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition">
          <Mountain className="h-4 w-4 shrink-0" /> Ski hub
        </Link>
        <Link to="/aviation" className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition">
          <Wind className="h-4 w-4 shrink-0" /> Aviation
        </Link>
        <Link to="/tools" className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition">
          <Radio className="h-4 w-4 shrink-0" /> Weather tools
        </Link>
        <Link to="/mobile" className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition">
          <Smartphone className="h-4 w-4 shrink-0" /> iOS + Android
        </Link>
        <Link to="/settings" className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition">
          <Settings2 className="h-4 w-4 shrink-0" /> Settings
        </Link>
        <Link to="/status" className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition">
          <Activity className="h-4 w-4 shrink-0 text-emerald-400" /> Status
        </Link>
        <Link to="/news" className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition">
          <Newspaper className="h-4 w-4 shrink-0" /> News
        </Link>
        <Link to="/security" className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition">
          <ShieldAlert className="h-4 w-4 shrink-0" /> Security
        </Link>
        <Link to="/docs" className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition">
          <BookOpen className="h-4 w-4 shrink-0" /> Docs &amp; Help
        </Link>
        <Link to="/beta" className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition">
          <FlaskConical className="h-4 w-4 shrink-0" /> Beta program
        </Link>

        <div className="mt-auto border-t border-white/10 pt-4 px-2 text-[11px] text-slate-400 leading-relaxed">
          Shortcuts:{" "}
          <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-slate-200 font-mono text-[10px]">R</kbd> satellite Â·{" "}
          <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-slate-200 font-mono text-[10px]">A</kbd> alerts Â·{" "}
          <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-slate-200 font-mono text-[10px]">F</kbd> forecasts Â·{" "}
          <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-slate-200 font-mono text-[10px]">S</kbd> settings
        </div>
      </aside>

      <div className="relative z-30">
        <TickerBar entries={weatherAlerts} city={city} />
        {easAlerts.length > 0 && <EasTickerBar entries={easAlerts} />}
        <IosInstallBanner />
      </div>

      {/* Hero alert banner for current city */}
      {cityAlerts.length > 0 && (
        <section className="relative z-20 max-w-[1440px] mx-auto px-3 sm:px-6 pt-4">
          <div className="rounded-2xl border border-rose-500/40 bg-rose-950/30 backdrop-blur-xl p-3 space-y-2 shadow-xl shadow-rose-950/20">
            {cityAlerts.slice(0, 2).map((a, i) => (
              <AlertCard key={i} entry={a} />
            ))}
            {cityAlerts.length > 2 && (
              <AllAlertsDialog entries={cityAlerts} label={`+${cityAlerts.length - 2} more for ${city.name}`} />
            )}
          </div>
        </section>
      )}

      <main className="weather-layout relative z-10 max-w-[1440px] mx-auto px-3 sm:px-6 py-6 space-y-6">
        {/* Top control row */}
        <div className="weather-location grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
          <div className="min-w-0">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-sky-400">LOCAL CONDITIONS</p>
            <h2 className="font-display text-4xl md:text-5xl font-bold leading-tight truncate text-white">
              {city.name}<span className="text-sky-400/80 text-xl ml-2 font-normal">MI</span>
            </h2>
            <p className="text-xs text-slate-400 font-mono truncate mt-0.5">
              ZIP {city.zip} Â· {city.county} County Â· {MICHIGAN_CITIES.length.toLocaleString()} MI ZIPs indexed
            </p>
          </div>
          <div className="flex items-center gap-2">
            <CitySearch city={city} onPick={setCity} />
            <Button
              variant="outline"
              size="sm"
              onClick={() => { weather.refetch(); extra.refetch(); nwsAlerts.refetch(); }}
              disabled={weather.isFetching}
              className="h-10 rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-slate-200 px-4"
            >
              <RefreshCw className={cn("h-3.5 w-3.5 mr-1.5 text-sky-400", weather.isFetching && "animate-spin")} />
              <span className="text-xs">{weather.isFetching ? "Updating" : "Refresh"}</span>
            </Button>
          </div>
        </div>

        {weather.isLoading && <div className="weather-summary"><LoadingPanel /></div>}
        {weather.isError && (
          <div className="weather-summary rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5 text-sm text-rose-200">
            Unable to reach NWS data feed. Try refreshing in a moment.
          </div>
        )}

        {current && today && weather.data && (
          <>
            {/* Current + extras Bento grid */}
            <div className="weather-summary grid lg:grid-cols-12 gap-5">
              <div className="current-conditions lg:col-span-7 min-w-0 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#131C31]/90 via-[#0E1628]/90 to-[#0B101D]/90 backdrop-blur-xl p-6 sm:p-8 shadow-2xl flex flex-col justify-between">
                <div className="relative pb-6 grid grid-cols-[auto_minmax(0,1fr)] gap-5 items-center">
                  <div className="p-2 rounded-2xl bg-white/5 border border-white/10">
                    <img
                      src={current.icon.replace("size=medium", "size=large")}
                      alt={current.shortForecast}
                      className="h-20 w-20 md:h-24 md:w-24 rounded-xl shrink-0"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-7xl md:text-8xl font-bold leading-none text-white tracking-tight">
                        {Math.round(current.temperature)}Â°
                      </span>
                      <span className="text-lg text-sky-400 font-mono">{current.temperatureUnit}</span>
                    </div>
                    <p className="mt-1 text-base font-semibold text-sky-200 truncate">{current.shortForecast}</p>
                    <p className="text-xs text-slate-400 line-clamp-2 mt-0.5">{today.detailedForecast}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 pt-6 border-t border-white/10 text-xs">
                  <FeelsLikeMetric
                    tempF={current.temperature}
                    humidity={current.relativeHumidity?.value ?? null}
                    windSpeedStr={current.windSpeed}
                  />
                  <Metric icon={Wind} label="Wind" value={`${current.windDirection} ${current.windSpeed}`} />
                  <Metric icon={Droplets} label="Humidity" value={current.relativeHumidity?.value != null ? `${Math.round(current.relativeHumidity.value)}%` : "â€”"} />
                  <Metric icon={Thermometer} label="Dew Point" value={current.dewpoint?.value != null ? `${Math.round((current.dewpoint.value * 9) / 5 + 32)}Â°F` : "â€”"} />
                  <Metric icon={Gauge} label="Precip" value={current.probabilityOfPrecipitation?.value != null ? `${current.probabilityOfPrecipitation.value}%` : "0%"} />
                </div>
              </div>

              <div className="lg:col-span-5 rounded-3xl border border-white/10 bg-[#0E1526]/80 backdrop-blur-xl p-6 shadow-2xl">
                <ExtraStatsPanel data={extra.data} loading={extra.isLoading} />
              </div>
            </div>

            <section className="weather-personal min-w-0 rounded-3xl border border-white/10 bg-[#0E1526]/80 backdrop-blur-xl p-6 shadow-xl space-y-5">
              <div className="flex items-center gap-3">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.8)]" />
                <h2 className="font-display text-2xl font-bold text-white">Your daily outlook</h2>
              </div>
              <RoleDashboard
                currentTemp={current?.temperature ?? 60}
                windSpeed={parseInt(current?.windSpeed ?? "0") || 0}
                precipProb={current?.probabilityOfPrecipitation?.value}
                hourlyPeriods={weather.data.hourly.properties.periods}
                cityName={city.name}
              />
              <WeatherBriefing city={city.name} periods={weather.data.hourly.properties.periods} alertCount={nwsAlerts.isSuccess ? cityAlerts.length : null} />
              <MoonPhase />
            </section>

            {/* Live Michigan Power Outage & Road Conditions Overlay */}
            <div className="min-w-0 rounded-3xl border border-white/10 bg-[#0E1526]/80 backdrop-blur-xl p-5 shadow-xl">
              <PowerOutageRoadOverlay />
            </div>

            {/* Radar */}
            <div className="weather-radar min-w-0 rounded-3xl border border-white/10 bg-[#0E1526]/80 backdrop-blur-xl p-4 sm:p-5 shadow-xl">
              <RadarPanel />
            </div>

            {/* Tool shortcuts â€” full pages live under /tools */}
            <section className="weather-tools min-w-0 space-y-4">
              <div className="flex items-end justify-between gap-3 flex-wrap">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-sky-400">Modules</p>
                  <h2 className="font-display text-2xl font-bold text-white">Explore</h2>
                </div>
                <Link to="/tools" className="inline-flex items-center gap-1 text-xs font-mono uppercase tracking-[0.2em] text-sky-400 hover:underline">
                  See all <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                <ToolCard to="/great-lakes" icon={Droplets} label="Great Lakes" blurb="Marine conditions." />
                <ToolCard to="/snow" icon={Cloud} label="Snow day" blurb="School closure estimate." />
                <ToolCard to="/snow-report" icon={Mountain} label="Ski Hub" blurb="Base depth & powder." badge="New" />
                <ToolCard to="/alerts-map"    icon={AlertTriangle}    label="Alerts Map"     blurb="Counties shaded live." badge="Live" />
                <ToolCard to="/outlook"       icon={Cloud}            label="Severe Outlook" blurb="SPC Days 1â€“8." />
                <ToolCard to="/lightning"     icon={Activity}         label="Lightning"      blurb="Real-time strikes." badge="Live" />
                <ToolCard to="/satellite"     icon={Eye}              label="Satellite"      blurb="GOES-19 over MI." badge="Live" />
                <ToolCard to="/storm-reports" icon={ListOrdered}      label="Storm Reports"  blurb="Today / yesterday." />
                <ToolCard to="/mesoscale"     icon={Cloud}            label="Mesoscale"      blurb="SPC short-fuse MDs." badge="New" />
                <ToolCard to="/tropical"      icon={Activity}         label="Tropical"       blurb="NHC active systems." badge="New" />
                <ToolCard to="/climate"       icon={Eye}              label="Climate"        blurb="Records & rolling stats." badge="New" />
                <ToolCard to="/webcams"       icon={Eye}              label="Webcams"        blurb="Live cams across MI." badge="New" />
                <ToolCard to="/forecasts"     icon={FileText}         label="Forecasts"      blurb="Raw NWS products." />
                <ToolCard to="/changelog"     icon={Megaphone}        label="Changelog"      blurb="What's new." />
                <ToolCard to="/tools"         icon={Radio}            label="All tools"      blurb="Hub of everything." />
              </div>
              <Button asChild variant="outline" className="w-full mt-2 rounded-2xl border-white/10 bg-white/5 hover:bg-white/10 h-11">
                <Link to="/mobile"><Smartphone className="h-4 w-4 mr-2 text-sky-400" /> iOS + Android Â· Coming soon</Link>
              </Button>
            </section>

            {/* Hourly meteogram */}
            <div className="weather-trend min-w-0 rounded-3xl border border-white/10 bg-[#0E1526]/80 backdrop-blur-xl p-5 shadow-xl">
              <HourlyMeteogram periods={weather.data.hourly.properties.periods} hours={36} />
            </div>

            {/* Hourly + Extended */}
            <div className="weather-forecast grid md:grid-cols-[1fr_360px] gap-5 min-w-0">
              <div className="rounded-3xl border border-white/10 bg-[#0E1526]/80 backdrop-blur-xl p-5 shadow-xl min-w-0">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display tracking-wider text-xs uppercase font-semibold text-slate-300">
                    Next 12 Hours
                  </h3>
                  <Sunrise className="h-4 w-4 text-amber-400" />
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {weather.data.hourly.properties.periods.slice(0, 12).map((p) => (
                    <div key={p.number} className="flex-none w-[74px] text-center rounded-2xl bg-white/5 border border-white/5 py-2.5 px-1.5 hover:bg-white/10 transition">
                      <p className="text-[10px] font-mono text-slate-400">
                        {new Date(p.startTime).toLocaleTimeString([], { hour: "numeric" })}
                      </p>
                      <img src={p.icon} alt="" className="h-8 w-8 mx-auto my-1" />
                      <p className="font-display font-bold text-base text-white">{Math.round(p.temperature)}Â°</p>
                      <p className={cn("text-[10px] font-mono", p.probabilityOfPrecipitation?.value ? "text-sky-400" : "text-transparent")}>
                        {p.probabilityOfPrecipitation?.value ? `${p.probabilityOfPrecipitation.value}%` : "Â·"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-[#0E1526]/80 backdrop-blur-xl p-5 shadow-xl">
                <h3 className="font-display tracking-wider text-xs uppercase font-semibold text-slate-300 mb-3">
                  7-Day Outlook
                </h3>
                <div className="divide-y divide-white/5">
                  {weather.data.forecast.properties.periods.slice(0, 7).map((p) => (
                    <div key={p.number} className="flex items-center gap-3 py-2">
                      <div className="w-16 text-xs font-medium text-slate-200 truncate">{p.name}</div>
                      <img src={p.icon} alt="" className="h-7 w-7 rounded-md shrink-0 bg-white/5" />
                      <div className="flex-1 text-xs text-slate-400 truncate min-w-0">{p.shortForecast}</div>
                      <div className={cn("font-display text-sm font-bold shrink-0 px-2 py-0.5 rounded-lg", p.isDaytime ? "bg-amber-500/10 text-amber-300" : "bg-sky-500/10 text-sky-300")}>
                        {Math.round(p.temperature)}Â°
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="weather-history min-w-0 rounded-3xl border border-white/10 bg-[#0E1526]/80 backdrop-blur-xl p-5 shadow-xl">
              <AlertHistoryPanel />
            </div>

            <div className="weather-source flex flex-wrap items-center justify-center gap-3 text-[10px] font-mono uppercase tracking-wider text-slate-400 pt-2">
              <Eye className="h-3.5 w-3.5" />
              NOAA / NWS Â· Open-Meteo Â· Updated{" "}
              <span suppressHydrationWarning>
                {new Date(weather.data.forecast.properties.updated).toLocaleTimeString()}
              </span>
              <span className="text-white/15">|</span>
              <span>{allAlerts.length} active MI alerts (land + Great Lakes marine)</span>
              <span className="text-white/15">|</span>
              <Link to="/forecasts" className="text-sky-400 hover:underline">Read NWS text products â†’</Link>
            </div>
          </>
        )}
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-[#090D18]/90 backdrop-blur-xl mt-10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="flex items-center gap-2 flex-wrap">
              Â© MIWeather Â· Part of Michigan Weather Authority. Unofficial Â· NWS + Open-Meteo.
            </span>
            {/* Hyperping Status Badge Widget */}
            <div id="hyperping-badge"></div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" className="text-sky-400 hover:underline" onClick={async () => { const url = window.location.href; try { if (navigator.share) await navigator.share({ title: "MIWeather", url }); else { await navigator.clipboard.writeText(url); alert("Link copied"); } } catch {} }}>Share</button>
            <button type="button" className="text-sky-400 hover:underline" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Back to top</button>
            <Link to="/changelog" className="text-sky-400 hover:underline">
              Changelog
            </Link>
            <a
              href="https://miweather.hyperping.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-400 hover:underline"
            >
              Status Page
            </a>
            <Link to="/mobile" className="text-sky-400 hover:underline">iOS + Android</Link>
            <Link to="/privacy" className="text-sky-400 hover:underline">Privacy</Link>
            <Link to="/terms" className="text-sky-400 hover:underline">Terms</Link>
            <Link to="/delete-account" className="text-sky-400 hover:underline">Delete account</Link>
            <span className="font-mono text-slate-300">MIWeather</span>
          </div>
        </div>
      </footer>
      <Toaster />
    </div>
  );
}

/* ---------------- City Search Popover ---------------- */

function CitySearch({ city, onPick }: { city: MichiganCity; onPick: (c: MichiganCity) => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const { request, loading, error } = useGeolocation();

  const useMyLocation = async () => {
    try {
      const fix = await request();
      const { city: nearest, miles } = nearestMichiganCity(fix);
      onPick(nearest);
      setOpen(false);
      setQ("");
      toast.success(`Snapped to ${nearest.name} (${miles.toFixed(1)} mi away)`);
    } catch {
      toast.error(error ?? "Couldn't get your location");
    }
  };

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return MICHIGAN_CITIES.slice(0, 25);
    return MICHIGAN_CITIES.filter((c) =>
      (c.name + " " + c.county + " " + c.zip).toLowerCase().includes(term),
    ).slice(0, 50);
  }, [q]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-10 rounded-xl border-white/10 bg-white/5 hover:bg-white/10 gap-2 font-mono text-xs text-white px-4">
          <MapPin className="h-3.5 w-3.5 text-sky-400" />
          <span className="truncate max-w-[180px]">{city.name}</span>
          <span className="text-slate-400 text-[10px]">{city.zip}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[340px] p-0 bg-[#0E1526] border-white/10 text-slate-100 rounded-2xl shadow-2xl" align="end">
        <div className="p-2.5 border-b border-white/10 space-y-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="w-full justify-start gap-2 h-9 font-mono text-xs bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-400/20 rounded-xl"
            onClick={useMyLocation}
            disabled={loading}
          >
            <Crosshair className={"h-3.5 w-3.5 text-sky-400 " + (loading ? "animate-pulse" : "")} />
            {loading ? "Locatingâ€¦" : "Use my location"}
          </Button>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <Input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search city, ZIP, or countyâ€¦"
              className="pl-8 h-9 text-sm bg-white/5 border-white/10 rounded-xl focus-visible:ring-0 shadow-none"
            />
          </div>
        </div>
        <div className="max-h-[320px] overflow-y-auto p-1.5">
          {results.map((c) => (
            <button
              key={c.zip}
              onClick={() => { onPick(c); setOpen(false); setQ(""); }}
              className={cn(
                "w-full text-left px-3 py-2 rounded-xl text-sm flex items-center justify-between transition-colors",
                city.zip === c.zip ? "bg-sky-500/20 text-sky-300" : "hover:bg-white/5 text-slate-200",
              )}
            >
              <span className="flex items-center gap-2 min-w-0">
                <MapPin className="h-3 w-3 opacity-60 shrink-0" />
                <span className="truncate">{c.name}</span>
                <span className="text-[10px] text-slate-400 truncate">{c.county}</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono shrink-0 ml-2">{c.zip}</span>
            </button>
          ))}
          {results.length === 0 && (
            <p
              className={
                getZipValidationError(q)
                  ? "text-xs text-red-600 dark:text-red-400 px-3 py-6 text-center"
                  : "text-xs text-slate-400 px-3 py-6 text-center"
              }
              role={getZipValidationError(q) ? "alert" : undefined}
            >
              {getZipValidationError(q) ?? "No matches."}
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/* ---------------- Extra stats panel ---------------- */

function ExtraStatsPanel({ data, loading }: { data: ExtraStats | undefined; loading: boolean }) {
  const aqi = aqiCategory(data?.aqi ?? null);
  const uv = uvCategory(data?.uvIndex ?? null);

  const aqiAlert = data?.aqi != null && data.aqi > 100
    ? { tone: "text-orange-400", title: "Unhealthy air quality" } : null;
  const uvAlert = data?.uvIndex != null && data.uvIndex >= 8
    ? { tone: "text-orange-400", title: "Very high UV â€” burn risk" } : null;
  const uvMaxAlert = data?.uvIndexMax != null && data.uvIndexMax >= 8
    ? { tone: "text-orange-400", title: "Very high UV today" } : null;
  const visAlert = data?.visibilityMi != null && data.visibilityMi < 1
    ? { tone: "text-amber-400", title: "Low visibility" } : null;
  const pressAlert =
    data?.pressureMb != null && data.pressureMb < 1000
      ? { tone: "text-sky-400", title: "Low pressure â€” stormy" }
      : data?.pressureMb != null && data.pressureMb > 1030
      ? { tone: "text-amber-400", title: "Unusually high pressure" }
      : null;

  return (
    <div className="air-conditions min-w-0 space-y-4 h-full flex flex-col justify-between">
      <div className="flex items-center gap-2">
        <Activity className="h-4 w-4 text-sky-400" />
        <h3 className="font-display tracking-wider text-xs uppercase font-semibold text-slate-300">
          Air & Sky Conditions
        </h3>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <BigStat
          label="Air Quality (US AQI)"
          value={data?.aqi != null ? Math.round(data.aqi) : "â€”"}
          chip={aqi.label}
          chipClass={aqi.color}
          loading={loading}
          alert={aqiAlert}
        />
        <BigStat
          label="UV Index"
          value={data?.uvIndex != null ? data.uvIndex.toFixed(1) : "â€”"}
          chip={uv.label}
          chipClass={uv.color}
          loading={loading}
          alert={uvAlert}
        />
      </div>
      <div className="grid grid-cols-2 gap-3 text-xs pt-2">
        <Metric icon={Eye} label="Visibility" value={data?.visibilityMi != null ? `${data.visibilityMi} mi` : "â€”"} alert={visAlert} />
        <Metric icon={Gauge} label="Pressure" value={data?.pressureMb != null ? `${data.pressureMb} mb` : "â€”"} alert={pressAlert} />
        <Metric icon={Cloud} label="Cloud" value={data?.cloudCover != null ? `${Math.round(data.cloudCover)}%` : "â€”"} />
        <Metric icon={Sun} label="UV Max" value={data?.uvIndexMax != null ? data.uvIndexMax.toFixed(1) : "â€”"} alert={uvMaxAlert} />
      </div>
      <div className="flex items-center justify-between text-xs font-mono text-slate-300 pt-3 border-t border-white/10">
        <span className="inline-flex items-center gap-1.5"><Sunrise className="h-4 w-4 text-amber-400" /> {data?.sunrise ? new Date(data.sunrise).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "â€”"}</span>
        <span className="inline-flex items-center gap-1.5"><Sunset className="h-4 w-4 text-orange-400" /> {data?.sunset ? new Date(data.sunset).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "â€”"}</span>
        {data?.pm25 != null && <span className="text-slate-400">PM2.5 {data.pm25.toFixed(1)}</span>}
      </div>
    </div>
  );
}

function BigStat({ label, value, chip, chipClass, loading, alert }: { label: string; value: string | number; chip: string; chipClass: string; loading: boolean; alert?: { tone: string; title: string } | null }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
      <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1">
        {label}
        {alert && <AlertTriangle className={cn("h-3 w-3", alert.tone)} aria-label={alert.title}><title>{alert.title}</title></AlertTriangle>}
      </p>
      <div className="flex items-end gap-2 mt-1">
        <span className={cn("font-display text-3xl font-bold leading-none text-white", loading && "opacity-30", alert && alert.tone)}>{loading ? "â€¦" : value}</span>
      </div>
      <span className={cn("inline-block mt-2 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full border", chipClass)}>{chip}</span>
    </div>
  );
}

/* ---------------- Notifications (in-tab; works on mobile while open) ---------------- */

const LS_NOTIFY = "mwa.notify.enabled";
const LS_NOTIFY_SEEN = "mwa.notify.seen";

function NotifyToggle() {
  const [mounted, setMounted] = useState(false);
  const [supported, setSupported] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setMounted(true);
    const sup = "Notification" in window;
    setSupported(sup);
    if (!sup) return;
    const stored = localStorage.getItem(LS_NOTIFY) === "1";
    setEnabled(stored && Notification.permission === "granted");
  }, []);

  if (!mounted || !supported) {
    return <span className="inline-block w-[68px] h-4" aria-hidden />;
  }

  const toggle = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (enabled) {
        localStorage.setItem(LS_NOTIFY, "0");
        setEnabled(false);
        try {
          const { unsubscribeFromPush } = await import("@/lib/push");
          await unsubscribeFromPush();
        } catch {}
        toast.message("Alert notifications turned off");
        return;
      }
      const perm = Notification.permission === "granted"
        ? "granted"
        : await Notification.requestPermission();
      if (perm !== "granted") {
        toast.error("Notifications were blocked by your browser");
        return;
      }
      localStorage.setItem(LS_NOTIFY, "1");
      setEnabled(true);

      let pushOk = false;
      try {
        const { subscribeToPush, pushSupported } = await import("@/lib/push");
        if (pushSupported()) {
          await subscribeToPush();
          pushOk = true;
        }
      } catch (err) {
        console.warn("[push] subscribe failed", err);
      }

      toast.success(
        pushOk
          ? "Push alerts on â€” you'll be notified even when the app is closed"
          : "Alerts on for this tab (background push unsupported on this browser)",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      onClick={toggle}
      disabled={busy}
      title={enabled ? "Disable alert notifications" : "Enable alert notifications"}
      aria-label={enabled ? "Disable alert notifications" : "Enable alert notifications"}
      className={cn(
        "inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider transition-colors min-h-10 min-w-10 px-3 justify-center rounded-xl border disabled:opacity-50",
        enabled ? "text-sky-300 bg-sky-500/20 border-sky-400/30" : "text-slate-300 bg-white/5 border-white/10 hover:bg-white/10",
      )}
    >
      {enabled ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
      <span className="hidden sm:inline">{enabled ? "Push on" : "Notify"}</span>
    </button>
  );
}

const SEV_RANK_LOCAL: Record<string, number> = { extreme: 4, severe: 3, moderate: 2, minor: 1 };

function entryCategory(e: AlertEntry): NotifyCategory {
  if (e.kind === "shared") {
    const c = e.alert.category;
    if (c === "warning" || c === "extreme") return "warning";
    if (c === "watch") return "watch";
    if (c === "advisory") return "advisory";
    return "statement";
  }
  const ev = e.alert.properties.event.toLowerCase();
  if (ev.includes("warning")) return "warning";
  if (ev.includes("watch")) return "watch";
  if (ev.includes("advisory")) return "advisory";
  return "statement";
}

function entrySeverity(e: AlertEntry): NotifySeverity {
  if (e.kind === "shared") return e.alert.severity;
  const s = (e.alert.properties.severity ?? "").toLowerCase();
  if (s === "extreme" || s === "severe" || s === "moderate" || s === "minor") return s;
  return e.alert.properties.event.toLowerCase().includes("warning") ? "severe" : "moderate";
}

function matchesPlace(e: AlertEntry, name: string, county: string): boolean {
  const n = name.toLowerCase(), c = county.toLowerCase();
  if (e.kind === "shared") {
    return e.alert.areas.some(
      (x) => x.toLowerCase() === "statewide" || x.toLowerCase().includes(n) || x.toLowerCase().includes(c),
    );
  }
  const desc = e.alert.properties.areaDesc.toLowerCase();
  return desc.includes(c) || desc.includes(n);
}

function entryMatchesArea(e: AlertEntry, city: MichiganCity, work?: { name?: string | null; county?: string | null } | null): boolean {
  if (matchesPlace(e, city.name, city.county)) return true;
  if (work?.name && work?.county && matchesPlace(e, work.name, work.county)) return true;
  return false;
}

function entryIsMarine(e: AlertEntry): boolean {
  const text = e.kind === "shared"
    ? `${e.alert.areas.join(" ")} ${e.alert.headline}`.toLowerCase()
    : `${e.alert.properties.areaDesc} ${e.alert.properties.event}`.toLowerCase();
  return /marine|lake (huron|michigan|superior|erie|ontario)|gale|small craft|beach hazard/.test(text);
}

function useAlertNotifications(entries: AlertEntry[], city: MichiganCity, prefs: NotifyPrefs | null) {
  const initialized = useRef(false);
  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (localStorage.getItem(LS_NOTIFY) !== "1" || Notification.permission !== "granted") return;

    const seen: string[] = JSON.parse(localStorage.getItem(LS_NOTIFY_SEEN) || "[]");
    const seenSet = new Set(seen);

    const ids = entries.map((e) => e.kind === "shared" ? `s:${e.alert.id}` : `n:${e.alert.properties.id}`);

    if (!initialized.current) {
      initialized.current = true;
      localStorage.setItem(LS_NOTIFY_SEEN, JSON.stringify(ids.slice(0, 200)));
      return;
    }

    const p: NotifyPrefs = prefs ?? {
      notify_alerts: true,
      notify_forecast: false,
      notify_hourly_forecast: false,
      notify_marine: true,
      notify_eas: true,
      notify_only_my_area: true,
      notify_categories: ["warning", "watch", "advisory", "statement"],
      notify_event_types: [],
      min_severity: "minor",
    };

    if (!p.notify_alerts) return;
    const minRank = SEV_RANK_LOCAL[p.min_severity] ?? 1;
    const typeSet = new Set(p.notify_event_types.map((t) => t.toLowerCase()));

    (async () => {
      const reg = "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration() : null;
      for (let i = 0; i < entries.length; i++) {
        const id = ids[i];
        if (seenSet.has(id)) continue;
        const e = entries[i];
        const isEas = e.kind === "shared" && (e.alert.kind === "eas" || e.alert.kind === "mwa-network");

        if (isEas) {
          if (!p.notify_eas) { seenSet.add(id); continue; }
        } else {
          const marine = entryIsMarine(e);
          if (marine && !p.notify_marine) { seenSet.add(id); continue; }
          if (p.notify_only_my_area && !entryMatchesArea(e, city, { name: p.work_city, county: p.work_county })) { seenSet.add(id); continue; }
          if (!p.notify_categories.includes(entryCategory(e))) { seenSet.add(id); continue; }
          if ((SEV_RANK_LOCAL[entrySeverity(e)] ?? 0) < minRank) { seenSet.add(id); continue; }
          const title = e.kind === "shared" ? alertTitle(e) : e.alert.properties.event;
          if (typeSet.size > 0 && !typeSet.has(title.toLowerCase())) { seenSet.add(id); continue; }
        }

        const title = e.kind === "shared" ? alertTitle(e) : e.alert.properties.event;
        const body = e.kind === "shared"
          ? `${e.alert.areas.join(", ")} â€” ${e.alert.headline}`
          : `${e.alert.properties.areaDesc}`;
        try {
          const prefix = isEas ? "ðŸš¨" : "âš ";
          if (reg) reg.showNotification(`${prefix} ${title}`, { body, tag: id, data: { url: "/" } });
          else new Notification(`${prefix} ${title}`, { body, tag: id });
        } catch {}
        seenSet.add(id);
      }
      localStorage.setItem(LS_NOTIFY_SEEN, JSON.stringify(Array.from(seenSet).slice(-300)));
    })();
  }, [entries, city, prefs]);
}

/* ---------------- Forecast notifications (daily + hourly) ---------------- */

const LS_FORECAST_DAILY = "mwa.notify.forecast.daily";
const LS_FORECAST_HOURLY = "mwa.notify.forecast.hourly";

type WeatherBundle = ReturnType<typeof Object> & {
  forecast: { properties: { periods: Array<{ name: string; temperature: number; shortForecast: string; detailedForecast: string }> } };
  hourly: { properties: { periods: Array<{ startTime: string; temperature: number; shortForecast: string; probabilityOfPrecipitation?: { value: number | null } }> } };
};

function useForecastNotifications(city: MichiganCity, weather: WeatherBundle | undefined, prefs: NotifyPrefs | null) {
  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window) || !weather || !prefs) return;
    if (Notification.permission !== "granted") return;
    if (!prefs.notify_forecast && !prefs.notify_hourly_forecast) return;

    const send = async (title: string, body: string, tag: string) => {
      try {
        const reg = "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration() : null;
        if (reg) reg.showNotification(title, { body, tag, data: { url: "/" } });
        else new Notification(title, { body, tag });
      } catch {}
    };

    const tick = () => {
      const now = new Date();
      if (prefs.notify_forecast && now.getHours() === 7) {
        const key = `${city.zip}:${now.toISOString().slice(0, 10)}`;
        if (localStorage.getItem(LS_FORECAST_DAILY) !== key) {
          const today = weather.forecast.properties.periods[0];
          if (today) {
            send(
              `Today in ${city.name}`,
              `${today.name}: ${today.shortForecast}, ${Math.round(today.temperature)}Â°. ${today.detailedForecast.slice(0, 140)}`,
              `mwa-daily-${key}`,
            );
            localStorage.setItem(LS_FORECAST_DAILY, key);
          }
        }
      }
      if (prefs.notify_hourly_forecast && now.getMinutes() < 5) {
        const key = `${city.zip}:${now.toISOString().slice(0, 13)}`;
        if (localStorage.getItem(LS_FORECAST_HOURLY) !== key) {
          const nextHour = weather.hourly.properties.periods[1] ?? weather.hourly.properties.periods[0];
          if (nextHour) {
            const pop = nextHour.probabilityOfPrecipitation?.value;
            send(
              `Next hour Â· ${city.name}`,
              `${nextHour.shortForecast}, ${Math.round(nextHour.temperature)}Â°${pop ? ` Â· ${pop}% precip` : ""}`,
              `mwa-hourly-${key}`,
            );
            localStorage.setItem(LS_FORECAST_HOURLY, key);
          }
        }
      }
    };

    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, [city, weather, prefs]);
}

/* ---------------- EAS / Emergency ticker (separate from weather) ---------------- */

function EasTickerBar({ entries }: { entries: AlertEntry[] }) {
  const items = entries.map((e) => {
    if (e.kind === "shared") {
      const isNetwork = e.alert.kind === "mwa-network";
      return {
        title: alertTitle(e),
        meta: `${e.alert.areas.join(", ")} â€” ${e.alert.headline}`,
        isNetwork,
      };
    }
    return { title: "", meta: "", isNetwork: false };
  });

  const hasNetwork = items.some((i) => i.isNetwork);
  const tierBg = hasNetwork && items.every((i) => i.isNetwork)
    ? "bg-sky-600 text-white border-sky-500"
    : "bg-amber-500 text-black border-amber-400";
  const label = items.every((i) => i.isNetwork) ? "MIWEATHER NETWORK" : "EAS / EMERGENCY";

  const doubled = [...items, ...items, ...items];

  return (
    <div className="border-y border-white/10 bg-[#0D1322]/90 overflow-hidden">
      <div className="flex items-stretch max-w-[100vw]">
        <div className={cn("flex-none px-4 grid place-items-center text-[11px] font-mono font-bold uppercase tracking-wider gap-1.5 border-r", tierBg)}>
          <span className="flex items-center gap-1.5">
            <Megaphone className="h-3.5 w-3.5 animate-pulse" /> {label} Â· {entries.length}
          </span>
        </div>
        <div className="overflow-hidden flex-1 min-w-0 group bg-amber-500/5">
          <div className="ticker-fast whitespace-nowrap flex gap-8 py-2 group-hover:[animation-play-state:paused]">
            {doubled.map((t, i) => (
              <span key={i} className="text-xs font-display tracking-wider font-semibold uppercase flex items-center gap-2">
                <span className={cn("font-bold", t.isNetwork ? "text-sky-400" : "text-amber-400")}>
                  {t.isNetwork ? "ðŸ“¡" : "ðŸš¨"} {t.title}
                </span>
                <span className="text-slate-400 normal-case font-sans font-normal tracking-normal">â€” {t.meta}</span>
              </span>
            ))}
          </div>
        </div>
        <AllAlertsDialog entries={entries} label={`Read EAS (${entries.length})`} tickerStyle />
      </div>
    </div>
  );
}

/* ---------------- Ticker (shows ALL alerts now) ---------------- */

function TickerBar({ entries, city }: { entries: AlertEntry[]; city?: MichiganCity }) {
  const items = entries.map((e) => {
    if (e.kind === "shared") {
      return {
        title: alertTitle(e),
        meta: `${e.alert.areas.join(", ")} â€” ${e.alert.headline}`,
        rank: entrySevRank(e),
      };
    }
    return {
      title: e.alert.properties.event,
      meta: e.alert.properties.areaDesc,
      rank: entrySevRank(e),
    };
  });

  const topRank = items.reduce((m, i) => Math.max(m, i.rank), 0);
  const tierLabel = topRank >= 4 ? "EXTREME" : topRank === 3 ? "SEVERE" : topRank === 2 ? "MODERATE" : topRank === 1 ? "MINOR" : "ALL CLEAR";
  const tierBg =
    topRank >= 4 ? "bg-rose-600 text-white border-rose-500" :
    topRank === 3 ? "bg-red-600 text-white border-red-500" :
    topRank === 2 ? "bg-amber-400 text-black border-amber-300" :
    topRank === 1 ? "bg-yellow-300 text-black border-yellow-200" :
    "bg-emerald-500 text-slate-950 border-emerald-400";

  const display = items.length ? items : [{ title: "ALL CLEAR", meta: "No active alerts across Michigan", rank: 0 }];
  const doubled = [...display, ...display, ...display];

  return (
    <div className="border-y border-white/10 bg-[#0B101D]/90 overflow-hidden">
      <div className="flex items-stretch max-w-[100vw]">
        <div className={cn("flex-none px-4 grid place-items-center text-[11px] font-mono font-bold uppercase tracking-wider gap-1.5 border-r", tierBg)}>
          <span className="flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 animate-pulse" /> {tierLabel} Â· {items.length}
          </span>
        </div>
        <div className={cn("overflow-hidden flex-1 min-w-0 group", topRank >= 3 ? "bg-rose-500/5" : topRank === 2 ? "bg-amber-500/5" : topRank === 1 ? "bg-yellow-500/5" : "bg-emerald-500/5")}>
          <div className="ticker-fast whitespace-nowrap flex gap-8 py-2 group-hover:[animation-play-state:paused]">
            {doubled.map((t, i) => {
              const c =
                t.rank >= 4 ? "text-rose-400" :
                t.rank === 3 ? "text-red-400" :
                t.rank === 2 ? "text-amber-300" :
                t.rank === 1 ? "text-yellow-300" :
                "text-emerald-400";
              return (
                <span key={i} className="text-xs font-display tracking-wider font-semibold uppercase flex items-center gap-2">
                  <span className={cn("font-bold", c)}>âš¡ {t.title}</span>
                  <span className="text-slate-400 normal-case font-sans font-normal tracking-normal">â€” {t.meta}</span>
                </span>
              );
            })}
          </div>
        </div>
        <AllAlertsDialog entries={entries} label={`Read all (${entries.length})`} tickerStyle city={city} />
      </div>
    </div>
  );
}

function AllAlertsDialog({ entries, label, tickerStyle, city }: { entries: AlertEntry[]; label: string; tickerStyle?: boolean; full?: boolean; city?: MichiganCity }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          className={cn(
            "inline-flex items-center gap-1.5 font-mono uppercase tracking-wider transition-colors",
            tickerStyle
              ? "relative z-10 flex-none bg-white/5 text-slate-200 hover:bg-white/10 border-l border-white/10 px-4 text-[11px] font-bold min-h-11 min-w-11 justify-center"
              : "text-sky-400 hover:text-sky-300 text-xs min-h-11 px-2",
          )}
        >
          <ListOrdered className="h-4 w-4" />
          <span className="hidden sm:inline">{label}</span>
          <span className="sm:hidden">All ({entries.length})</span>
        </button>
      </DialogTrigger>

      <DialogContent className="max-w-3xl bg-[#0E1526] border-white/10 text-slate-100 max-h-[85vh] overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display tracking-wider text-2xl flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-amber-400" />
            All Active Alerts ({entries.length})
          </DialogTitle>
        </DialogHeader>
        {entries.length === 0 ? (
          <p className="text-sm text-slate-400 py-10 text-center">No active alerts in Michigan right now.</p>
        ) : (
          <GroupedAlerts entries={entries} city={city} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function alertCategory(entry: AlertEntry): "warning" | "watch" | "advisory" | "statement" {
  if (entry.kind === "shared") {
    const c = entry.alert.category;
    if (c === "warning" || c === "extreme") return "warning";
    if (c === "watch") return "watch";
    if (c === "advisory") return "advisory";
    return "statement";
  }
  const e = entry.alert.properties.event.toLowerCase();
  if (e.includes("warning")) return "warning";
  if (e.includes("watch")) return "watch";
  if (e.includes("advisory")) return "advisory";
  return "statement";
}

const GROUP_ORDER: Array<{ key: "warning" | "watch" | "advisory" | "statement"; label: string; color: string }> = [
  { key: "warning", label: "Warnings", color: "text-red-300 border-red-500/40 bg-red-500/10" },
  { key: "watch", label: "Watches", color: "text-amber-300 border-amber-500/40 bg-amber-500/10" },
  { key: "advisory", label: "Advisories", color: "text-yellow-300 border-yellow-500/40 bg-yellow-500/10" },
  { key: "statement", label: "Statements", color: "text-sky-300 border-sky-500/40 bg-sky-500/10" },
];

function GroupedAlerts({ entries, city }: { entries: AlertEntry[]; city?: MichiganCity }) {
  const groups = useMemo(() => {
    const m: Record<string, AlertEntry[]> = { warning: [], watch: [], advisory: [], statement: [] };
    for (const e of entries) m[alertCategory(e)].push(e);
    if (city) {
      for (const k of Object.keys(m)) {
        m[k].sort((a, b) => {
          const al = entryMatchesArea(a, city) ? 0 : 1;
          const bl = entryMatchesArea(b, city) ? 0 : 1;
          return al - bl;
        });
      }
    }
    return m;
  }, [entries, city]);

  return (
    <div className="space-y-5">
      {GROUP_ORDER.map((g) => {
        const list = groups[g.key];
        if (!list.length) return null;
        const localCount = city ? list.filter((e) => entryMatchesArea(e, city)).length : 0;
        return (
          <section key={g.key} className="space-y-2">
            <div className={cn("flex items-center justify-between rounded-xl border px-3 py-1.5", g.color)}>
              <h3 className="font-display tracking-wider uppercase text-xs font-bold">{g.label}</h3>
              <span className="text-[10px] font-mono opacity-80">
                {localCount > 0 ? `${localCount} for ${city!.name} Â· ` : ""}{list.length} active
              </span>
            </div>
            <div className="space-y-3">
              {list.map((e, i) => (
                <div key={i} className="relative">
                  {city && entryMatchesArea(e, city) && (
                    <span className="absolute -top-2 left-3 z-10 text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full border border-sky-400/60 bg-[#0E1526] text-sky-300">
                      Your area
                    </span>
                  )}
                  <FullAlert entry={e} />
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function FullAlert({ entry }: { entry: AlertEntry }) {
  const eventName = entryEventName(entry);
  const bg = colorForEvent(eventName);
  const fg = isLightColor(bg) ? "#000" : "#fff";
  if (entry.kind === "shared") {
    const a = entry.alert;
    const t = a.type_id ? (getAlertType(a.type_id) ?? getEasType(a.type_id)) : undefined;
    const fallbackName = a.kind === "eas" ? "EAS Alert" : a.kind === "mwa-network" ? "MIWeather Network Notification" : a.kind === "outlook" ? "Outlook" : a.kind === "forecast" ? "Forecast" : "Weather Alert";
    return (
      <div className="rounded-xl border border-white/10 bg-white/5 overflow-hidden">
        <div className="px-4 py-2 flex items-center justify-between" style={{ backgroundColor: bg, color: fg }}>
          <div className="flex items-center gap-2 font-display uppercase tracking-wider text-sm font-bold">
            <AlertTriangle className="h-4 w-4" />
            {t?.name ?? a.custom_name ?? fallbackName}
            <Badge variant="outline" className="border-current/40 text-[10px]" style={{ color: fg, borderColor: fg }}>MIWeather Issued</Badge>
          </div>
          <span className="text-[10px] font-mono">until {new Date(a.expires_at).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}</span>
        </div>
        <div className="p-4 space-y-2">
          <p className="font-semibold text-white">{a.headline}</p>
          <p className="text-sm text-slate-300 whitespace-pre-wrap">{a.description}</p>
          {a.instruction && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
              <p className="text-[10px] font-mono uppercase tracking-wider text-amber-300 mb-1">Precautionary / Preparedness Actions</p>
              <p className="whitespace-pre-wrap">{a.instruction}</p>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400 pt-1">
            <span>Areas: {a.areas.join(", ")}</span>
            <span>Issued by {a.issuer} Â· {new Date(a.issued_at).toLocaleString()}</span>
          </div>
        </div>
      </div>
    );
  }
  const p = entry.alert.properties;
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 overflow-hidden">
      <div className="px-4 py-2 flex items-center justify-between" style={{ backgroundColor: bg, color: fg }}>
        <div className="flex items-center gap-2 font-display uppercase tracking-wider text-sm font-bold">
          <AlertTriangle className="h-4 w-4" />
          {p.event}
          <Badge variant="outline" className="text-[10px]" style={{ color: fg, borderColor: fg }}>NWS</Badge>
        </div>
        <span className="text-[10px] font-mono">until {new Date(p.expires).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}</span>
      </div>
      <div className="p-4 space-y-2">
        <p className="font-semibold text-white">{p.headline}</p>
        <p className="text-sm text-slate-300 whitespace-pre-wrap">{p.description}</p>
        {p.instruction && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm whitespace-pre-wrap">{p.instruction}</div>
        )}
        <div className="text-[10px] font-mono text-slate-400 pt-1">Areas: {p.areaDesc} Â· Issued by {p.senderName}</div>
      </div>
    </div>
  );
}

function AlertCard({ entry }: { entry: AlertEntry }) {
  if (entry.kind === "shared") {
    const a = entry.alert;
    const t = a.type_id ? (getAlertType(a.type_id) ?? getEasType(a.type_id)) : undefined;
    const fallbackName = a.kind === "eas" ? "EAS Alert" : a.kind === "mwa-network" ? "MIWeather Network Notification" : a.kind === "outlook" ? "Outlook" : a.kind === "forecast" ? "Forecast" : "Weather Alert";
    return (
      <div className={cn("rounded-xl p-3.5 flex items-start gap-3", severityFromShared(a))}>
        <AlertTriangle className="h-5 w-5 flex-none mt-0.5" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-display font-bold uppercase tracking-wider text-sm">{t?.name ?? a.custom_name ?? fallbackName}</span>
            <Badge variant="outline" className="text-[10px] border-current/40">MWA</Badge>
            <span className="text-[10px] opacity-80 font-mono">Until {new Date(a.expires_at).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}</span>
          </div>
          <p className="text-sm mt-1 font-medium">{a.headline}</p>
          <p className="text-xs opacity-90 mt-1 line-clamp-2">{a.description}</p>
        </div>
      </div>
    );
  }
  const p = entry.alert.properties;
  return (
    <div className={cn("rounded-xl p-3.5 flex items-start gap-3", severityFromEvent(p.event))}>
      <AlertTriangle className="h-5 w-5 flex-none mt-0.5" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-display font-bold uppercase tracking-wider text-sm">{p.event}</span>
          <Badge variant="outline" className="text-[10px] border-current/40">NWS</Badge>
          <span className="text-[10px] opacity-80 font-mono">Until {new Date(p.expires).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}</span>
        </div>
        <p className="text-sm mt-1 font-medium line-clamp-1">{p.headline}</p>
        <p className="text-xs opacity-90 mt-1">{p.areaDesc}</p>
      </div>
    </div>
  );
}

function Metric({ icon: Icon, label, value, alert }: { icon: any; label: string; value: string; alert?: { tone: string; title: string } | null }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="p-2 rounded-xl bg-white/5 border border-white/5">
        <Icon className={cn("h-4 w-4", alert ? alert.tone : "text-sky-400")} />
      </div>
      <div>
        <p className="text-[10px] uppercase font-mono text-slate-400 tracking-wider flex items-center gap-1">
          {label}
          {alert && <AlertTriangle className={cn("h-3 w-3", alert.tone)} aria-label={alert.title}><title>{alert.title}</title></AlertTriangle>}
        </p>
        <p className={cn("text-sm font-semibold text-white", alert && alert.tone)}>{value}</p>
      </div>
    </div>
  );
}

function parseWindMph(s: string | undefined | null): number {
  if (!s) return 0;
  const m = s.match(/(\d+(?:\.\d+)?)/g);
  if (!m || !m.length) return 0;
  return Math.max(...m.map(Number));
}

function computeFeelsLike(tempF: number, humidity: number | null, windMph: number): { value: number; mode: "wind-chill" | "heat-index" | "actual" } {
  if (tempF <= 50 && windMph >= 3) {
    const v = 35.74 + 0.6215 * tempF - 35.75 * Math.pow(windMph, 0.16) + 0.4275 * tempF * Math.pow(windMph, 0.16);
    return { value: v, mode: "wind-chill" };
  }
  if (tempF >= 80 && humidity != null && humidity >= 40) {
    const T = tempF, R = humidity;
    let HI = -42.379 + 2.04901523 * T + 10.14333127 * R
      - 0.22475541 * T * R - 0.00683783 * T * T
      - 0.05481717 * R * R + 0.00122874 * T * T * R
      + 0.00085282 * T * R * R - 0.00000199 * T * T * R * R;
    if (R < 13 && T >= 80 && T <= 112) {
      HI -= ((13 - R) / 4) * Math.sqrt((17 - Math.abs(T - 95)) / 17);
    } else if (R > 85 && T >= 80 && T <= 87) {
      HI += ((R - 85) / 10) * ((87 - T) / 5);
    }
    return { value: HI, mode: "heat-index" };
  }
  return { value: tempF, mode: "actual" };
}

function FeelsLikeMetric({ tempF, humidity, windSpeedStr }: { tempF: number; humidity: number | null; windSpeedStr: string }) {
  const wind = parseWindMph(windSpeedStr);
  const { value, mode } = computeFeelsLike(tempF, humidity, wind);
  const rounded = Math.round(value);
  const label = mode === "wind-chill" ? "Wind Chill" : mode === "heat-index" ? "Heat Index" : "Feels Like";
  const danger =
    mode === "wind-chill" && rounded <= 0 ? { tone: "text-sky-400", title: "Dangerous cold â€” frostbite risk" }
    : mode === "heat-index" && rounded >= 100 ? { tone: "text-orange-400", title: "Dangerous heat â€” heat illness risk" }
    : null;

  return (
    <div className="flex items-center gap-2.5">
      <div className="p-2 rounded-xl bg-white/5 border border-white/5">
        <Thermometer className={cn("h-4 w-4", danger ? danger.tone : "text-sky-400")} />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] uppercase font-mono text-slate-400 tracking-wider flex items-center gap-1">
          {label}
          {danger && (
            <AlertTriangle
              className={cn("h-3 w-3", danger.tone)}
              aria-label={danger.title}
            >
              <title>{danger.title}</title>
            </AlertTriangle>
          )}
        </p>
        <p className={cn("text-sm font-semibold text-white", danger && danger.tone)}>{rounded}Â°F</p>
      </div>
    </div>
  );
}

function LoadingPanel() {
  return (
    <div className="rounded-3xl border border-white/10 bg-[#0E1526]/80 p-12 grid place-items-center min-h-[280px]">
      <div className="flex flex-col items-center gap-3">
        <div className="h-14 w-14 rounded-full border-2 border-sky-400/20 border-t-sky-400 animate-spin" />
        <p className="text-xs font-mono uppercase tracking-[0.25em] text-slate-400">Polling NWS feedâ€¦</p>
      </div>
    </div>
  );
}

function ToolCard({
  to, icon: Icon, label, blurb, badge,
}: {
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  blurb: string;
  badge?: string;
}) {
  return (
    <Link to={to} className="rounded-2xl border border-white/10 bg-[#0E1526]/80 hover:bg-[#151F36] hover:border-sky-400/30 p-4 block group transition-all duration-200 hover:-translate-y-0.5 shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400 group-hover:bg-sky-500/20 transition">
          <Icon className="h-5 w-5" />
        </div>
        {badge && (
          <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-sky-300 bg-sky-500/10 border border-sky-400/30 rounded-full px-2 py-0.5">
            {badge}
          </span>
        )}
      </div>
      <div className="font-display text-base font-semibold text-white leading-tight">{label}</div>
      <div className="text-[11px] text-slate-400 mt-1">{blurb}</div>
    </Link>
  );
}

function Greeting() {
  const [txt, setTxt] = useState("");
  useEffect(() => {
    const update = () => {
      const d = new Date();
      const h = d.getHours();
      const part = h < 5 ? "Â· ðŸŒ™ Night owl mode" : h < 12 ? "Â· â˜€ï¸ Good morning" : h < 17 ? "Â· ðŸŒ¤ï¸ Good afternoon" : h < 21 ? "Â· ðŸŒ‡ Good evening" : "Â· ðŸŒ™ Good night";
      const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
      setTxt(`${part} Â· ${time}`);
    };
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{txt}</span>;
}
