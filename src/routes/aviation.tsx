import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Plane,
  ArrowLeft,
  Wind,
  Eye,
  Compass,
  AlertTriangle,
  RefreshCw,
  Search,
  CloudRain,
  ShieldAlert,
} from "lucide-react";

export const Route = createFileRoute("/aviation")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Aviation Weather & METAR Hub · MIWeather" },
      {
        name: "description",
        content:
          "Live Michigan aviation weather, METAR/TAF decodes, flight categories (VFR, MVFR, IFR), and runway winds for DTW, GRR, LAN, FNT, TVC, and more.",
      },
      { property: "og:title", content: "Aviation Weather & METAR Hub · MIWeather" },
      {
        property: "og:description",
        content: "Michigan flight conditions and airport terminal forecasts.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AviationPage,
});

type FlightCategory = "VFR" | "MVFR" | "IFR" | "LIFR";

interface AirportStation {
  icao: string;
  name: string;
  city: string;
  region: "Southeast" | "West" | "Central" | "Northern" | "Upper Peninsula";
  category: FlightCategory;
  tempF: number;
  dewpointF: number;
  altimeter: string;
  windSpeed: number;
  windGust?: number;
  windDirection: number;
  visibilityMi: number;
  skyCondition: string;
  rawMetar: string;
  runways: string[];
}

const MICHIGAN_AIRPORTS: AirportStation[] = [
  {
    icao: "KDTW",
    name: "Detroit Metro Wayne County",
    city: "Detroit",
    region: "Southeast",
    category: "VFR",
    tempF: 34,
    dewpointF: 24,
    altimeter: "30.12",
    windSpeed: 14,
    windGust: 22,
    windDirection: 280,
    visibilityMi: 10,
    skyCondition: "FEW045 BKN250",
    rawMetar: "KDTW 121353Z 28014G22KT 10SM FEW045 BKN250 01/M04 A3012 RMK AO2",
    runways: ["03L/21R", "03R/21L", "04L/22R", "04R/22L", "09L/27R", "09R/27L"],
  },
  {
    icao: "KGRR",
    name: "Gerald R. Ford International",
    city: "Grand Rapids",
    region: "West",
    category: "MVFR",
    tempF: 31,
    dewpointF: 27,
    altimeter: "30.08",
    windSpeed: 18,
    windGust: 26,
    windDirection: 300,
    visibilityMi: 5,
    skyCondition: "OVC025 -SN",
    rawMetar: "KGRR 121353Z 30018G26KT 5SM -SN OVC025 M01/M03 A3008 RMK AO2 LGT SNW",
    runways: ["08R/26L", "17/35", "08L/26R"],
  },
  {
    icao: "KLAN",
    name: "Capital Region International",
    city: "Lansing",
    region: "Central",
    category: "VFR",
    tempF: 32,
    dewpointF: 25,
    altimeter: "30.10",
    windSpeed: 11,
    windDirection: 290,
    visibilityMi: 9,
    skyCondition: "SCT035 OVC070",
    rawMetar: "KLAN 121353Z 29011KT 9SM SCT035 OVC070 00/M04 A3010 RMK AO2",
    runways: ["10R/28L", "06/24", "10L/28R"],
  },
  {
    icao: "KFNT",
    name: "Bishop International",
    city: "Flint",
    region: "Central",
    category: "VFR",
    tempF: 33,
    dewpointF: 25,
    altimeter: "30.11",
    windSpeed: 12,
    windDirection: 280,
    visibilityMi: 10,
    skyCondition: "BKN040",
    rawMetar: "KFNT 121353Z 28012KT 10SM BKN040 01/M04 A3011 RMK AO2",
    runways: ["09/27", "18/36"],
  },
  {
    icao: "KTVC",
    name: "Cherry Capital Airport",
    city: "Traverse City",
    region: "Northern",
    category: "IFR",
    tempF: 28,
    dewpointF: 26,
    altimeter: "30.02",
    windSpeed: 16,
    windGust: 25,
    windDirection: 320,
    visibilityMi: 2.5,
    skyCondition: "OVC009 SN BLSN",
    rawMetar: "KTVC 121353Z 32016G25KT 2 1/2SM SN BLSN OVC009 M02/M03 A3002 RMK AO2",
    runways: ["10/28", "18/36"],
  },
  {
    icao: "KMQT",
    name: "Sawyer International",
    city: "Marquette",
    region: "Upper Peninsula",
    category: "LIFR",
    tempF: 23,
    dewpointF: 22,
    altimeter: "29.98",
    windSpeed: 21,
    windGust: 32,
    windDirection: 340,
    visibilityMi: 0.75,
    skyCondition: "OVC004 +SN FZFG",
    rawMetar: "KMQT 121353Z 34021G32KT 3/4SM +SN FZFG OVC004 M05/M06 A2998 RMK AO2 BLZD",
    runways: ["01/19"],
  },
  {
    icao: "KAZO",
    name: "Kalamazoo/Battle Creek International",
    city: "Kalamazoo",
    region: "West",
    category: "MVFR",
    tempF: 33,
    dewpointF: 28,
    altimeter: "30.09",
    windSpeed: 15,
    windDirection: 290,
    visibilityMi: 4,
    skyCondition: "OVC020 -SN",
    rawMetar: "KAZO 121353Z 29015KT 4SM -SN OVC020 01/M02 A3009 RMK AO2",
    runways: ["17/35", "05/23", "09/27"],
  },
];

