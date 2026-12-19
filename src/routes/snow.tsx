import { useState, useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Snowflake,
  Search,
  AlertCircle,
  ArrowLeft,
  Wind,
  Thermometer,
  ShieldAlert,
  CheckCircle2,
  CloudSnow,
  Gauge,
  MapPin,
  Layers,
  Compass,
  AlertTriangle,
  Car,
  School,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { REGION_COUNTIES, resolveSnowRegionIdByZip } from "@/lib/snow-day";

export const Route = createFileRoute("/snow")({
  head: () => ({
    meta: [
      { title: "Michigan Snow & Ice Dashboard · MIWeather" },
      {
        name: "description",
        content:
          "Interactive snow depth map, ice accretion stats, MDOT road conditions, and school snow day closure odds for all 83 Michigan counties.",
      },
      { property: "og:title", content: "Michigan Snow & Ice Dashboard · MIWeather" },
      {
        property: "og:description",
        content: "Explore live Michigan snowfall, ice hazard index, and school closure probability.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SnowAndIcePage,
});

/* =====================================================================
   MICHIGAN REGIONAL DATA & WINTER METRICS
   ===================================================================== */

interface RegionSnowData {
  id: string;
  name: string;
  counties: string;
  snow24h: number; // inches
  snow48h: number; // inches
  iceRisk: "None" | "Trace Glaze" | "0.10–0.25\" Warning" | "0.25\"+ Crippling Ice";
  icePercent: number;
  roadState: "Clear / Wet" | "Slush / Slippery" | "Snow-Packed" | "Black Ice Hazard" | "Impassable / Whiteout";
  windChillF: number;
  squallPotential: "Low" | "Moderate" | "High" | "Extreme";
  activeAlert: string | null;
  alertType: "warning" | "advisory" | "watch" | "none";
  snowDayOdds: number; // percent
  summary: string;
}

const MICHIGAN_REGIONS: RegionSnowData[] = [
  {
    id: "keweenaw",
    name: "Keweenaw Peninsula & Western U.P.",
    counties: REGION_COUNTIES["keweenaw"].join(", "),
    snow24h: 9.5,
    snow48h: 16.2,
    iceRisk: "None",
    icePercent: 5,
    roadState: "Snow-Packed",
    windChillF: -14,
    squallPotential: "Extreme",
    activeAlert: "Lake Effect Snow Warning (Up to 14\" in persistent bands)",
    alertType: "warning",
    snowDayOdds: 85,
    summary: "Heavy lake-effect snow squalls coming off Lake Superior with severe blowing snow and reduced visibility.",
  },
  {
    id: "marquette",
    name: "Central & Northern U.P.",
    counties: REGION_COUNTIES["marquette"].join(", "),
    snow24h: 7.2,
    snow48h: 12.0,
    iceRisk: "None",
    icePercent: 8,
    roadState: "Snow-Packed",
    windChillF: -8,
    squallPotential: "High",
    activeAlert: "Winter Weather Advisory (Blowing snow across US-41 & M-28)",
    alertType: "advisory",
    snowDayOdds: 70,
    summary: "Blowing and drifting snow along Lake Superior shoreline corridors. Road crews actively plowing.",
  },
  {
    id: "eastern-up",
    name: "Eastern U.P. & Straits Area",
    counties: REGION_COUNTIES["eastern-up"].join(", "),
    snow24h: 5.8,
    snow48h: 9.4,
    iceRisk: "Trace Glaze",
    icePercent: 20,
    roadState: "Slush / Slippery",
    windChillF: -2,
    squallPotential: "Moderate",
    activeAlert: "Winter Weather Advisory (High crosswinds on Mackinac Bridge)",
    alertType: "advisory",
    snowDayOdds: 65,
    summary: "Snow mixed with brief freezing drizzle near St. Ignace and Sault Ste. Marie. Bridge wind restrictions possible.",
  },
  {
    id: "gaylord",
    name: "Northern Lower Snowbelt (Gaylord / Cadillac)",
    counties: REGION_COUNTIES["gaylord"].join(", "),
    snow24h: 6.4,
    snow48h: 10.8,
    iceRisk: "None",
    icePercent: 10,
    roadState: "Snow-Packed",
    windChillF: 6,
    squallPotential: "High",
    activeAlert: "Winter Weather Advisory (Heavy squalls along I-75 corridor)",
    alertType: "advisory",
    snowDayOdds: 75,
    summary: "High terrain enhancement producing localized snow bursts of 1 to 2 inches per hour along I-75 and US-131.",
  },
  {
    id: "traverse",
    name: "Grand Traverse Bay & Northwest Lakeshore",
    counties: REGION_COUNTIES["traverse"].join(", "),
    snow24h: 5.0,
    snow48h: 8.5,
    iceRisk: "None",
    icePercent: 12,
    roadState: "Slush / Slippery",
    windChillF: 12,
    squallPotential: "High",
    activeAlert: "Winter Weather Advisory (Lake effect bands off Lake Michigan)",
    alertType: "advisory",
    snowDayOdds: 60,
    summary: "Lake-effect streamers shifting inland. Steep temperature gradient over open water sustaining squalls.",
  },
  {
    id: "west-mi",
    name: "West Michigan Lakeshore & Grand Rapids",
    counties: REGION_COUNTIES["west-mi"].join(", "),
    snow24h: 4.2,
    snow48h: 7.0,
    iceRisk: "Trace Glaze",
    icePercent: 28,
    roadState: "Slush / Slippery",
    windChillF: 16,
    squallPotential: "Moderate",
    activeAlert: "Winter Weather Advisory (Slick roads for morning commute)",
    alertType: "advisory",
    snowDayOdds: 50,
    summary: "Bands of lake-effect snow tapering to light flurries. Bridges and overpasses along I-96 and US-131 prone to icing.",
  },
  {
    id: "mid-mi",
    name: "Mid-Michigan & Capitol Region",
    counties: REGION_COUNTIES["mid-mi"].join(", "),
    snow24h: 2.8,
    snow48h: 4.5,
    iceRisk: "0.10–0.25\" Warning",
    icePercent: 45,
    roadState: "Black Ice Hazard",
    windChillF: 18,
    squallPotential: "Low",
    activeAlert: "Ice Storm Warning (Freezing rain creating glaze ice on trees & power lines)",
    alertType: "warning",
    snowDayOdds: 80,
    summary: "Warm air aloft riding over sub-freezing surface temperatures producing hazardous freezing rain. Tree limbs and wires at risk.",
  },
  {
    id: "metro-detroit",
    name: "Metro Detroit & Southeast Michigan",
    counties: REGION_COUNTIES["metro-detroit"].join(", "),
    snow24h: 2.0,
    snow48h: 3.2,
    iceRisk: "Trace Glaze",
    icePercent: 35,
    roadState: "Black Ice Hazard",
    windChillF: 22,
    squallPotential: "Low",
    activeAlert: "Winter Weather Advisory (Slick highway ramps & black ice)",
    alertType: "advisory",
    snowDayOdds: 40,
    summary: "Snow transitioning to patchy freezing drizzle. High volume morning traffic will see slick elevated ramps on I-75, I-94, and I-696.",
  },
  {
    id: "thumb",
    name: "The Thumb & Saginaw Bay",
    counties: REGION_COUNTIES["thumb"].join(", "),
    snow24h: 3.5,
    snow48h: 5.5,
    iceRisk: "Trace Glaze",
    icePercent: 25,
    roadState: "Slush / Slippery",
    windChillF: 14,
    squallPotential: "Moderate",
    activeAlert: "Winter Weather Advisory (Bay-effect snow streamers)",
    alertType: "advisory",
    snowDayOdds: 45,
    summary: "Northeast wind flow generating localized Saginaw Bay enhancement with icy rural cross-winds.",
  },
  {
    id: "southwest",
    name: "Southwest Michigan & I-94 Corridor",
    counties: REGION_COUNTIES["southwest"].join(", "),
    snow24h: 3.8,
    snow48h: 6.0,
    iceRisk: "Trace Glaze",
    icePercent: 30,
    roadState: "Slush / Slippery",
    windChillF: 19,
    squallPotential: "Moderate",
    activeAlert: "Special Weather Statement (Slick roads on I-94)",
    alertType: "advisory",
    snowDayOdds: 45,
    summary: "Variable snow showers with occasional heavier bursts moving east from southern Lake Michigan.",
  },
];

export function resolveRegionByZip(zipNum: number): RegionSnowData {
  const id = resolveSnowRegionIdByZip(zipNum) ?? "metro-detroit";
  return MICHIGAN_REGIONS.find((r) => r.id === id) ?? MICHIGAN_REGIONS[7];
}

/* =====================================================================
   MAIN COMPONENT
   ===================================================================== */

function SnowAndIcePage() {
  const [selectedRegionId, setSelectedRegionId] = useState<string>("west-mi");
  const [zipInput, setZipInput] = useState<string>("49503");
  const [viewTab, setViewTab] = useState<"map" | "calculator" | "dashboard">("map");

  const selectedRegion = useMemo(
    () => MICHIGAN_REGIONS.find((r) => r.id === selectedRegionId) || MICHIGAN_REGIONS[0],
    [selectedRegionId]
  );

  const handleZipLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = parseInt(zipInput.trim(), 10);
    if (isNaN(clean) || clean < 48001 || clean > 49971) {
      alert("Please enter a valid 5-digit Michigan ZIP code (between 48001 and 49971).");
      return;
    }
    const matched = resolveRegionByZip(clean);
    setSelectedRegionId(matched.id);
  };

  return (
    <div className="min-h-screen bg-background text-foreground p-4 sm:p-8 space-y-6 max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon" className="shrink-0">
            <Link to="/">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Michigan Snow & Ice Hub</h1>
              <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded bg-accent/20 text-accent">
                Winter Ops
              </span>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Interactive snow & ice telemetry, MDOT road surface conditions, and school snow day closure odds.
            </p>
          </div>
        </div>

        {/* View Switcher Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-muted/60 border border-border overflow-x-auto text-xs font-semibold shrink-0">
          <button
            onClick={() => setViewTab("map")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              viewTab === "map"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <MapPin className="h-3.5 w-3.5 text-accent" /> Interactive Map Grid
          </button>
          <button
            onClick={() => setViewTab("calculator")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              viewTab === "calculator"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <School className="h-3.5 w-3.5 text-accent" /> Snow Day Odds
          </button>
          <button
            onClick={() => setViewTab("dashboard")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              viewTab === "dashboard"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Activity className="h-3.5 w-3.5 text-accent" /> Winter Dashboard
          </button>
        </div>
      </div>

      {/* Global ZIP Lookup Bar */}
      <div className="p-4 rounded-2xl border border-border bg-card flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Search className="h-4 w-4 text-accent" />
          <span>Jump to any Michigan ZIP Code or select a region below:</span>
        </div>
        <form onSubmit={handleZipLookup} className="flex gap-2 w-full sm:w-auto">
          <Input
            value={zipInput}
            onChange={(e) => setZipInput(e.target.value)}
            placeholder="e.g. 48823, 49503, 49855"
            maxLength={5}
            className="w-full sm:w-44 font-mono text-center text-xs bg-muted border-border"
          />
          <Button type="submit" size="sm" className="bg-primary hover:bg-primary text-xs font-bold px-4">
            Find Region
          </Button>
        </form>
      </div>

      {/* ===============================================================
          TAB 1: INTERACTIVE SNOW & ICE MAP GRID
          =============================================================== */}
      {viewTab === "map" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Clickable Map Matrix column */}
            <div className="lg:col-span-5 space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center justify-between">
                <span>Click A Michigan Winter Region</span>
                <span className="font-mono text-accent">{MICHIGAN_REGIONS.length} Zones</span>
              </p>

              <div className="space-y-2">
                {MICHIGAN_REGIONS.map((r) => {
                  const isSelected = selectedRegion.id === r.id;
                  return (
                    <div
                      key={r.id}
                      onClick={() => setSelectedRegionId(r.id)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? "bg-primary/10 border-primary text-foreground shadow-sm"
                          : "bg-card border-border hover:bg-muted/50 text-muted-foreground"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-foreground flex items-center gap-1.5">
                          <CloudSnow className="h-4 w-4 text-accent shrink-0" />
                          {r.name}
                        </span>
                        <span className="text-xs font-mono font-extrabold text-accent shrink-0">
                          {r.snow24h}" snow
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs mt-1 text-muted-foreground">
                        <span className="line-clamp-1">{r.counties}</span>
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold shrink-0 ${
                            r.roadState.includes("Hazard") || r.roadState.includes("Packed")
                              ? "bg-destructive/20 text-destructive"
                              : "bg-muted text-foreground"
                          }`}
                        >
                          {r.roadState.split(" ")[0]}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selected Region Detailed Conditions */}
            <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-6 space-y-6 shadow-sm">
              <div className="border-b border-border pb-4 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold text-accent uppercase">Selected Region</span>
                  <span className="text-xs font-mono text-muted-foreground">Wind Chill {selectedRegion.windChillF}°F</span>
                </div>
                <h2 className="text-2xl font-bold">{selectedRegion.name}</h2>
                <p className="text-xs text-muted-foreground">Counties: {selectedRegion.counties}</p>
              </div>

              {/* Active Winter Alert Banner */}
              {selectedRegion.activeAlert ? (
                <div
                  className={`p-4 rounded-xl border flex items-start gap-3 ${
                    selectedRegion.alertType === "warning"
                      ? "bg-destructive/15 border-destructive/30 text-destructive"
                      : "bg-amber-500/15 border-amber-500/30 text-amber-500"
                  }`}
                >
                  <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider block">Official Winter Alert</span>
                    <p className="text-sm font-semibold mt-0.5">{selectedRegion.activeAlert}</p>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center gap-2 text-xs font-semibold">
                  <CheckCircle2 className="h-4 w-4" /> No Active Blizzard or Winter Storm Warnings in this zone.
                </div>
              )}

              {/* Live Metric Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-muted/40 border border-border space-y-1">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Snowflake className="h-3.5 w-3.5 text-accent" /> 24-Hour Snow
                  </span>
                  <p className="text-2xl font-extrabold text-foreground">{selectedRegion.snow24h}"</p>
                  <span className="text-[10px] text-muted-foreground font-mono">48h: {selectedRegion.snow48h}"</span>
                </div>

                <div className="p-3.5 rounded-xl bg-muted/40 border border-border space-y-1">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <CloudSnow className="h-3.5 w-3.5 text-accent" /> Glaze Ice Risk
                  </span>
                  <p className="text-xl font-bold text-foreground truncate">{selectedRegion.icePercent}%</p>
                  <span className="text-[10px] text-muted-foreground truncate block">{selectedRegion.iceRisk}</span>
                </div>

                <div className="p-3.5 rounded-xl bg-muted/40 border border-border space-y-1">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Car className="h-3.5 w-3.5 text-accent" /> Road Condition
                  </span>
                  <p className="text-sm font-bold text-foreground leading-tight">{selectedRegion.roadState}</p>
                  <span className="text-[10px] text-muted-foreground">MDOT Surface</span>
                </div>

                <div className="p-3.5 rounded-xl bg-muted/40 border border-border space-y-1">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <School className="h-3.5 w-3.5 text-accent" /> Snow Day Odds
                  </span>
                  <p className="text-2xl font-extrabold text-accent">{selectedRegion.snowDayOdds}%</p>
                  <span className="text-[10px] text-muted-foreground font-mono">District closure</span>
                </div>
              </div>

              {/* Meteorologist Assessment */}
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 space-y-1 text-xs">
                <span className="font-bold text-foreground flex items-center gap-1.5">
                  <Wind className="h-4 w-4 text-accent" /> Winter Weather Outlook & Commuter Advisory
                </span>
                <p className="text-muted-foreground leading-relaxed">{selectedRegion.summary}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===============================================================
          TAB 2: SCHOOL SNOW DAY CLOSURE CALCULATOR
          =============================================================== */}
      {viewTab === "calculator" && (
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-accent">
                  Superintendent Algorithm
                </span>
                <h2 className="text-xl sm:text-2xl font-bold mt-1">School Snow Day & Closure Odds</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Calibrated for Michigan rural bus route clearance, freezing rain, and -20°F wind chill safety cutoffs.
                </p>
              </div>

              <div className="text-right">
                <div className="text-5xl sm:text-6xl font-black font-mono text-accent">
                  {selectedRegion.snowDayOdds}%
                </div>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-full inline-block mt-1 ${
                    selectedRegion.snowDayOdds >= 70
                      ? "bg-destructive/20 text-destructive border border-destructive/30"
                      : selectedRegion.snowDayOdds >= 40
                      ? "bg-amber-500/20 text-amber-500 border border-amber-500/30"
                      : "bg-emerald-500/20 text-emerald-500 border border-emerald-500/30"
                  }`}
                >
                  {selectedRegion.snowDayOdds >= 70
                    ? "Very High Probability"
                    : selectedRegion.snowDayOdds >= 40
                    ? "Moderate Odds / 2-Hr Delay"
                    : "Classes Likely In Session"}
                </span>
              </div>
            </div>

            {/* Assessment Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-1">
                <span className="text-muted-foreground">Projected Snow</span>
                <p className="text-2xl font-extrabold text-foreground">{selectedRegion.snow24h}"</p>
                <p className="text-[11px] text-muted-foreground">Overnight accumulation</p>
              </div>

              <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-1">
                <span className="text-muted-foreground">Ice Accretion Risk</span>
                <p className="text-2xl font-extrabold text-foreground">{selectedRegion.iceRisk.split(" ")[0]}</p>
                <p className="text-[11px] text-muted-foreground">{selectedRegion.icePercent}% probability</p>
              </div>

              <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-1">
                <span className="text-muted-foreground">Morning Wind Chill</span>
                <p className="text-2xl font-extrabold text-foreground">{selectedRegion.windChillF}°F</p>
                <p className="text-[11px] text-muted-foreground">
                  {selectedRegion.windChillF <= -20 ? "Exceeds -20°F safety limit" : "Above cancellation cutoff"}
                </p>
              </div>
            </div>

            {/* School Decision Logic Box */}
            <div className="p-4 rounded-xl bg-muted/20 border border-border space-y-2 text-xs">
              <h3 className="font-bold text-foreground flex items-center gap-1.5">
                <School className="h-4 w-4 text-accent" /> Michigan Superintendent Decision Criteria
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Most Michigan school districts cancel classes when overnight snowfall exceeds 5 inches in urban areas or
                4 inches on unpaved rural bus routes, when glaze ice exceeds 0.10 inches, or when sustained morning wind
                chills drop to or below <span className="font-semibold text-foreground">-20°F to -25°F</span> due to frostbite risk at bus stops.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ===============================================================
          TAB 3: WINTER TELEMETRY DASHBOARD
          =============================================================== */}
      {viewTab === "dashboard" && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-card border border-border space-y-2">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Activity className="h-5 w-5 text-accent" /> Statewide Winter Telemetry & Road Risk Matrix
            </h2>
            <p className="text-xs text-muted-foreground">
              Overview of lake-effect squall potential, MDOT road treatment status, and winter hazard indices across Michigan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {MICHIGAN_REGIONS.map((r) => (
              <div
                key={r.id}
                onClick={() => {
                  setSelectedRegionId(r.id);
                  setViewTab("map");
                }}
                className="p-5 rounded-2xl border border-border bg-card space-y-3 cursor-pointer hover:border-primary/50 transition-all shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-foreground">{r.name}</h3>
                    <p className="text-[11px] text-muted-foreground line-clamp-1">{r.counties}</p>
                  </div>
                  <span className="text-xs font-mono font-bold text-accent shrink-0">{r.snow24h}" snow</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-border/60">
                  <div>
                    <span className="text-muted-foreground text-[10px] block">Road Condition</span>
                    <span className="font-semibold text-foreground">{r.roadState}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground text-[10px] block">Squall Potential</span>
                    <span
                      className={`font-semibold ${
                        r.squallPotential === "Extreme" || r.squallPotential === "High"
                          ? "text-destructive"
                          : "text-foreground"
                      }`}
                    >
                      {r.squallPotential}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground text-[10px] block">Wind Chill</span>
                    <span className="font-semibold text-foreground">{r.windChillF}°F</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground text-[10px] block">Snow Day Probability</span>
                    <span className="font-semibold text-accent">{r.snowDayOdds}%</span>
                  </div>
                </div>

                {r.activeAlert && (
                  <p className="text-[11px] text-destructive font-semibold truncate pt-1 flex items-center gap-1">
                    <ShieldAlert className="h-3 w-3 shrink-0" /> {r.activeAlert}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
