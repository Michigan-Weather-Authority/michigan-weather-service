import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import {
  BookOpen,
  Search,
  ArrowLeft,
  ChevronDown,
  ShieldAlert,
  Radio,
  Mountain,
  Users,
  Settings,
  Bot,
  ExternalLink,
  HelpCircle,
  CheckCircle2,
  Sparkles,
  Flame,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/docs")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Documentation & Support Hub — MIWeather" },
      { name: "description", content: "User guides, alert explanations, spotter instructions, and support articles for MIWeather." },
      { property: "og:title", content: "MIWeather Documentation & Help" },
      { property: "og:description", content: "Official guides and support articles for Michigan Weather Authority features and tools." },
    ],
  }),
  component: DocsPage,
});

type CategoryId = "all" | "getting-started" | "alerts" | "spotters" | "tools" | "account";

type DocArticle = {
  id: string;
  category: CategoryId;
  title: string;
  blurb: string;
  tags: string[];
  readTime: string;
  appRoute?: string;
  routeLabel?: string;
  content: string[];
};

const CATEGORIES: { id: CategoryId; label: string; icon: any }[] = [
  { id: "all", label: "All Topics", icon: BookOpen },
  { id: "getting-started", label: "Getting Started", icon: Sparkles },
  { id: "alerts", label: "Severe Alerts & Radar", icon: ShieldAlert },
  { id: "spotters", label: "Spotter Network", icon: Users },
  { id: "tools", label: "Weather Tools", icon: Radio },
  { id: "account", label: "Account & Preferences", icon: Settings },
];

