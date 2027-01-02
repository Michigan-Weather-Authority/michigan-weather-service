import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, ChevronDown, Search, Filter } from "lucide-react";
import { effectiveStatuses, type StatusId } from "@/lib/changelog-status";

export const Route = createFileRoute("/changelog")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Changelog — MIWeather" },
      {
        name: "description",
        content: "Release notes and version history for the Michigan Weather Authority.",
      },
      { property: "og:title", content: "MIWeather Changelog" },
      { property: "og:description", content: "What's new at Michigan Weather Authority." },
    ],
  }),
  component: ChangelogPage,
});

type Status = { id: StatusId; label: string; desc: string; cls: string };

const STATUSES: Status[] = [
  { id: "revamp",      label: "Revamp",            desc: "Full visual or architectural rewrite of an area",         cls: "bg-violet-glow/20 text-violet-glow border border-violet-glow/40" },
  { id: "major",       label: "Major",             desc: "Breaking changes — review before upgrading",              cls: "bg-severe text-white" },
  { id: "minor",       label: "Minor",             desc: "New features, fully backwards compatible",                cls: "bg-accent text-accent-foreground" },
  { id: "patch",       label: "Patch",             desc: "Bug fixes and small polish, no new features",             cls: "bg-muted text-muted-foreground border border-border" },
  { id: "emergency",   label: "Emergency Update",  desc: "Hot-shipped fix for a critical or security issue",        cls: "bg-destructive text-destructive-foreground alert-pulse" },
  { id: "pre-release", label: "Pre-Release",       desc: "Shipped before general availability — expect rough edges", cls: "bg-warning text-white" },
  { id: "pre-alpha",   label: "Pre-Alpha",         desc: "Earliest internal builds, things will break",             cls: "bg-statement/30 text-statement border border-statement/50" },
  { id: "alpha",       label: "Alpha",             desc: "Feature-incomplete preview for early testers",            cls: "bg-statement/50 text-white" },
  { id: "open-beta",   label: "Open-Beta",         desc: "Public beta, anyone can opt in",                          cls: "bg-watch text-black" },
  { id: "closed-beta", label: "Closed-Beta",       desc: "Beta limited to invited testers and design partners",     cls: "bg-watch/40 text-watch border border-watch/60" },
  { id: "rc",          label: "Release Candidate", desc: "Final candidate — shipping unless we find regressions",   cls: "bg-advisory text-black" },
  { id: "stable",      label: "Stable",            desc: "Generally available, recommended for everyone",           cls: "bg-accent/20 text-accent border border-accent/50" },
  { id: "lts",         label: "LTS",               desc: "Long-term support — extended maintenance window",         cls: "bg-cyan-glow/20 text-cyan-glow border border-cyan-glow/40" },
  { id: "lts-patch",   label: "LTS Patch",         desc: "Maintenance or security-only update for an LTS version",  cls: "bg-cyan-glow/10 text-cyan-glow border border-cyan-glow/30" },
  { id: "lts-minor-addition", label: "LTS Minor Addition", desc: "Minor Addition to LTS Version",                   cls: "bg-cyan-glow/10 text-cyan-glow border border-cyan-glow/30" },
  { id: "eol",         label: "EOL",               desc: "End of life — no longer supported, please upgrade",       cls: "bg-foreground/10 text-muted-foreground border border-border line-through" },
  { id: "security",     label: "Security",           desc: "Patches for vulnerabilities or access control fixes",     cls: "bg-destructive/20 text-destructive border border-destructive/50" },
  { id: "bug-fix",      label: "Bug Fix",            desc: "Fixes for unexpected application behavior or UI glitches", cls: "bg-warning/20 text-warning border border-warning/50" },
  { id: "build-hotfix", label: "Build Error Hotfix", desc: "Urgent fix for pipeline, syntax, or bundler build errors", cls: "bg-severe/20 text-severe border border-severe/50 font-mono" },
  { id: "depreciated", label: "Depreciated", desc: "A feature included in this update has since been removed", cls: "bg-muted text-muted-foreground border border-border" },
  { id: "coming", label: "Coming Soon", desc: "Feature sneak peek", cls: "bg-accent/20 text-accent border border-accent/40" },
  { id: "beta-update", label: "Beta Update", desc: "A small update to a specific beta program", cls: "bg-warning/20 text-warning border border-warning/40" },
  { id: "feature", label: "New Feature", desc: "Introduces a new capability", cls: "bg-accent/20 text-accent border border-accent/40" },
  { id: "enhancement", label: "Enhancement", desc: "Improves an existing feature", cls: "bg-accent/20 text-accent border border-accent/40" },
  { id: "performance", label: "Performance", desc: "Improves speed or reduces resource usage", cls: "bg-cyan-glow/20 text-cyan-glow border border-cyan-glow/40" },
  { id: "accessibility", label: "Accessibility", desc: "Improves keyboard, screen reader, or visual accessibility", cls: "bg-accent/20 text-accent border border-accent/40" },
  { id: "design", label: "Design Update", desc: "Changes layout or visual presentation", cls: "bg-violet-glow/20 text-violet-glow border border-violet-glow/40" },
  { id: "mobile", label: "Mobile", desc: "Improves the experience on phones and tablets", cls: "bg-cyan-glow/20 text-cyan-glow border border-cyan-glow/40" },
  { id: "desktop", label: "Desktop", desc: "Improves the experience on larger screens", cls: "bg-cyan-glow/20 text-cyan-glow border border-cyan-glow/40" },
  { id: "navigation", label: "Navigation", desc: "Improves menus, links, and finding your way around", cls: "bg-accent/20 text-accent border border-accent/40" },
  { id: "personalization", label: "Personalization", desc: "Updates role-driven preferences or personalized insights", cls: "bg-violet-glow/20 text-violet-glow border border-violet-glow/40" },
  { id: "theme", label: "Theme", desc: "Adds or improves a visual theme", cls: "bg-violet-glow/20 text-violet-glow border border-violet-glow/40" },
  { id: "ai", label: "AI Update", desc: "Updates AI-powered capabilities", cls: "bg-violet-glow/20 text-violet-glow border border-violet-glow/40" },
  { id: "hailey", label: "Hailey Update", desc: "Changes Hailey chat, onboarding, or staff assistance", cls: "bg-violet-glow/20 text-violet-glow border border-violet-glow/40" },
  { id: "alerts", label: "Alerts", desc: "Updates weather alerts or broadcast tools", cls: "bg-warning/20 text-warning border border-warning/40" },
  { id: "forecast", label: "Forecast", desc: "Updates forecast displays or weather outlooks", cls: "bg-cyan-glow/20 text-cyan-glow border border-cyan-glow/40" },
  { id: "radar", label: "Radar", desc: "Updates radar imagery or controls", cls: "bg-cyan-glow/20 text-cyan-glow border border-cyan-glow/40" },
  { id: "maps", label: "Maps", desc: "Improves geographic layers or map interactions", cls: "bg-cyan-glow/20 text-cyan-glow border border-cyan-glow/40" },
  { id: "spotter", label: "Spotter Update", desc: "Updates spotter reports, verification, or staff review", cls: "bg-accent/20 text-accent border border-accent/40" },
  { id: "great-lakes", label: "Great Lakes", desc: "Updates lake weather or marine information", cls: "bg-cyan-glow/20 text-cyan-glow border border-cyan-glow/40" },
  { id: "winter-sports", label: "Winter Sports", desc: "Updates ski, snow, or winter recreation features", cls: "bg-cyan-glow/20 text-cyan-glow border border-cyan-glow/40" },
  { id: "notifications", label: "Notifications", desc: "Updates delivery or notification preferences", cls: "bg-warning/20 text-warning border border-warning/40" },
  { id: "privacy", label: "Privacy", desc: "Improves personal data handling or privacy controls", cls: "bg-accent/20 text-accent border border-accent/40" },
  { id: "authentication", label: "Sign-In Update", desc: "Updates account access or sign-in behavior", cls: "bg-accent/20 text-accent border border-accent/40" },
  { id: "reliability", label: "Reliability", desc: "Improves stability, recovery, or service resilience", cls: "bg-accent/20 text-accent border border-accent/40" },
  { id: "data-quality", label: "Data Quality", desc: "Corrects or improves weather data accuracy and freshness", cls: "bg-cyan-glow/20 text-cyan-glow border border-cyan-glow/40" },
  { id: "integration", label: "Integration", desc: "Adds or updates a connection to another service", cls: "bg-cyan-glow/20 text-cyan-glow border border-cyan-glow/40" },
  { id: "compatibility", label: "Compatibility", desc: "Improves support across browsers or devices", cls: "bg-accent/20 text-accent border border-accent/40" },
  { id: "maintenance", label: "Maintenance", desc: "Routine upkeep without major user-facing changes", cls: "bg-muted text-muted-foreground border border-border" },
  { id: "refactor", label: "Refactor", desc: "Reorganizes internal code without intentionally changing behavior", cls: "bg-muted text-muted-foreground border border-border" },
  { id: "documentation", label: "Documentation", desc: "Updates help, guides, or project documentation", cls: "bg-muted text-muted-foreground border border-border" },
  { id: "dependency-update", label: "Dependency Update", desc: "Updates libraries or supporting tools", cls: "bg-muted text-muted-foreground border border-border" },
  { id: "rollback", label: "Rollback", desc: "Reverts a previous change to recover expected behavior", cls: "bg-warning/20 text-warning border border-warning/40" },
  { id: "restored", label: "Restored", desc: "Brings back a previously removed or unavailable feature", cls: "bg-accent/20 text-accent border border-accent/40" },
  { id: "mwa-new-app", label: "Michigan Weather Authority New App", desc: "A new Michigan Weather Authority app, sometimes not relating to MIWeather", cls: "bg-warning/20 text-warning border border-warning/40" },
];