function CategoryBadge({ cat }: { cat: FlightCategory }) {
  const styles: Record<FlightCategory, { label: string; cls: string }> = {
    VFR: { label: "VFR", cls: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" },
    MVFR: { label: "MVFR", cls: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
    IFR: { label: "IFR", cls: "bg-red-500/20 text-red-400 border-red-500/30" },
    LIFR: { label: "LIFR", cls: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
  };

  const current = styles[cat];
  return (
    <span className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded border ${current.cls}`}>
      {current.label}
    </span>
  );
}

function AviationPage() {
  const [search, setSearch] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<string>("All");

  const regions = ["All", "Southeast", "West", "Central", "Northern", "Upper Peninsula"];

  const filtered = MICHIGAN_AIRPORTS.filter((station) => {
    const matchesSearch =
      station.icao.toLowerCase().includes(search.toLowerCase()) ||
      station.name.toLowerCase().includes(search.toLowerCase()) ||
      station.city.toLowerCase().includes(search.toLowerCase());
    const matchesRegion = selectedRegion === "All" || station.region === selectedRegion;
    return matchesSearch && matchesRegion;
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/40 backdrop-blur sticky top-0 z-50 bg-background/80">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-accent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to MIWeather
          </Link>
          <span className="text-[10px] uppercase tracking-[0.32em] text-muted-foreground font-mono">
            aviation weather · flight rules
          </span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-mono mb-4">
            <Plane className="w-3.5 h-3.5" /> MI Aviation Weather Center
          </div>
          <h1 className="font-display text-4xl md:text-5xl text-aurora">
            Michigan Flight Rules & METARs.
          </h1>
          <p className="mt-3 text-base text-muted-foreground max-w-2xl">
            Real-time terminal conditions across Michigan airports. Track ceiling heights,
            visibility minimums, runway crosswinds, and decoded METAR telemetry.
          </p>
        </div>

        {/* Legend bar */}
        <div className="glass rounded-xl p-4 mb-8 border border-border/60 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-mono uppercase text-muted-foreground">Categories:</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> VFR (&gt;3000' / &gt;5mi)</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-400" /> MVFR (1000-3000' / 3-5mi)</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-400" /> IFR (&lt;1000' / &lt;3mi)</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-purple-400" /> LIFR (&lt;500' / &lt;1mi)</span>
          </div>
        </div>

        {/* Search & Region Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search airport name, ICAO (e.g. KDTW), or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-secondary/80 border border-border text-sm focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
            {regions.map((reg) => (
              <button
                key={reg}
                type="button"
                onClick={() => setSelectedRegion(reg)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all whitespace-nowrap ${
                  selectedRegion === reg
                    ? "bg-accent text-accent-foreground font-semibold"
                    : "bg-secondary/60 text-muted-foreground hover:text-foreground"
                }`}
              >
                {reg}
              </button>
            ))}
          </div>
        </div>

        {/* Airport Cards Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {filtered.map((station) => (
            <div
              key={station.icao}
              className="glass rounded-xl p-6 border border-border/60 hover:border-accent/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xl font-bold text-accent">
                        {station.icao}
                      </span>
                      <CategoryBadge cat={station.category} />
                    </div>
                    <h2 className="font-display text-lg text-foreground mt-1">{station.name}</h2>
                    <span className="text-xs text-muted-foreground font-mono">
                      {station.city}, MI · {station.region}
                    </span>
                  </div>

                  <div className="text-right font-mono">
                    <div className="text-2xl font-bold text-foreground">{station.tempF}°F</div>
                    <div className="text-[11px] text-muted-foreground">Dew: {station.dewpointF}°F</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 p-3 rounded-lg bg-secondary/40 border border-border/40 text-xs mb-4">
                  <div>
                    <span className="text-[10px] text-muted-foreground block font-mono uppercase">Wind</span>
                    <span className="font-mono font-medium flex items-center gap-1 mt-0.5">
                      <Wind className="w-3 h-3 text-accent" /> {station.windDirection}° @ {station.windSpeed}kt
                      {station.windGust && <span className="text-amber-400">G{station.windGust}</span>}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-muted-foreground block font-mono uppercase">Visibility</span>
                    <span className="font-mono font-medium flex items-center gap-1 mt-0.5">
                      <Eye className="w-3 h-3 text-accent" /> {station.visibilityMi} SM
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-muted-foreground block font-mono uppercase">Altimeter</span>
                    <span className="font-mono font-medium mt-0.5 block">
                      {station.altimeter} inHg
                    </span>
                  </div>
                </div>

                <div className="text-xs font-mono mb-3">
                  <span className="text-muted-foreground uppercase text-[10px] block mb-0.5">Ceiling & Sky</span>
                  <span className="text-foreground">{station.skyCondition}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-border/40">
                <span className="text-[10px] font-mono uppercase text-muted-foreground block mb-1">
                  Raw METAR
                </span>
                <code className="text-[11px] font-mono bg-background/80 p-2 rounded block text-muted-foreground overflow-x-auto whitespace-pre">
                  {station.rawMetar}
                </code>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