const ARTICLES: DocArticle[] = [
  {
    id: "welcome-hailey",
    category: "getting-started",
    title: "Welcome to MIWeather & Personalizing with Hailey",
    blurb: "How MIWeather tailors your forecast grid and role insights using our AI assistant.",
    tags: ["hailey", "onboarding", "roles", "personalization"],
    readTime: "2 min",
    appRoute: "/settings",
    routeLabel: "Tune in Settings",
    content: [
      "When you first visit MIWeather, Hailey greets you to help set up your primary Michigan county and user persona.",
      "You can select multiple roles such as Agriculture, Commuter, Marine & Boating, Outdoor Runner, Parent, or Spotter. Each role activates dedicated live widgets on your homepage.",
      "If you ever want to re-run your setup or change roles, head to Settings and click 'Retune with Hailey' or toggle your roles directly in the Role Selector bar on the homepage.",
    ],
  },
  {
    id: "alert-levels-guide",
    category: "alerts",
    title: "Understanding Weather Alerts: Warnings vs. Watches vs. Advisories",
    blurb: "A quick breakdown of how National Weather Service and MIWeather notification tiers work.",
    tags: ["alerts", "nws", "eas", "tornado", "winter"],
    readTime: "3 min",
    appRoute: "/alerts-map",
    routeLabel: "View Alerts Map",
    content: [
      "WARNING (Red/Orange): Severe weather is imminent or already occurring in your immediate area. Take protective action immediately (e.g., Tornado Warning, Blizzard Warning, Flash Flood Warning).",
      "WATCH (Yellow/Cyan): Conditions are favorable for hazardous weather to develop over the next several hours. Stay alert and review your emergency plan.",
      "ADVISORY (Purple/Gray): Weather conditions will cause significant inconvenience or hazardous travel, though not typically life-threatening if precautions are taken (e.g., Winter Weather Advisory, Wind Advisory).",
      "MIWeather Network Notifications & EAS: In addition to NWS broadcasts, the Michigan Weather Authority issues urgent localized statements and EAS warnings for high-impact regional storms.",
    ],
  },
  {
    id: "spotter-reporting-guide",
    category: "spotters",
    title: "Submitting Ground-Truth Storm Reports & Photos",
    blurb: "How to safely log hail measurements, funnel sightings, wind damage, and localized flooding.",
    tags: ["spotter", "skywarn", "hail", "damage", "verification"],
    readTime: "4 min",
    appRoute: "/reports",
    routeLabel: "Open Spotter Network",
    content: [
      "Real-time spotter reports help meteorologists and local communities verify what is happening under radar beams.",
      "Safety First: Never compromise your personal safety or violate traffic laws to photograph or report storm damage.",
      "Accurate Measurements: For hail, compare size to familiar objects (e.g., penny = 0.75\", quarter = 1.00\", golf ball = 1.75\"). For wind damage, report downed branches or structural impacts.",
      "Report Retention: Community storm reports remain active for 24 hours to keep the live situational map focused on current ground-truth events.",
    ],
  },
  {
    id: "spotter-verification",
    category: "spotters",
    title: "Spotter Credibility Tiers & SKYWARN Verification",
    blurb: "Requirements for earning verified badges and joining the staff triage review queue.",
    tags: ["verification", "skywarn", "badges", "staff"],
    readTime: "3 min",
    appRoute: "/spotter",
    routeLabel: "Apply for Verification",
    content: [
      "MIWeather features verified badge tiers to identify trusted field observers: SKYWARN Certified, Top Reporter, and Verified Spotter.",
      "Application Requirements: Accounts must be at least 7 days old, maintain valid SKYWARN spotter training (within 3 years), provide their home county, and agree to the Michigan Weather Authority Spotter Code of Conduct.",
      "Once approved by staff, your storm reports display a distinctive checkmark and receive prioritized placement on the active alert map.",
    ],
  },
  {
    id: "great-lakes-marine",
    category: "tools",
    title: "Great Lakes Marine Dashboard & Open Water Safety",
    blurb: "How to read wave heights, water temperatures, and open-lake marine gale warnings.",
    tags: ["marine", "lakes", "boating", "waves", "gale"],
    readTime: "3 min",
    appRoute: "/great-lakes",
    routeLabel: "Open Great Lakes Hub",
    content: [
      "The Great Lakes hub covers Lake Michigan, Lake Superior, Lake Huron, Lake Erie, and Lake St. Clair with dedicated sub-tabs.",
      "Marine Zones vs. County Borders: Marine alerts (Small Craft Advisories, Gale Warnings, Storm Warnings) are mapped to dedicated nearshore and open-water NOAA marine zones rather than land counties.",
      "Buoy telemetry includes surface water temperatures, significant wave heights, dominant wave periods, and peak wind gusts recorded across open waters.",
    ],
  },
  {
    id: "snow-report-guide",
    category: "tools",
    title: "Michigan Ski & Winter Sports Hub Guide",
    blurb: "Sorting resorts by fresh powder, base depths, and understanding wet-bulb snowmaking windows.",
    tags: ["ski", "snowboard", "powder", "resorts", "winter"],
    readTime: "3 min",
    appRoute: "/snow-report",
    routeLabel: "Open Ski Hub",
    content: [
      "The Ski Hub tracks 15 premier ski and snowboard destinations across the Upper and Lower Peninsulas.",
      "Favorites & Quick Sorting: Star your favorite resorts to pin them to the top or filter by 'Favorites Only'. You can also sort by 24h Fresh Snow, Base Depth, Open Runs, or Alphabetical order.",
      "Snowmaking Potential: Calculated using the local wet-bulb temperature. When wet-bulb readings drop below 28°F with low humidity, resort snow guns can operate at peak efficiency.",
    ],
  },
  {
    id: "snow-day-calculator",
    category: "tools",
    title: "Snow Day Probability Engine & ZIP Code Support",
    blurb: "How school closure odds are calculated from snow depth, ice accretion, and temperature.",
    tags: ["snow day", "schools", "calculator", "zip"],
    readTime: "2 min",
    appRoute: "/snow",
    routeLabel: "Open Snow Day Calc",
    content: [
      "The Snow Day Calculator supports every 5-digit ZIP code across Michigan.",
      "Our formula factors in forecast snowfall totals during the commute window (4 AM – 8 AM), freezing rain/ice accumulation thresholds, and extreme wind chill advisories.",
      "Results are probability estimations intended for planning convenience; official closure determinations always remain with local school districts.",
    ],
  },
  {
    id: "passwords-and-privacy",
    category: "account",
    title: "Password-Only Security & Privacy Protections",
    blurb: "Our durable security philosophy: clean credentials with zero unnecessary 2FA friction.",
    tags: ["password", "security", "privacy", "data"],
    readTime: "2 min",
    appRoute: "/privacy",
    routeLabel: "Read Privacy Policy",
    content: [
      "MIWeather uses secure password-only authentication provided by Lovable Cloud backend infrastructure. We do not impose cumbersome SMS or multi-factor delays when checking severe weather.",
      "Location Privacy: Your device GPS coordinates are only used locally to calculate nearby weather and can be revoked at any time. Public storm reports show generalized, rounded coordinates to protect home privacy.",
      "Self-Account Deletion: You can permanently erase your account, notification tokens, and saved preferences at any time from Settings or the dedicated deletion route.",
    ],
  },
];