const STATUS_MAP = Object.fromEntries(STATUSES.map((s) => [s.id, s])) as Record<StatusId, Status>;

type Entry = {
  version: string;
  date: string;
  status: StatusId | StatusId[];
  title: string;
  description?: string;
  bullets: string[];
};

const ENTRIES: Entry[] = [
  {
    version: "5.4.0",
    date: "Jan 2, 2027",
    status: ["feature", "security", "documentation"],
    title: "MIWeather Newsroom & Quantum-Secure Roadmap",
    description: "A new home for announcements, starting with our plan to go quantum-secure by March 15.",
    bullets: [
      "Added the /news Newsroom with a featured story, search, topic filters and reading times.",
      "Article pages include a table of contents, copy-link sharing, a source list, a roadmap timeline and a live deadline countdown.",
      "Published our first article on post-quantum cryptography and our March 15, 2027 quantum-secure deadline.",
      "Added News to the desktop sidebar and the mobile menu.",
    ],
  },
      {
    version: "5.3.6",
    date: "Dec 19, 2026",
    status: ["reliability", "integration", "maintenance"],
    title: "Automated Daily Backups & Healthcheck Telemetry",
    description: "Added automated nightly repository snapshots and proactive cron heartbeats with Hyperping.",
    bullets: [
      "Added an automated daily backup workflow that archives the repository every midnight into date-structured archives (backups/YYYY/MM/DD.tar.gz).",
      "Configured Hyperping cron healthchecks with start-and-completion tracking to monitor scheduled background tasks.",
      "Integrated hourly NWS alert sync telemetry to verify active Michigan weather data availability without false alerts.",
      "Ensures zero data loss and automated downtime detection across all background services.",
    ],
  },
  {
    version: "5.3.3",
    date: "Dec 19, 2026",
    status: ["feature", "accessibility"],
    title: "Keyboard Shortcut Cheatsheet",
    description: "Press ? anywhere in MIWeather to see every available keyboard shortcut.",
    bullets: [
      "Added a keyboard shortcuts dialog that opens with the ? key from any page.",
      "Lists the R, A, F, S, / and ? shortcuts with a short description of each.",
      "The ? key is ignored while typing in search boxes, inputs, and text areas.",
      "Close the dialog with Esc, by clicking outside it, or with the close button.",
    ],
  },
  {
    version: "5.3.4",
    date: "Dec 19, 2026",
    status: ["feature", "enhancement"],
    title: "Shareable ZIP Code Links",
    description:
      "Bookmark or share a direct link to any Michigan town's dashboard with ?zip=, such as /?zip=48381 for Milford.",
    bullets: [
      "Opening /?zip=<Michigan ZIP> loads that town's weather directly, ahead of your saved or profile location.",
      "Choosing a different city or ZIP now updates the ?zip= value in the address bar without reloading the page.",
      "Invalid, unknown, or out-of-state ZIP values are ignored safely and removed from the address bar.",
      "Added unit tests for reading and validating the ?zip= value.",
    ],
  },
  {
    version: "5.3.5",
    date: "Dec 19, 2026",
    status: ["bug-fix", "winter-sports", "maintenance"],
    title: "Snow Day Calculator: Regional Weighting Tests & ZIP Fixes",
    description:
      "Added automated tests for the Snow Day Calculator's regional weighting and fixed several ZIP codes that opened the wrong region.",
    bullets: [
      "Added a calculateSnowDayOdds() helper that weights the same storm by 5 regional winter-resilience tiers, from the U.P. (most resilient) to Metro Detroit (least).",
      "Added unit tests for all 5 tiers, extreme cold, crippling freezing rain, 0 in. snowfall, and invalid ZIP codes. Run them with bun test or npm test.",
      "ZIP lookup now uses each region's county list first: Gaylord-area ZIPs open the Gaylord / Cadillac region, and Grand Rapids and Lansing ZIPs no longer open Metro Detroit.",
      "Invalid or out-of-state ZIP codes are rejected by the region lookup instead of defaulting to Metro Detroit.",
    ],
  },
  {
    version: "5.3.2",
    date: "Dec 18, 2026",
    status: ["bug-fix", "enhancement"],
    title: "Michigan ZIP Code Validation & Inline Feedback",
    description: "Added reusable 5-digit Michigan ZIP validation and clear inline feedback for invalid or out-of-state ZIP entries.",
    bullets: [
      "Added isValidMichiganZip() and getZipValidationError() helpers covering the Michigan ZIP range (48001–49971).",
      "Updated the city/ZIP search to show a clear inline message when an incomplete or out-of-state numeric ZIP is entered.",
      "Added unit tests for valid boundaries, out-of-state ZIPs, and malformed inputs.",
    ],
  },
  {
    version: "5.3.1",
    date: "Dec 17, 2026",
    status: ["reliability", "integration", "maintenance"],
    title: "Dedicated Off-Site System Status on Hyperping",
    description: "System status monitoring has transitioned offsite to Hyperping for resilient, independent telemetry.",
    bullets: [
      "Migrated live system status and service telemetry to an independent off-site monitor at https://miweather.hyperping.app/.",
      "Redesigned the onsite /status route into a dedicated gateway detailing the move and directing users to Hyperping.",
      "Updated global footer links to target the official Hyperping status portal.",
      "Ensures uptime reporting and incident notifications remain accessible even during infrastructure downtime.",
    ],
  },
  {
    version: "5.3.0",
    date: "Dec 17, 2026",
    status: ["feature", "great-lakes", "enhancement"],
    title: "Great Lakes Marine Overhaul: Live Fleet Radar & Shipwrecks",
    description: "A complete redesign of /great-lakes featuring live freighter tracking, bathymetric water depth points, and famous Great Lakes shipwrecks.",
    bullets: [
      "Rebuilt the Great Lakes Marine Hub with multi-tab navigation across Marine Weather, Fleet Radar, Depth Points, and Shipwrecks.",
      "Added Great Lakes Fleet Radar tracking iconic 1,000-footers, classic steam freighters, and USCG icebreakers with cargo, dimensions, speeds, and maritime lore.",
      "Introduced an interactive Bathymetric Depth Explorer detailing water depths, lakebed geology, coordinates, and navigation hazards from Lake Superior's 1,333-ft abyss to the Mackinac Bridge narrows.",
      "Added the Great Lakes Shipwrecks Archive highlighting legendary wrecks (SS Edmund Fitzgerald, SS Carl D. Bradley, Daniel J. Morrell, Rouse Simmons) with dive depth and casualty records.",
      "Upgraded NOAA buoy and wave modeling displays for Lake Superior, Michigan, Huron, St. Clair, Erie, and the Straits of Mackinac.",
    ],
  },
  {
    version: "5.2.1",
    date: "Dec 16, 2026",
    status: ["dependency-update"],
    title: "Dependency Updates for Node.js and React/TanStack",
    description: "Dependency updates",
    bullets: [
      "Node.js and React/TanStack updated to latest version.",
    ],
  },
  {
    version: "Michigan Weather Authority: NEW APP!",
    date: "Dec 16, 2026",
    status: ["mwa-new-app"],
    title: "Say hello to NAAI, our new app",
    description: "Say hello to NAAI, our ACCURATE school snow day predictor",
    bullets: [
      "Welcome to NAAI, our brand new, accurate snow day predictor that uses atmospheric data to calculate snow day chance. To learn more, go to our NAAI Github Repository to download the file and begin using.",
    ],
  },
  {
    version: "5.2.0",
    date: "Dec 13, 2026",
    status: ["feature", "ai", "navigation", "personalization"],
    title: "Meet MIWeather Assistant",
    description: "A new name, a dedicated AI home, and more ways to make Michigan weather make sense.",
    bullets: [
      "Hailey is now MIWeather Assistant across chat, onboarding, support, and staff recommendations.",
      "Added /ai and desktop/mobile navigation links, powered by our existing Gemini API connection with a provider-returned model picker.",
      "Added conversational follow-ups, quick-start weather prompts, optional location context, and Quick Answer, Explain It, and Action Checklist styles.",
      "Updated the floating chat widget with model selection and a shortcut to the full AI page; copy answers or clear the current conversation.",
      "A first-visit announcement introduces MIWeather Assistant after this update, without interrupting existing onboarding.",
      "Added clear AI limitations and direct links to live alerts and forecasts. AI explanations are not official weather warnings or flight briefings.",
    ],
  },
  {
    version: "5.1.0",
    date: "Dec 12, 2026",
    status: ["major", "feature"],
    title: "I'm done saying Last, so let's call this v5.1.0:)",
    description:
      "Major milestone release introducing the Michigan Aviation & METAR Flight Hub, new Certified Build Tester (CBT) portal, and self-checking diagnostics.",
    bullets: [
      "Launched /aviation terminal flight hub with decoded METAR observations, ceiling minimums, runway winds, and flight categories (VFR, MVFR, IFR, LIFR) for DTW, GRR, LAN, TVC, and across Michigan.",
      "Rebuilt /beta early access portal with Certified Build Tester (CBT) qualification exam and per-track passcode authentication.",
      "Direct testing contact and feedback routed directly to greenhenry441@gmail.com.",
      "Updated /status real-time telemetry testing system.",
    ],
  },
  {
    version: "5.0.0 RC-C",
    date: "Dec 12, 2026",
    status: ["feature", "navigation", "ai", "rc", "coming"],
    title: "The Last Last LAST Update of 2026",
    description: "Maybe! I enjoy updating things. More AI features coming in January!",
    bullets: [
      "Added live self-checking /status route continuously testing NWS alerts, gridpoints, Great Lakes marine feeds, and backend database latency every 10 seconds.",
      "Added /docs support & documentation center with categorized guides for spotters, severe weather alerts, ski powder tracking, and account security.",
      "Linked Status and Docs directly into the desktop and mobile weather navigation rails.",
      "January 2027 sneak peek: Major AI weather intelligence upgrades and new Hailey capabilities coming early next month!",
    ],
  },
  {
    version: "5.0.0 RC-B",
    date: "Dec 12, 2026",
    status: "bug-fix",
    title: "Last Last Update of 2026",
    description: "Now we mean it!",
    bullets: [
      "Fixed role insight buttons and Edit being blocked by an overlapping empty section on the homepage.",
      "Verified signed-in insight switching and role preference editing on desktop and mobile without changing weather data.",
    ],
  },
  {
    version: "5.0.0 RC-A",
    date: "Dec 10, 2026",
    status: "major",
    title: "Last Update of 2026!",
    description: "This will be the last update of 2026. More to come in January!",
    bullets: [
      "Filter the statewide map and alert list together by warnings, watches, advisories, marine products, or EAS and network broadcasts.",
      "See live alert counts on every filter and search active alerts by product name, county, or marine area.",
      "Tap or keyboard-select a county or marine zone to keep its alert details visible on mobile and desktop.",
      "Added clear-search, clear-filter, and no-results recovery controls without changing alert data or refresh behavior.",
      "Save favorite ski resorts with the new star button; favorites stay on your device between visits.",
      "Use Favorites filter to build a personal shortlist of favorite Michigan ski areas.",
      "Sort resorts by freshest snow, deepest base, highest share of open runs, or name A-Z.",
      "Improved empty results with a clear filters action and guidance for first time favorites.",
      "New Ski and Winter Sports hub with 15 Michigan Resorts across the UP and Lower Peninsula.",
      "Search by resort or city, filter by region, and compare preview base depths, 24-hour snowfall, open runs, lifts, surface conditions and snow making windows.",
      "Changelog now has description property.",
      "Changelog now has dropdown.",
    ],
  },
  {
    version: "4.2.0",
    date: "Dec 3, 2026",
    status: "lts-minor-addition",
    title: "Holiday Season, v1 Throwback, & Spotter Verification",
    bullets: [
      "Christmas announcement banner with a live countdown to December 25.",
      "New Christmas theme: pine green, candy-cane red, and warm gold.",
      "New v1 Throwback theme brings back the original app look and drop logo.",
      "Spotter verification applications with requirements, reviewed by staff in Command.",
      "Command can delete spotter reports and see who sent them; reports auto-delete after 24 hours and when Hailey's action is applied.",
    ],
  },
  {
    version: "4.1.0",
    date: "Dec 1, 2026",
    status: "lts-minor-addition",
    title: "Spotter Credibility Badges, Hailey Staff Triage, & Live Outage/Road Overlay",
    bullets: [
      "Spotter Credibility Tiers: Awarded verified badges (SKYWARN Certified, Top Reporter, and Verified Spotter) based on community confirmations and certified spotter training.",
      "Hailey for Staff: Added automated AI report triage in the Command Console to evaluate citizen storm reports and recommend 1-click MIWeather Network Notifications.",
      "Live Grid & MDOT Telemetry: Integrated DTE Energy and Consumers Energy county-level outage counters alongside real-time MDOT MiDrive winter road conditions and Track-A-Plow active fleet counters.",
      "Commuter Index Enhancements: Commuter dashboard cards now feature real-time highway corridor statuses and flash-freeze monitoring across I-94, I-96, I-75, and US-131.",
    ],
  },
  {
    version: "4.0.1",
    date: "Nov 15, 2026",
    status: "stable",
    title: "Security fixes, build error fixes, and changelog edit",
    bullets: [
      "3.11.0 and below entries have been marked End of Life.",
      "Security changes and bug fixes.",
      "Fixed changelog build error.",
      "Fixed changelog page with legacy brand reductions and eliminations.",
    ],
  },
  {
    version: "3.11.0",
    date: "Nov 14, 2026",
    status: "eol",
    title: "Project MIWeather: Sunsetting MWS for a Total Rebirth",
    bullets: [
      "🌙 Sunsetting Michigan Weather Service this November to make a major transition to MIWeather by Michigan Weather Authority.",
      "New Identity: Brand, official logo, and refreshed color system under the Michigan Weather Authority umbrella.",
      "Entire Look of Site: Same trusted data and NWS alerts, but an entirely redesigned, high-contrast, modern interface.",
      "Hailey (AI Weather Bot): Conversational assistant powered by Google Gemini Flash — plain-English storm explanations, morning voice briefings, and zero credit quotas.",
      "Multi-Role Personalization: Tailor your feed and alerts for Agriculture, Office Commuters, Boaters/Marine, Runners, Parents/Schools, and Storm Spotters.",
      "Interactive Onboarding: Hailey walks new signups through a quick setup to dial in their location and role-specific needs.",
      "Drag-and-Drop Dashboard: Reorder and toggle metric cards directly on the home screen to keep what matters most at the top.",
      "New Michigan Diagnostics: Lake-Effect Snow Potential Index (LES-PI), Great Lakes wave heights, and pavement flash-freeze warnings.",
      "Redone Status Page: Live operational health monitors for Open-Meteo, NWS Alert Feeds, Push Notification Dispatchers, and Radar feeds.",
      "Current MWS operations, alerts, and forecasts remain 100% active and supported through the November transition.",
      "🌐 New Web Address: As part of the November transition, our site URL is moving to https://miweatherapp.lovable.app. Make sure you remember that before we switch links!",
    ],
  },
  {
    version: "3.10.0",
    date: "Nov 14, 2026",
    status: "eol",
    title: "Mobile menu + moon phase",
    bullets: [
      "New menu button on phones opens every page: alerts, forecasts, satellite, tools, spotter reports, settings and more.",
      "Header no longer sits under the iPhone notch when MWS is installed as an app.",
      "Site status banners now show beside the sidebar instead of hiding behind it.",
      "Spotter reports can now be deleted by the person who sent them, and by the admin.",
      "New tonight's moon card shows the moon phase, how much is lit, and days until full moon.",
    ],
  },
  {
    version: "3.9.0",
    date: "Nov 12, 2026",
    status: "eol",
    title: "The road to iOS + Android",
    bullets: [
      "Michigan Weather Service is now part of Michigan Weather Authority, its parent company, which owns other weather-related services.",
      "Added permanent self-service account deletion in Settings and on a dedicated public page, including personal records and uploaded storm photos.",
      "Added Privacy Policy and Terms of Use pages describing accounts, location, notifications, embeds, analytics, and weather-service limitations.",
      "New iOS + Android release page tracks preparation for the App Store and Google Play. No launch date or store availability is confirmed yet.",
      "Retired the Scriptable iPhone widget offering; old widget links now redirect to mobile release information.",
      "New next-12-hours briefing highlights the temperature range, peak precipitation chance, and local alert count using the existing forecast.",
      "Listen to your local forecast with a new read-aloud button on supported devices, with a stop control.",
    ],
  },
  {
    version: "3.8.0",
    date: "Nov 11, 2026",
    status: "eol",
    title: "New Sunset theme",
    bullets: [
      "Introducing Sunset — warm amber highlights over a dusky plum background, with a soft peach light mode.",
      "Matching amber favicons for dark and light mode.",
      "Pick it any time in Settings → Theme.",
    ],
  },
  {
    version: "3.7.1",
    date: "Nov 11, 2026",
    status: "eol",
    title: "Security hardening",
    bullets: [
      "Spotter reports can now only be read directly by the person who sent them; the public feed still hides identities and rounds locations to about 1 km.",
      "Storm photos are no longer downloadable by anyone — only the uploader can open them from storage, and shared photos use private links.",
    ],
  },
  {
    version: "3.7.0",
    date: "Nov 11, 2026",
    status: "eol",
    title: "Independent again + faster sign-up",
    bullets: [
      "Michigan Weather Service has parted ways with phosphorous and is once again independent. All phosphorous branding has been removed.",
      "Sign-up no longer requires email verification — create an account and you're signed in instantly.",
      "Added a show/hide password toggle on the sign-in page.",
      "New keyboard shortcuts on the home page: R satellite, A alerts, F forecasts, S settings, / changelog.",
      "The home header now greets you based on the time of day.",
      "Added Share and Back to top buttons in the home page footer.",
      "Lakefront theme and iPhone widget page (from the recent redesign) are now officially logged.",
    ],
  },
  {
    version: "3.6.0",
    date: "Sep 10, 2026",
    status: "eol",
    title: "Now part of the phosphorous family",
    bullets: [
      "Michigan Weather Service is now Michigan Weather Service by phosphorous — phosphorous is the parent company, owned by Henry Green.",
      "Added the phosphorous wordmark and a link to phosphorous.surge.sh in the site footers, with a dark-mode-aware variant.",
      "Header sub-line now reads PRISM · LIVE · BY PHOSPHOROUS.",
    ],
  },
  {
    version: "3.5.0",
    date: "Jul 22, 2026",
    status: "eol",
    title: "Michigan Weather Service rebrand + Prism theme",
    bullets: [
      "Renamed the app to Michigan Weather Service (MWS). New name across the header, footer, share cards, PWA manifest, and iOS home-screen title.",
      "Added a fifth theme — Prism — now the default: iridescent violet + cyan gradients on a deep indigo canvas.",
      "New Prism typography: Space Grotesk display paired with Inter Variable body.",
      "Prism favicon mark with matching dark/light variants that auto-swap with the mode.",
      "PWA quick-actions added: long-press the home-screen icon (iOS 16.4+ / Android) for Alerts, Radar, Forecasts, and Chase Mode — the closest a web app can get to a widget.",
      "Refreshed theme-color meta so the iOS status bar and Android chrome tint match Prism.",
    ],
  },
  {
    version: "3.4.0",
    date: "Jun 30, 2026",
    status: "eol",
    title: "New Minimal theme",
    bullets: [
      "Added a fourth theme — Minimal — in Settings → Appearance: modern monochrome surfaces with a single cool-blue accent.",
      "Switched typography for the Minimal theme to Inter Tight (display) + Inter (body) for a clean, contemporary feel.",
      "Custom favicon mark for Minimal — geometric monogram with separate dark-mode (outlined ring) and light-mode (filled square) variants that auto-swap with the chosen mode.",
      "Light and dark mode both fully tuned for Minimal, with matching border, surface, and accent tokens.",
    ],
  },
  {
    version: "3.3.0",
    date: "Jun 28, 2026",
    status: "eol",
    title: "Tool pages + expanded preferences",
    bullets: [
      "Spun off Active Alerts Map, SPC Severe Outlook, and Live Lightning into dedicated pages.",
      "Added /satellite — GOES-19 GeoColor, IR, water vapor, visible loops.",
      "Added /storm-reports — SPC LSRs for today and yesterday (all / filtered).",
      "Added /tools — single hub linking every MWA tool.",
      "New Preferences submenu in Settings: temp/wind/pressure units, 12/24-hour clock, density, ticker speed, auto-refresh interval, reduced motion, and per-panel toggles for the home page.",
      "Rollout: Open-Beta now → Release Candidate on Jun 29, 2026 → Stable on Jul 1, 2026.",
    ],
  },
  {
    version: "3.2.0",
    date: "Jun 28, 2026",
    status: "eol",
    title: "Liquid Glass surfaces + SPC outlook fix",
    bullets: [
      "Refined every panel onto a Liquid Glass surface: deeper translucency, top-edge sheen, soft accent glow at the base.",
      "Stronger backdrop blur and saturation so colors behind the glass bleed through as light.",
      "Fixed the SPC Severe Outlook tabs — Day 1, Day 2, and Day 3 now load correctly with cache-busted images.",
    ],
  },
  {
    version: "3.1.0",
    date: "Jun 28, 2026",
    status: "eol",
    title: "Theming engine + new logo",
    bullets: [
      "Appearance submenu in Settings: switch between Storm Noir, Aurora Glass, and OG Storm Blue.",
      "Light/dark mode toggle across every theme, persisted per device.",
      "Refreshed art-deco mitten + bolt logo for the Storm Noir era.",
      "Header reads STORM NOIR to reflect the active design.",
    ],
  },
  {
    version: "3.0.0",
    date: "Jun 28, 2026",
    status: "eol",
    title: "Storm Noir redesign",
    bullets: [
      "Full visual rebuild on a black + gold editorial palette.",
      "New typography: DM Serif Display headlines paired with Fira Sans.",
      "Tightened magazine-style hierarchy across the homepage.",
      "Introduced this changelog at /changelog with full SemVer + release-status tagging.",
    ],
  },
  {
    version: "2.1.0",
    date: "Jun 24, 2026",
    status: "eol",
    title: "Instatus status widget",
    bullets: [
      "Embedded live system status from mwa.instatus.com.",
      "Floating indicator surfaces incidents in real time.",
    ],
  },
  {
    version: "2.0.0",
    date: "Jun 20, 2026",
    status: "eol",
    title: "Aurora Glass + advanced feature suite",
    bullets: [
      "Live Blitzortung lightning strike map.",
      "SPC severe-weather outlook (Days 1–8).",
      "Custom hourly meteogram for any Michigan city.",
      "Alert history timeline pulling 30 days of NWS data.",
    ],
  },
  {
    version: "1.4.0",
    date: "Jun 14, 2026",
    status: "eol",
    title: "Statewide alert map",
    bullets: [
      "Interactive Michigan county map shaded by active NWS alerts.",
      "Partial-county alerting and corresponding NWS color codes.",
      "Live RainViewer radar panel.",
    ],
  },
  {
    version: "1.2.0",
    date: "Jun 06, 2026",
    status: "eol",
    title: "City forecasts + air quality",
    bullets: [
      "Per-city current conditions, hourly + 7-day forecasts.",
      "Air quality (AQI) and UV index with category labels.",
      "End-of-life: superseded by 1.4.0+. Please upgrade.",
    ],
  },
  {
    version: "1.1.1",
    date: "Jun 01, 2026",
    status: "eol",
    title: "Stability polish",
    bullets: [
      "Fixed alert ticker pausing under low-power mode.",
      "Tightened map county hit-areas on mobile.",
      "End-of-life: superseded by 1.4.0+. Please upgrade.",
    ],
  },
  {
    version: "1.0.0",
    date: "May 30, 2026",
    status: "eol",
    title: "Initial launch",
    bullets: [
      "Statewide NWS alert feed for Michigan.",
      "Searchable list of every Michigan city.",
      "Installable PWA with offline-friendly shell.",
      "End-of-life: superseded by 1.4.0+. Please upgrade.",
    ],
  },
];

