export type SecurityIssue = {
  id: string;
  title: string;
  severity: "info" | "low" | "medium" | "high" | "critical";
  status: "monitoring" | "in-progress" | "mitigated" | "resolved";
  summary: string;
  updated: string;
  link?: { label: string; to: string };
};

export type CryptoChecklistItem = {
  area: string;
  owner: "MIWeather App" | "Hosting (Lovable)" | "External Provider" | "Browser Standard";
  state: "done" | "monitoring" | "waiting";
  detail: string;
};

export type ServiceAuditRow = {
  service: string;
  host: string;
  mlkem: boolean;
  certKey: string;
  expires: string;
};

export const SECURITY_LAST_UPDATED = "January 2, 2027";

export const ACTIVE_SECURITY_ISSUES: SecurityIssue[] = [
  {
    id: "PQC-2027-01",
    title: "Post-quantum cryptography (PQC) transition ahead of March 15, 2027",
    severity: "low",
    status: "in-progress",
    summary:
      "Proactive hardening — no active exploit. MIWeather already negotiates hybrid X25519MLKEM768 key exchange over TLS 1.3. We are tracking ECDSA P-256 certificate renewals across hosting and external providers ahead of Chrome's Quantum-resistant Root Program milestone.",
    updated: "2027-01-02",
    link: { label: "Read PQC article", to: "/news/post-quantum-cryptography" },
  },
  {
    id: "PQC-2027-02",
    title: "Six external weather endpoints do not yet offer X25519MLKEM768",
    severity: "info",
    status: "monitoring",
    summary:
      "NOAA NCEI, all four Open-Meteo APIs, and Blitzortung currently negotiate standard TLS 1.3 without hybrid ML-KEM. Connections remain encrypted today; we re-audit them periodically.",
    updated: "2027-01-02",
  },
];

export const PQC_CHECKLIST: CryptoChecklistItem[] = [
  {
    area: "Hybrid PQC key exchange (X25519MLKEM768)",
    owner: "Hosting (Lovable)",
    state: "done",
    detail: "Active on miweatherapp.lovable.app with TLS 1.3 and TLS_AES_256_GCM_SHA384.",
  },
  {
    area: "App dependencies & custom crypto",
    owner: "MIWeather App",
    state: "done",
    detail: "No legacy third-party JWT/RSA crypto packages bundled in package.json.",
  },
  {
    area: "Leaf certificate renewal (exp. Mar 9, 2027)",
    owner: "Hosting (Lovable)",
    state: "monitoring",
    detail: "Currently ECDSA P-256 (Google Trust Services WE1). Tracked via Hyperping SSL expiry alert.",
  },
  {
    area: "19 external weather, AI & support endpoints",
    owner: "External Provider",
    state: "monitoring",
    detail: "13/19 support X25519MLKEM768; 6/19 are TLS 1.3 only. Next re-audit after Feb 2027 renewals.",
  },
  {
    area: "Web Push VAPID & payload encryption (P-256)",
    owner: "Browser Standard",
    state: "waiting",
    detail: "src/lib/web-push.server.ts uses P-256 because RFC 8030 / browser push standards require it today.",
  },
];

export const SERVICE_AUDIT: ServiceAuditRow[] = [
  { service: "MIWeather App", host: "miweatherapp.lovable.app", mlkem: true, certKey: "ECDSA P-256", expires: "Mar 9, 2027" },
  { service: "NWS API", host: "api.weather.gov", mlkem: true, certKey: "RSA 2048", expires: "Feb 16, 2027" },
  { service: "NWS Radar", host: "radar.weather.gov", mlkem: true, certKey: "RSA 2048", expires: "Feb 16, 2027" },
  { service: "NOAA SPC", host: "www.spc.noaa.gov", mlkem: true, certKey: "RSA 2048", expires: "Feb 25, 2027" },
  { service: "RainViewer", host: "www.rainviewer.com", mlkem: true, certKey: "ECDSA P-256", expires: "Jan 24, 2027" },
  { service: "Windy Embed", host: "embed.windy.com", mlkem: true, certKey: "RSA 2048", expires: "Feb 12, 2027" },
  { service: "MDOT MiDrive", host: "mdotjboss.state.mi.us", mlkem: true, certKey: "RSA 2048", expires: "Mar 5, 2027" },
  { service: "DTE Outages", host: "outage.dteenergy.com", mlkem: true, certKey: "RSA 2048", expires: "Apr 29, 2027" },
  { service: "Consumers Energy", host: "www.consumersenergy.com", mlkem: true, certKey: "RSA 2048", expires: "May 1, 2027" },
  { service: "Google Gemini API", host: "generativelanguage.googleapis.com", mlkem: true, certKey: "ECDSA P-256", expires: "Feb 22, 2027" },
  { service: "Lovable AI Gateway", host: "ai.gateway.lovable.dev", mlkem: true, certKey: "ECDSA P-256", expires: "Feb 16, 2027" },
  { service: "Tawk.to Embed", host: "embed.tawk.to", mlkem: true, certKey: "ECDSA P-256", expires: "Feb 15, 2027" },
  { service: "Hyperping Status", host: "miweather.hyperping.app", mlkem: true, certKey: "ECDSA P-384", expires: "Mar 6, 2027" },
  { service: "NOAA NCEI", host: "www.ncei.noaa.gov", mlkem: false, certKey: "RSA 2048", expires: "Mar 22, 2027" },
  { service: "Open-Meteo API", host: "api.open-meteo.com", mlkem: false, certKey: "RSA 2048", expires: "Feb 16, 2027" },
  { service: "Open-Meteo Geocoding", host: "geocoding-api.open-meteo.com", mlkem: false, certKey: "RSA 2048", expires: "Mar 16, 2027" },
  { service: "Open-Meteo Air Quality", host: "air-quality-api.open-meteo.com", mlkem: false, certKey: "RSA 2048", expires: "Feb 25, 2027" },
  { service: "Open-Meteo Archive", host: "archive-api.open-meteo.com", mlkem: false, certKey: "ECDSA P-256", expires: "Feb 12, 2027" },
  { service: "Blitzortung Lightning", host: "map.blitzortung.org", mlkem: false, certKey: "ECDSA P-384", expires: "Mar 24, 2027" },
];