export default function DocsPage() {
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState<CategoryId>("all");
  const [expandedId, setExpandedId] = useState<string | null>("welcome-hailey");

  const filteredArticles = useMemo(() => {
    return ARTICLES.filter((art) => {
      const matchCat = selectedCat === "all" || art.category === selectedCat;
      const q = search.trim().toLowerCase();
      if (!q) return matchCat;

      const matchText =
        art.title.toLowerCase().includes(q) ||
        art.blurb.toLowerCase().includes(q) ||
        art.tags.some((t) => t.toLowerCase().includes(q)) ||
        art.content.some((c) => c.toLowerCase().includes(q));

      return matchCat && matchText;
    });
  }, [search, selectedCat]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      {/* Top Header */}
      <div className="pb-4 border-b border-border space-y-2">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" asChild className="-ml-2 h-7 px-2">
            <Link to="/">
              <ArrowLeft className="h-4 w-4 mr-1" /> Home
            </Link>
          </Button>
          <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
            Help Center
          </span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl flex items-center gap-2.5">
              <BookOpen className="h-7 w-7 text-accent" />
              MIWeather Documentation
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              User manuals, alert severity explainers, spotter guidelines, and technical help.
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="gap-1.5 self-start sm:self-auto">
            <Link to="/status">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              System Status
            </Link>
          </Button>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search support articles, radar guides, snow tools, alert types..."
          className="pl-10 h-11 text-sm bg-card border-border"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-muted-foreground hover:text-foreground"
          >
            Clear
          </button>
        )}
      </div>

      {/* Category Pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const active = selectedCat === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCat(cat.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors border ${
                active
                  ? "bg-accent text-accent-foreground border-accent shadow-sm"
                  : "bg-card border-border text-muted-foreground hover:text-foreground hover:border-border/80"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Articles Count & Status */}
      <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
        <span>Showing {filteredArticles.length} of {ARTICLES.length} articles</span>
        {search && <span>Filtered by &ldquo;{search}&rdquo;</span>}
      </div>

      {/* Articles List / Accordions */}
      <div className="space-y-3">
        {filteredArticles.length === 0 ? (
          <div className="text-center py-12 rounded-2xl border border-dashed border-border bg-card/40 p-6 space-y-3">
            <HelpCircle className="h-10 w-10 text-muted-foreground mx-auto" />
            <h3 className="font-semibold text-base">No matching support articles</h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              We couldn&apos;t find any articles matching your search query. Try broader keywords or select All Topics above.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch("");
                setSelectedCat("all");
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          filteredArticles.map((art) => {
            const isExpanded = expandedId === art.id;
            return (
              <div
                key={art.id}
                className={`rounded-xl border transition-all ${
                  isExpanded
                    ? "border-accent/40 bg-card shadow-sm"
                    : "border-border bg-card/60 hover:border-border/80"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : art.id)}
                  className="w-full text-left p-4 sm:p-5 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-display font-semibold text-base sm:text-lg text-foreground">
                        {art.title}
                      </h3>
                      <Badge variant="outline" className="text-[10px] font-mono uppercase bg-muted/50 border-border">
                        {art.readTime}
                      </Badge>
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {art.blurb}
                    </p>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 text-muted-foreground shrink-0 transition-transform duration-200 mt-1 ${
                      isExpanded ? "rotate-180 text-accent" : ""
                    }`}
                  />
                </button>

                {isExpanded && (
                  <div className="px-4 pb-5 sm:px-5 sm:pb-5 pt-1 border-t border-border/60 space-y-4">
                    <div className="space-y-2.5 text-sm leading-relaxed text-foreground/90">
                      {art.content.map((paragraph, idx) => (
                        <p key={idx}>{paragraph}</p>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-border/40 text-xs">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {art.tags.map((tag) => (
                          <span
                            key={tag}
                            className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-muted text-muted-foreground"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      {art.appRoute && (
                        <Button asChild size="sm" variant="outline" className="h-7 text-xs font-mono gap-1 shrink-0 self-start sm:self-auto">
                          <Link to={art.appRoute}>
                            {art.routeLabel ?? "Open Tool"}
                            <ExternalLink className="h-3 w-3 ml-1" />
                          </Link>
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* AI Assistant Contact Box */}
      <div className="rounded-2xl border border-accent/30 bg-accent/5 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2.5 rounded-xl bg-accent text-accent-foreground shrink-0">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-base text-foreground">
              Can&apos;t find what you&apos;re looking for?
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Ask Hailey, our onboard AI meteorology and site assistant. Click the Hailey icon in the bottom corner anytime.
            </p>
          </div>
        </div>
        <Button asChild variant="outline" size="sm" className="font-mono text-xs shrink-0 self-start sm:self-auto">
          <Link to="/settings">
            Preferences &amp; Settings →
          </Link>
        </Button>
      </div>

      {/* Footer */}
      <footer className="text-center pt-4 border-t border-border text-xs text-muted-foreground">
        MIWeather is maintained by the Michigan Weather Authority. For live platform status, check{" "}
        <Link to="/status" className="text-accent hover:underline">
          /status
        </Link>
        .
      </footer>
    </div>
  );
}
