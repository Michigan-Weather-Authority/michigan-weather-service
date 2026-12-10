import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  Flame,
  MapPin,
  Mountain,
  Search,
  Snowflake,
  Sparkles,
  Star,
  Thermometer,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/snow-report")({
  head: () => ({
    meta: [
      { title: "Michigan Ski & Winter Sports Hub · MIWeather" },
      {
        name: "description",
        content: "Explore Michigan ski areas, compare preview snow conditions, find fresh powder highlights, and check snowmaking windows across the UP and Lower Peninsula.",
      },
      { property: "og:title", content: "Michigan Ski & Winter Sports Hub · MIWeather" },
      {
        property: "og:description",
        content: "Michigan ski resort directory with powder highlights, base-depth cards, snowmaking indicators, and official resort links.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SnowReportPage,
});

type ResortRegion = "all" | "up" | "north-lp" | "south-lp";
type ResortSort = "featured" | "fresh" | "base" | "runs" | "name";

const FAVORITES_STORAGE_KEY = "miweather_ski_favorites_v1";

type SkiResort = {
  id: string;
  name: string;
  city: string;
  region: Exclude<ResortRegion, "all">;
  baseDepthInches: number;
  past24HrInches: number;
  openRuns: number;
  totalRuns: number;
  openLifts: number;
  totalLifts: number;
  surface: "Powder" | "Packed Powder" | "Machine Groomed" | "Variable";
  snowmakingStatus: "Active" | "Favorable Window" | "Standby";
  currentTempF: number;
  wetBulbF: number;
  nightSkiing: boolean;
  terrainPark: boolean;
  nordicMiles: number;
  websiteUrl: string;
};

const RESORTS: SkiResort[] = [
  { id: "bohemia", name: "Mount Bohemia", city: "Lac La Belle", region: "up", baseDepthInches: 42, past24HrInches: 7, openRuns: 95, totalRuns: 105, openLifts: 2, totalLifts: 2, surface: "Powder", snowmakingStatus: "Standby", currentTempF: 19, wetBulbF: 17, nightSkiing: false, terrainPark: false, nordicMiles: 0, websiteUrl: "https://www.mtbohemia.com" },
  { id: "marquette", name: "Marquette Mountain", city: "Marquette", region: "up", baseDepthInches: 26, past24HrInches: 4, openRuns: 19, totalRuns: 25, openLifts: 3, totalLifts: 4, surface: "Packed Powder", snowmakingStatus: "Active", currentTempF: 22, wetBulbF: 20, nightSkiing: true, terrainPark: true, nordicMiles: 12, websiteUrl: "https://marquettemountain.com" },
  { id: "powderhorn", name: "Big Powderhorn Mountain", city: "Bessemer", region: "up", baseDepthInches: 34, past24HrInches: 5, openRuns: 30, totalRuns: 45, openLifts: 6, totalLifts: 9, surface: "Powder", snowmakingStatus: "Active", currentTempF: 18, wetBulbF: 16, nightSkiing: false, terrainPark: true, nordicMiles: 15, websiteUrl: "https://bigpowderhorn.net" },
  { id: "pinemountain", name: "Pine Mountain Resort", city: "Iron Mountain", region: "up", baseDepthInches: 22, past24HrInches: 2, openRuns: 22, totalRuns: 32, openLifts: 3, totalLifts: 5, surface: "Machine Groomed", snowmakingStatus: "Favorable Window", currentTempF: 23, wetBulbF: 21, nightSkiing: true, terrainPark: true, nordicMiles: 8, websiteUrl: "https://www.pinemountainresort.com" },
  { id: "boyne-mountain", name: "Boyne Mountain Resort", city: "Boyne Falls", region: "north-lp", baseDepthInches: 32, past24HrInches: 3, openRuns: 54, totalRuns: 65, openLifts: 10, totalLifts: 12, surface: "Machine Groomed", snowmakingStatus: "Active", currentTempF: 24, wetBulbF: 22, nightSkiing: true, terrainPark: true, nordicMiles: 22, websiteUrl: "https://www.boynemountain.com" },
  { id: "nubs-nob", name: "Nub's Nob", city: "Harbor Springs", region: "north-lp", baseDepthInches: 36, past24HrInches: 4, openRuns: 48, totalRuns: 53, openLifts: 7, totalLifts: 8, surface: "Powder", snowmakingStatus: "Active", currentTempF: 23, wetBulbF: 20, nightSkiing: true, terrainPark: true, nordicMiles: 13, websiteUrl: "https://www.nubsnob.com" },
  { id: "crystal", name: "Crystal Mountain", city: "Thompsonville", region: "north-lp", baseDepthInches: 28, past24HrInches: 3, openRuns: 45, totalRuns: 59, openLifts: 6, totalLifts: 8, surface: "Packed Powder", snowmakingStatus: "Active", currentTempF: 25, wetBulbF: 23, nightSkiing: true, terrainPark: true, nordicMiles: 25, websiteUrl: "https://www.crystalmountain.com" },
  { id: "caberfae", name: "Caberfae Peaks", city: "Cadillac", region: "north-lp", baseDepthInches: 30, past24HrInches: 4, openRuns: 30, totalRuns: 34, openLifts: 4, totalLifts: 5, surface: "Packed Powder", snowmakingStatus: "Active", currentTempF: 24, wetBulbF: 22, nightSkiing: true, terrainPark: true, nordicMiles: 10, websiteUrl: "https://caberfaepeaks.com" },
  { id: "shanty", name: "Shanty Creek Resorts", city: "Bellaire", region: "north-lp", baseDepthInches: 24, past24HrInches: 2, openRuns: 36, totalRuns: 53, openLifts: 5, totalLifts: 8, surface: "Machine Groomed", snowmakingStatus: "Favorable Window", currentTempF: 26, wetBulbF: 24, nightSkiing: true, terrainPark: true, nordicMiles: 18, websiteUrl: "https://www.shantycreek.com" },
  { id: "bittersweet", name: "Bittersweet Ski Resort", city: "Otsego", region: "south-lp", baseDepthInches: 20, past24HrInches: 2, openRuns: 18, totalRuns: 20, openLifts: 6, totalLifts: 7, surface: "Machine Groomed", snowmakingStatus: "Active", currentTempF: 28, wetBulbF: 25, nightSkiing: true, terrainPark: true, nordicMiles: 0, websiteUrl: "https://www.skibittersweet.com" },
  { id: "cannonsburg", name: "Cannonsburg Ski Area", city: "Belmont", region: "south-lp", baseDepthInches: 18, past24HrInches: 1, openRuns: 16, totalRuns: 21, openLifts: 3, totalLifts: 4, surface: "Machine Groomed", snowmakingStatus: "Active", currentTempF: 27, wetBulbF: 24, nightSkiing: true, terrainPark: true, nordicMiles: 5, websiteUrl: "https://cannonsburg.com" },
  { id: "mtholly", name: "Mt. Holly Ski & Snowboard", city: "Holly", region: "south-lp", baseDepthInches: 22, past24HrInches: 1, openRuns: 17, totalRuns: 20, openLifts: 9, totalLifts: 12, surface: "Machine Groomed", snowmakingStatus: "Active", currentTempF: 29, wetBulbF: 26, nightSkiing: true, terrainPark: true, nordicMiles: 0, websiteUrl: "https://www.skimtholly.com" },
  { id: "mtbrighton", name: "Mt. Brighton", city: "Brighton", region: "south-lp", baseDepthInches: 20, past24HrInches: 1, openRuns: 20, totalRuns: 25, openLifts: 5, totalLifts: 7, surface: "Machine Groomed", snowmakingStatus: "Active", currentTempF: 29, wetBulbF: 26, nightSkiing: true, terrainPark: true, nordicMiles: 0, websiteUrl: "https://www.mtbrighton.com" },
  { id: "alpinevalley", name: "Alpine Valley", city: "White Lake", region: "south-lp", baseDepthInches: 16, past24HrInches: 0, openRuns: 15, totalRuns: 25, openLifts: 7, totalLifts: 10, surface: "Variable", snowmakingStatus: "Favorable Window", currentTempF: 30, wetBulbF: 27, nightSkiing: true, terrainPark: true, nordicMiles: 0, websiteUrl: "https://www.skialpinevalley.com" },
  { id: "swissvalley", name: "Swiss Valley", city: "Jones", region: "south-lp", baseDepthInches: 18, past24HrInches: 1, openRuns: 11, totalRuns: 12, openLifts: 4, totalLifts: 5, surface: "Machine Groomed", snowmakingStatus: "Active", currentTempF: 28, wetBulbF: 25, nightSkiing: true, terrainPark: true, nordicMiles: 0, websiteUrl: "https://www.skiswissvalley.com" },
];

const REGIONS: Array<{ id: ResortRegion; label: string }> = [
  { id: "all", label: `All resorts (${RESORTS.length})` },
  { id: "up", label: "Upper Peninsula" },
  { id: "north-lp", label: "Northern Lower" },
  { id: "south-lp", label: "Central & Southern" },
];

function SnowReportPage() {
  const [regionFilter, setRegionFilter] = useState<ResortRegion>("all");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState<ResortSort>("featured");

  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY) ?? "[]");
      if (Array.isArray(stored)) {
        setFavorites(stored.filter((id): id is string => typeof id === "string" && RESORTS.some((resort) => resort.id === id)));
      }
    } catch {
      localStorage.removeItem(FAVORITES_STORAGE_KEY);
    }
  }, []);

  const toggleFavorite = (resortId: string) => {
    setFavorites((current) => {
      const next = current.includes(resortId) ? current.filter((id) => id !== resortId) : [...current, resortId];
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const filteredResorts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return RESORTS.filter((resort) => {
      const matchesRegion = regionFilter === "all" || resort.region === regionFilter;
      const matchesQuery = !normalizedQuery || `${resort.name} ${resort.city}`.toLowerCase().includes(normalizedQuery);
      const matchesFavorites = !favoritesOnly || favorites.includes(resort.id);
      return matchesRegion && matchesQuery && matchesFavorites;
    }).sort((a, b) => {
      if (sortBy === "fresh") return b.past24HrInches - a.past24HrInches || b.baseDepthInches - a.baseDepthInches;
      if (sortBy === "base") return b.baseDepthInches - a.baseDepthInches;
      if (sortBy === "runs") return b.openRuns / b.totalRuns - a.openRuns / a.totalRuns;
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return 0;
    });
  }, [favorites, favoritesOnly, query, regionFilter, sortBy]);

  const powderResorts = useMemo(
    () => RESORTS.filter((resort) => resort.past24HrInches >= 4).sort((a, b) => b.past24HrInches - a.past24HrInches),
    [],
  );

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      <main className="mx-auto max-w-7xl space-y-8 px-4 pt-6 sm:px-6 sm:pt-10">
        <header>
          <Link to="/" className="mb-5 inline-flex min-h-11 items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-accent">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to MIWeather Home
          </Link>
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
                  <Mountain className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent">Michigan winter recreation</p>
                  <h1 className="font-display text-3xl leading-tight sm:text-4xl">Ski & Winter Sports Hub</h1>
                </div>
              </div>
              <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
                Compare base depths, fresh powder, open terrain, and snowmaking windows across Michigan's winter recreation areas.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm">
                <Link to="/snow"><Snowflake /> Snow Day Calculator</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link to="/reports"><Compass /> Spotter Snow Reports</Link>
              </Button>
            </div>
          </div>
        </header>

        <aside className="flex items-start gap-3 rounded-xl border border-watch/30 bg-watch/10 p-4 text-sm" aria-label="Preview data notice">
          <Snowflake className="mt-0.5 h-4 w-4 shrink-0 text-watch" />
          <p><strong className="font-semibold">Preview conditions:</strong> Resort figures on this page are sample data for planning the hub, not a live operations feed. Use each official resort link for current conditions before traveling.</p>
        </aside>

        <section className="glass aurora-border rounded-2xl p-4 sm:p-5" aria-labelledby="powder-heading">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-accent">
            <Sparkles className="h-4 w-4" />
            <h2 id="powder-heading">Fresh powder highlights · Preview 24-hour snowfall</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {powderResorts.map((resort) => (
              <div key={resort.id} className="flex items-center justify-between rounded-xl border border-accent/20 bg-card/70 p-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{resort.name}</div>
                  <div className="text-xs text-muted-foreground">{resort.city}</div>
                </div>
                <div className="ml-3 shrink-0 text-right">
                  <div className="font-display text-2xl text-accent">+{resort.past24HrInches}&quot;</div>
                  <div className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">Past 24h</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card/60 p-4 md:flex-row md:items-center">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-accent">
              <Thermometer className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold">Michigan wet-bulb snowmaking indicator</h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground">
                Snow guns rely on wet-bulb temperature. A reading at or below 27°F is generally favorable; colder readings can support drier, higher-quality machine-made snow. Resort operations still vary.
              </p>
            </div>
          </div>
          <Badge variant="outline" className="w-fit shrink-0 gap-1 border-accent/40 bg-accent/10 text-accent">
            <CheckCircle2 className="h-3 w-3" /> Statewide planner
          </Badge>
        </section>

        <section aria-label="Resort filters" className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-muted/40 p-1">
            {REGIONS.map((region) => (
              <Button
                key={region.id}
                type="button"
                variant={regionFilter === region.id ? "default" : "ghost"}
                size="sm"
                onClick={() => setRegionFilter(region.id)}
                className="h-9 text-xs"
                aria-pressed={regionFilter === region.id}
              >
                {region.label}
              </Button>
            ))}
            <Button
              type="button"
              variant={favoritesOnly ? "default" : "ghost"}
              size="sm"
              onClick={() => setFavoritesOnly((current) => !current)}
              className="h-9 text-xs"
              aria-pressed={favoritesOnly}
            >
              <Star className={favoritesOnly ? "fill-current" : undefined} /> Favorites ({favorites.length})
            </Button>
          </div>
          <div className="flex w-full flex-col gap-2 sm:flex-row xl:w-auto">
            <label className="sr-only" htmlFor="resort-sort">Sort resorts</label>
            <select
              id="resort-sort"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as ResortSort)}
              className="h-10 rounded-xl border border-border bg-background px-3 text-xs text-foreground"
            >
              <option value="featured">Featured order</option>
              <option value="fresh">Freshest snow</option>
              <option value="base">Deepest base</option>
              <option value="runs">Most open runs</option>
              <option value="name">Resort name A–Z</option>
            </select>
            <div className="relative w-full xl:w-64">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                aria-label="Search resorts or cities"
                placeholder="Search resort or city…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="h-10 rounded-xl pl-9 text-sm"
              />
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-live="polite" aria-label="Michigan ski resorts">
          {filteredResorts.map((resort) => {
            const runPercentage = Math.round((resort.openRuns / resort.totalRuns) * 100);
            return (
              <article key={resort.id} className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-accent/40">
                <div>
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-xl">{resort.name}</h2>
                      <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" /> {resort.city}, Michigan</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleFavorite(resort.id)}
                        aria-label={`${favorites.includes(resort.id) ? "Remove" : "Add"} ${resort.name} ${favorites.includes(resort.id) ? "from" : "to"} favorites`}
                        aria-pressed={favorites.includes(resort.id)}
                        title={favorites.includes(resort.id) ? "Remove from favorites" : "Save as favorite"}
                        className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-accent aria-pressed:text-accent"
                      >
                        <Star className={`h-4 w-4 ${favorites.includes(resort.id) ? "fill-current" : ""}`} />
                      </button>
                      <Badge variant="outline" className="text-[10px] uppercase">
                        {resort.region === "up" ? "U.P." : resort.region === "north-lp" ? "North LP" : "South LP"}
                      </Badge>
                    </div>
                  </div>

                  <div className="my-4 grid grid-cols-2 gap-2 rounded-xl border border-border/60 bg-muted/30 p-3 text-center">
                    <div>
                      <div className="font-display text-3xl text-accent">{resort.baseDepthInches}&quot;</div>
                      <div className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">Preview base depth</div>
                    </div>
                    <div>
                      <div className="font-display text-3xl text-primary">+{resort.past24HrInches}&quot;</div>
                      <div className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">Preview past 24h</div>
                    </div>
                  </div>

                  <dl className="space-y-2.5 text-xs text-muted-foreground">
                    <div className="flex items-center justify-between gap-3"><dt>Open runs</dt><dd className="font-semibold text-foreground">{resort.openRuns}/{resort.totalRuns} ({runPercentage}%)</dd></div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={`${resort.name} open runs`} aria-valuenow={runPercentage} aria-valuemin={0} aria-valuemax={100}>
                      <div className="h-full rounded-full bg-accent" style={{ width: `${runPercentage}%` }} />
                    </div>
                    <div className="flex items-center justify-between gap-3 pt-1"><dt>Lifts spinning</dt><dd className="font-semibold text-foreground">{resort.openLifts}/{resort.totalLifts}</dd></div>
                    <div className="flex items-center justify-between gap-3"><dt>Surface condition</dt><dd><Badge variant="secondary" className="text-[10px]">{resort.surface}</Badge></dd></div>
                    <div className="flex items-center justify-between gap-3"><dt>Snowmaking</dt><dd className="font-medium text-foreground">{resort.snowmakingStatus}</dd></div>
                  </dl>

                  <div className="mt-4 flex min-h-7 flex-wrap gap-1.5 border-t border-border/60 pt-3">
                    {resort.nightSkiing && <span className="inline-flex items-center gap-1 rounded-md border border-border bg-secondary px-2 py-1 text-[10px]"><Clock className="h-2.5 w-2.5" /> Night skiing</span>}
                    {resort.terrainPark && <span className="inline-flex items-center gap-1 rounded-md border border-border bg-secondary px-2 py-1 text-[10px]"><Flame className="h-2.5 w-2.5" /> Terrain park</span>}
                    {resort.nordicMiles > 0 && <span className="inline-flex items-center gap-1 rounded-md border border-border bg-secondary px-2 py-1 text-[10px]"><Snowflake className="h-2.5 w-2.5" /> {resort.nordicMiles} mi Nordic</span>}
                  </div>
                </div>

                <footer className="mt-4 flex items-center justify-between gap-3 border-t border-border/60 pt-4">
                  <div className="text-[11px] text-muted-foreground">Air {resort.currentTempF}°F · Wet-bulb {resort.wetBulbF}°F</div>
                  <a href={resort.websiteUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 shrink-0 items-center gap-1 text-xs font-medium text-accent hover:underline">
                    Official report <ExternalLink className="h-3 w-3" />
                  </a>
                </footer>
              </article>
            );
          })}
        </section>

        {filteredResorts.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
            <Mountain className="mx-auto mb-3 h-8 w-8 text-accent" />
            <p>{favoritesOnly && favorites.length === 0 ? "No favorite resorts yet. Select a resort's star to save it here." : "No ski areas match those filters."}</p>
            <Button variant="outline" className="mt-4" onClick={() => { setQuery(""); setRegionFilter("all"); setFavoritesOnly(false); }}>Clear filters</Button>
          </div>
        )}
      </main>
    </div>
  );
}
