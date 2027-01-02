// Newsroom articles. Kept small and static; move to a Cloud table if publishing from /management is needed.
export type NewsSection = { heading: string; paragraphs: string[]; bullets?: string[] };
export type NewsMilestone = { date: string; label: string; state: "done" | "in-progress" | "upcoming" };
export type NewsSource = { label: string; url: string };
export type NewsArticle = {
  slug: string;
  title: string;
  summary: string;
  category: "Security" | "Product" | "Company";
  tags: string[];
  date: string; // ISO yyyy-mm-dd
  author: string;
  featured?: boolean;
  deadline?: { iso: string; label: string };
  sections: NewsSection[];
  milestones?: NewsMilestone[];
  sources?: NewsSource[];
};

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    slug: "post-quantum-cryptography",
    title: "MIWeather is going quantum-secure",
    summary:
      "Why post-quantum cryptography matters, what browsers are changing in 2027, our January 2 external service audit, and our plan to be fully quantum-secure by March 15.",
    category: "Security",
    tags: ["PQC", "Encryption", "Browsers", "Roadmap"],
    date: "2027-01-02",
    author: "Michigan Weather Authority",
    featured: true,
    deadline: { iso: "2027-03-15T00:00:00-04:00", label: "Quantum-secure deadline" },
    sections: [
      {
        heading: "Why this matters",
        paragraphs: [
          "Every time you open MIWeather, your device and our servers agree on secret keys that keep your alerts, saved locations and account private. Today that math relies on problems that ordinary computers can't solve, but that a large enough quantum computer could.",
          "Attackers don't need a quantum computer today to cause harm later: they can record encrypted traffic now and try to unlock it once the hardware exists. That's called \"harvest now, decrypt later\", and it's why the whole internet is moving to post-quantum cryptography (PQC) — new math designed to hold up against quantum computers.",
        ],
      },
      {
        heading: "What's happening in the world",
        paragraphs: [
          "In August 2024, the U.S. National Institute of Standards and Technology (NIST) published the first finished PQC standards: ML-KEM for exchanging keys, and ML-DSA and SLH-DSA for digital signatures.",
          "Browsers have been moving quickly since. Chrome, Edge, Firefox and Safari now support hybrid key exchange (X25519MLKEM768), which mixes a classic algorithm with ML-KEM so a connection stays safe even if one of them is broken.",
          "Certificates — the ID cards websites show your browser — are next. In February 2026 Google announced that Chrome will move HTTPS to Merkle Tree Certificates, a compact, quantum-resistant design being built in the IETF. In December 2026 Chrome published its Quantum-resistant Root Program policy and announced that, as of March 15, 2027, it intends to stop trusting certificate authorities that use ECDSA P-256 keys. Sites still relying on them will show a full-page warning.",
        ],
      },
      {
        heading: "Our January 2, 2027 service audit",
        paragraphs: [
          "We tested all 19 HTTPS services MIWeather relies on to check TLS 1.3 support, hybrid post-quantum key exchange (X25519MLKEM768), and certificate key types.",
        ],
        bullets: [
          "13 of 19 endpoints already negotiate X25519MLKEM768 over TLS 1.3 — including MIWeather itself, NWS API and Radar, NOAA SPC, RainViewer, Windy, MDOT MiDrive, DTE, Consumers Energy, Google Gemini API, Lovable AI Gateway, Tawk.to, and Hyperping.",
          "6 of 19 endpoints use TLS 1.3 without X25519MLKEM768 yet: NOAA NCEI, all four Open-Meteo APIs (forecast, geocoding, air quality, and archive), and Blitzortung lightning.",
          "6 endpoints currently use ECDSA P-256 certificates that we're tracking ahead of renewal: MIWeather (expires Mar 9, 2027), RainViewer (Jan 24), Open-Meteo Archive (Feb 12), Tawk.to (Feb 15), Lovable AI Gateway (Feb 16), and Google Gemini API (Feb 22).",
          "Browser Web Push notifications still use P-256 for VAPID and payload encryption because that is required by the current browser standard; we'll track future standard updates.",
        ],
      },
      {
        heading: "Our commitment",
        paragraphs: [
          "We're treating March 15, 2027 as our deadline for MIWeather to be fully quantum-secure on every major browser — Chrome, Edge, Firefox and Safari — not just the one that announced the date first.",
        ],
        bullets: [
          "Every connection to MIWeather already uses hybrid post-quantum key exchange (X25519MLKEM768).",
          "We're tracking certificate renewals across our host and external providers so ECDSA P-256 keys rotate cleanly before Chrome stops trusting them.",
          "We'll adopt Merkle Tree Certificates as certificate authorities make them available.",
          "We'll re-audit all 19 external services after their February and March renewals.",
        ],
      },
      {
        heading: "What you need to do",
        paragraphs: [
          "Nothing, as long as your browser is up to date. Keep automatic updates on, and if you ever see a full-page security warning on MIWeather, don't click through it — let us know at greenhenry441@gmail.com.",
          "View our live Security Center at /security for active advisories, our cryptographic inventory checklist, and the full 19-service audit table.",
        ],
      },
    ],
    milestones: [
      { date: "Jan 2, 2027", label: "Hybrid post-quantum key exchange active on all connections", state: "done" },
      { date: "Jan 2, 2027", label: "Audit certificate chain and all 19 connected services", state: "done" },
      { date: "Feb 2027", label: "Verify renewed certificates replace ECDSA P-256 keys", state: "upcoming" },
      { date: "Mar 15, 2027", label: "Fully quantum-secure on Chrome, Edge, Firefox and Safari", state: "upcoming" },
    ],
    sources: [
      { label: "Google — Keeping HTTPS connections safe in Chrome (Dec 2026)", url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/" },
      { label: "Google — Cultivating a robust and efficient quantum-safe HTTPS (Feb 2026)", url: "https://blog.google/security/cultivating-a-robust-and-efficient-quantum-safe-https/" },
      { label: "Chrome Quantum-resistant Root Program policy", url: "https://googlechrome.github.io/chromerootprogram/cqrp/policy/" },
      { label: "NIST — Post-quantum cryptography standards", url: "https://csrc.nist.gov/projects/post-quantum-cryptography" },
    ],
  },
];

export function getNewsArticle(slug: string): NewsArticle | undefined {
  return NEWS_ARTICLES.find((a) => a.slug === slug);
}

export function readingMinutes(article: NewsArticle): number {
  const text = [article.summary, ...article.sections.flatMap((s) => [s.heading, ...s.paragraphs, ...(s.bullets ?? [])])].join(" ");
  return Math.max(1, Math.round(text.split(/\s+/).length / 220));
}

export function formatNewsDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

export function filterNews(articles: NewsArticle[], query: string, tag: string): NewsArticle[] {
  const q = query.trim().toLowerCase();
  return articles
    .filter((a) => !tag || a.tags.includes(tag) || a.category === tag)
    .filter((a) => !q || [a.title, a.summary, a.category, ...a.tags].join(" ").toLowerCase().includes(q))
    .sort((a, b) => b.date.localeCompare(a.date));
}