function StatusChip({ id, className = "" }: { id: StatusId; className?: string }) {
  const s = STATUS_MAP[id];
  return (
    <span className={`inline-block px-2 py-0.5 text-[10px] uppercase tracking-[0.2em] font-mono rounded ${s.cls} ${className}`}>
      {s.label}
    </span>
  );
}

function ChangelogPage() {
  const [now, setNow] = useState(() => new Date());
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState("all");
  const [expandAll, setExpandAll] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const query = search.trim().toLowerCase();

  const filtered = ENTRIES.filter((e) => {
    const statuses = effectiveStatuses(e, now);
    const matchesTag = selectedTag === "all" || statuses.includes(selectedTag as StatusId);
    if (!matchesTag) return false;

    if (!query) return true;

    const matchesVersion = e.version.toLowerCase().includes(query);
    const matchesTitle = e.title.toLowerCase().includes(query);
    const matchesDesc = (e.description || "").toLowerCase().includes(query);
    const matchesBullets = e.bullets.some((b) => b.toLowerCase().includes(query));
    const matchesStatusNames = statuses.some((s) => s.toLowerCase().includes(query));

    return matchesVersion || matchesTitle || matchesDesc || matchesBullets || matchesStatusNames;
  });

  return (
    <div className="min-h-screen relative z-10">
      <header className="border-b border-border/60">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-accent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to MIWeather
          </Link>
          <span className="text-[10px] uppercase tracking-[0.32em] text-muted-foreground font-mono">
            miweather · changelog
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-16">
        <div className="mb-12">
          <p className="text-[11px] uppercase tracking-[0.4em] text-accent font-mono mb-4">
            Release notes
          </p>
          <h1 className="font-display text-6xl md:text-7xl leading-[0.95] text-aurora">
            What's new.
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-2xl">
            Versioned with{" "}
            <a
              href="https://semver.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:underline"
            >
              SemVer
            </a>{" "}
            (<span className="font-mono">Major.Minor.Patch</span>). Search updates by title,
            version number, or release tag below.
          </p>
          <div className="hairline mt-10" />
        </div>

        {/* Interactive Search & Filter Controls */}
        <section className="mb-10 glass aurora-border rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:flex-1">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search update title, version (e.g. 5.1.0), or feature keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg bg-secondary/80 border border-border text-sm focus:outline-none focus:ring-1 focus:ring-accent"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-2.5 text-xs text-muted-foreground hover:text-foreground"
                >
                  Clear
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setExpandAll(!expandAll)}
              className="px-3 py-2 rounded-lg border border-border text-xs font-mono text-muted-foreground hover:text-foreground transition-colors self-end sm:self-auto shrink-0"
            >
              {expandAll ? "Collapse All" : "Expand All"}
            </button>
          </div>

          {/* Quick Filter Tag Chips with Live Counts */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground mb-2">
              <Filter className="w-3.5 h-3.5" /> Filter by Release Tag:
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
              <button
                type="button"
                onClick={() => setSelectedTag("all")}
                className={`text-[11px] font-mono px-2.5 py-1 rounded-md transition-all ${
                  selectedTag === "all"
                    ? "bg-accent text-accent-foreground font-semibold shadow-xs"
                    : "bg-secondary/60 text-muted-foreground hover:text-foreground"
                }`}
              >
                All Tags ({ENTRIES.length})
              </button>

              {STATUSES.map((s) => {
                const count = ENTRIES.filter((e) =>
                  effectiveStatuses(e, now).includes(s.id)
                ).length;
                if (count === 0) return null;
                const isSelected = selectedTag === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedTag(isSelected ? "all" : s.id)}
                    className={`text-[11px] font-mono px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 ${
                      isSelected
                        ? "ring-2 ring-accent " + s.cls
                        : "bg-secondary/40 text-muted-foreground hover:text-foreground border border-border/40"
                    }`}
                  >
                    <span>{s.label}</span>
                    <span className="opacity-60 text-[10px]">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results Summary & Reset */}
          <div className="flex items-center justify-between text-xs font-mono text-muted-foreground pt-2 border-t border-border/40">
            <span>
              Showing {filtered.length} of {ENTRIES.length} releases
            </span>
            {(search || selectedTag !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedTag("all");
                }}
                className="text-accent hover:underline"
              >
                Reset All Filters
              </button>
            )}
          </div>
        </section>

        {/* Collapsible Release Tag Legend */}
        <details className="mb-14 glass aurora-border rounded-lg p-5 group">
          <summary className="cursor-pointer list-none flex items-center justify-between select-none">
            <div>
              <h2 className="font-display text-xl">Release Tags Legend ({STATUSES.length} Tags)</h2>
              <p className="text-xs text-muted-foreground font-mono mt-0.5">
                Click to view badge definitions
              </p>
            </div>
            <ChevronDown className="w-4 h-4 text-muted-foreground group-open:rotate-180 transition-transform" />
          </summary>
          <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-3 mt-4 pt-4 border-t border-border/40">
            {STATUSES.map((s) => (
              <li key={s.id} className="flex items-start gap-3">
                <StatusChip id={s.id} className="mt-0.5 shrink-0" />
                <span className="text-xs text-foreground/80">{s.desc}</span>
              </li>
            ))}
          </ul>
        </details>

        {/* List of Releases or Empty Result */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 glass rounded-xl border border-border/60">
            <p className="font-display text-xl text-foreground">No releases match your filter</p>
            <p className="text-xs text-muted-foreground mt-1">
              Try a different search keyword or click below to clear your filters.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setSelectedTag("all");
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-accent text-accent-foreground text-xs font-mono font-medium"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <ol className="space-y-14">
            {filtered.map((e) => {
              const statuses = effectiveStatuses(e, now);
              return (
                <li key={e.version} className="grid md:grid-cols-[160px_1fr] gap-6 md:gap-10">
                  <div className="md:text-right">
                    <div className="font-display text-3xl text-foreground">v{e.version}</div>
                    <div className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground font-mono mt-1">
                      {e.date}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 md:justify-end">
                      {statuses.map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setSelectedTag(status)}
                          className="hover:opacity-80 transition-opacity cursor-pointer"
                          title={`Filter by tag #${status}`}
                        >
                          <StatusChip id={status} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <details
                    className="glass aurora-border rounded-lg p-6 group transition-all"
                    open={expandAll || e.version === ENTRIES[0]?.version}
                  >
                    <summary className="cursor-pointer list-none flex items-start justify-between gap-4 select-none">
                      <div>
                        <h2 className="font-display text-2xl group-hover:text-accent transition-colors">
                          {e.title}
                        </h2>
                        {e.description && (
                          <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                            {e.description}
                          </p>
                        )}
                      </div>
                      <div className="p-1 rounded-md text-muted-foreground group-hover:text-foreground shrink-0 mt-1">
                        <ChevronDown className="w-5 h-5 transition-transform duration-200 group-open:rotate-180" />
                      </div>
                    </summary>

                    <div className="mt-5 pt-4 border-t border-border/50">
                      <ul className="space-y-2 text-sm text-foreground/85">
                        {e.bullets.map((b, i) => (
                          <li key={i} className="flex gap-3">
                            <span className="text-accent mt-1.5 w-1 h-1 rounded-full bg-accent shrink-0" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </details>
                </li>
              );
            })}
          </ol>
        )}

        <div className="mt-20 text-center text-[11px] uppercase tracking-[0.3em] text-muted-foreground font-mono">
          — end of transmission —
        </div>
      </main>

      <footer className="border-t border-border/60 mt-10">
        <div className="max-w-4xl mx-auto px-6 py-4 text-[11px] text-muted-foreground flex items-center justify-between">
          <span className="flex items-center gap-2">
            © MIWeather by Michigan Weather Authority.
          </span>
          <a
            href="https://miweather.instatus.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            Status Page
          </a>
        </div>
      </footer>
    </div>
  );
}
