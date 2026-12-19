// develop.tsx — MIWeather · Developer & Contribution Guide
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

const REPO = "https://github.com/Michigan-Weather-Authority/michigan-weather-service";
const TEAL = "#14b8a6";

const display = {
  fontFamily:
    "var(--font-display, 'Space Grotesk'), 'Space Grotesk', Inter, system-ui, sans-serif",
} as const;
const mono = {
  fontFamily:
    "var(--font-mono, 'JetBrains Mono'), 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
} as const;

const CLONE_CMDS = `git clone https://github.com/<your-username>/michigan-weather-service.git
cd michigan-weather-service

bun install    # or: npm install
bun run dev    # or: npm run dev`;

const BRANCH_CMD = `git checkout -b fix/zip-validation   # or feat/shortcut-modal`;

const CHANGELOG_ENTRY = `{
  version: "5.3.4", // Bump from the latest version in changelog.tsx
  date: "Dec 19, 2026", // MMM D, YYYY
  status: ["feature"], // e.g. feature, fix, improvement, accessibility
  title: "Short Descriptive Title",
  description: "One-sentence summary of what was added or fixed.",
  bullets: [
    "First specific detail about the change.",
    "Second specific detail about how users interact with it.",
  ],
},`;

type StepLink = { label: string; href: string };

type Step = {
  n: number;
  title: string;
  summary: string;
  tags: string[];
  bullets?: string[];
  code?: { label: string; text: string };
  links?: StepLink[];
  after?: string[];
};

const steps: Step[] = [
  {
    n: 1,
    title: "Find or open an issue",
    summary: "Start by picking something to work on, or tell us what you'd like to build.",
    tags: ["Start here"],
    bullets: [
      "Browse the Issues tab, especially items labeled good first issue or help wanted.",
      "Small bug fixes, tests, UI tweaks, and documentation updates: open a pull request directly. You don't need to wait for approval.",
      "Major architectural changes or new backend integrations: open an issue first so we can agree on the approach.",
    ],
    links: [
      {
        label: "Good first issues",
        href: `${REPO}/issues?q=is%3Aopen+label%3A%22good+first+issue%22`,
      },
      { label: "All issues", href: `${REPO}/issues` },
    ],
  },
  {
    n: 2,
    title: "Set up the project locally",
    summary: "MIWeather uses Bun (or standard Node and npm) with Vite, TanStack Start, and TypeScript.",
    tags: ["Setup"],
    bullets: [
      "Fork the repository on GitHub, then clone your fork.",
      "Install dependencies and start the dev server with the commands below.",
    ],
    code: { label: "Terminal", text: CLONE_CMDS },
    links: [{ label: "Fork the repo", href: `${REPO}/fork` }],
  },
  {
    n: 3,
    title: "Make your change",
    summary: "Create a branch from main and keep the change small and focused.",
    tags: ["Code"],
    bullets: [
      "TypeScript: keep strict types intact (tsconfig.json).",
      "Formatting: run Prettier and ESLint with the repository's existing configs (.prettierrc, eslint.config.js).",
      "Clean code: remove leftover console.log statements, debugger calls, TODO or FIXME comments, and hardcoded test API keys.",
      "Scope: one fix or feature per pull request so it's easy to review.",
    ],
    code: { label: "New branch", text: BRANCH_CMD },
  },
  {
    n: 4,
    title: "Add a changelog entry",
    summary: "Every pull request must add a new entry at the top of changelog.tsx describing what users will notice.",
    tags: ["Required"],
    code: { label: "changelog.tsx", text: CHANGELOG_ENTRY },
    bullets: [
      "Bump the version from the latest one in changelog.tsx.",
      "Use the MMM D, YYYY date format.",
      "Write about the user-facing change, not the code.",
    ],
    after: [
      "If the entry is missing, the PR Gate check fails, your pull request is tagged CHANGES REQUESTED, and merging is blocked.",
      "Push a commit that updates changelog.tsx and the label clears automatically while the check re-runs.",
      "Pull requests left with CHANGES REQUESTED and no activity for 10 days are closed automatically. You can always reopen once the entry is added.",
    ],
  },
  {
    n: 5,
    title: "Open a pull request",
    summary: "Commit with a clear message, then open the pull request against main.",
    tags: ["Review"],
    bullets: [
      "Reference any related issue in the description, for example Fixes #12.",
      "@coderabbitai posts an automated AI code review on your pull request.",
      "PRs that touch sensitive files (.github/, configs, or the NWS and Open-Meteo endpoints) or change more than 300 lines are tagged review-required for a closer maintainer look.",
      "Merges to main deploy to production at miweatherapp.lovable.app, so the pr-gate check, the CodeRabbit check, and all review conversations must be resolved before merging.",
    ],
    links: [{ label: "Open a pull request", href: `${REPO}/pulls` }],
  },
];

const goodToKnow: { title: string; text: string; link: StepLink }[] = [
  {
    title: "Found a bug or have an idea?",
    text: "Open a standard GitHub issue with clear steps to reproduce.",
    link: { label: "Open an issue", href: `${REPO}/issues/new` },
  },
  {
    title: "Found a security problem?",
    text: "Don't post it publicly. Follow the private reporting instructions in SECURITY.md.",
    link: { label: "Read SECURITY.md", href: `${REPO}/blob/main/SECURITY.md` },
  },
  {
    title: "Community rules",
    text: "Please read the Code of Conduct before you join in.",
    link: { label: "Code of Conduct", href: `${REPO}/blob/main/CODE_OF_CONDUCT.md` },
  },
  {
    title: "Need help?",
    text: "Questions and support options are listed in SUPPORT.md.",
    link: { label: "Read SUPPORT.md", href: `${REPO}/blob/main/SUPPORT.md` },
  },
];

const stack: [string, string][] = [
  ["Framework", "TanStack Start v1 (React 19, Vite 7) with server functions"],
  ["Styling", "Tailwind CSS v4 with semantic design tokens"],
  ["Language", "TypeScript 5"],
  ["Package manager", "Bun (npm also works)"],
  ["Backend", "Lovable Cloud (PostgreSQL, auth, storage, push)"],
  ["Weather data", "National Weather Service (api.weather.gov) and Open-Meteo"],
];

function CodeBlock({ label, text }: { label: string; text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };
  return (
    <div className="mt-5 overflow-hidden rounded-xl border border-white/10 bg-[#0E1526]">
      <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2 bg-white/[0.02]">
        <span style={mono} className="text-[10px] uppercase tracking-wider text-slate-300 font-semibold">
          {label}
        </span>
        <button
          type="button"
          onClick={copy}
          style={{ ...mono, color: TEAL }}
          className="text-[10px] uppercase tracking-wider hover:underline font-semibold"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre
        style={mono}
        className="overflow-x-auto p-4 text-[13px] leading-relaxed text-slate-200"
      >
        <code>{text}</code>
      </pre>
    </div>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3 text-[15px] leading-snug text-slate-200">
      {items.map((d) => (
        <li key={d} className="flex gap-3">
          <span
            aria-hidden="true"
            className="mt-[7px] h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: TEAL }}
          />
          <span>{d}</span>
        </li>
      ))}
    </ul>
  );
}

function Tag({ children }: { children: string }) {
  return (
    <span
      style={{
        ...mono,
        color: TEAL,
        borderColor: `${TEAL}66`,
        backgroundColor: `${TEAL}1A`,
      }}
      className="rounded-md border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider"
    >
      {children}
    </span>
  );
}

function LinkRow({ links }: { links: StepLink[] }) {
  return (
    <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
      {links.map((l) => (
        <a
          key={l.href}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: TEAL }}
          className="text-sm font-semibold hover:underline"
        >
          {l.label} ↗
        </a>
      ))}
    </div>
  );
}

export function Develop() {
  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 antialiased">
      {/* Top bar */}
      <header className="border-b border-white/10 bg-[#0D1322]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[62px] max-w-4xl items-center justify-between px-6">
          <Link
            to="/"
            className="flex items-center gap-2 text-[15px] text-slate-200 transition-colors hover:text-white"
          >
            <span aria-hidden="true">←</span>
            <span>Back to MIWeather</span>
          </Link>
          <div style={mono} className="flex items-center gap-2 text-xs text-slate-300 font-medium">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <span className="text-slate-500">/</span>
            <span className="text-teal-400">Develop</span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-4xl px-6 py-14">
        {/* Title area */}
        <p style={mono} className="text-xs uppercase tracking-widest text-teal-400 font-semibold">
          For Developers &amp; Contributors
        </p>
        <h1
          style={display}
          className="mt-3 text-4xl font-bold tracking-tight text-white md:text-5xl"
        >
          How to Contribute to MIWeather
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-200">
          MIWeather is an open-source Michigan weather intelligence app. We welcome contributions
          for bug fixes, radar enhancements, marine buoy telemetry, and new alerts.
        </p>

        {/* Divider */}
        <div className="my-10 h-px w-full bg-gradient-to-r from-teal-500/60 via-teal-500/20 to-transparent" />

        {/* Development steps */}
        <div className="space-y-12">
          {steps.map((step) => (
            <section
              key={step.n}
              className="grid gap-6 md:grid-cols-[160px_1fr] md:gap-8 rounded-2xl border border-white/10 bg-[#0D1322]/70 p-6 shadow-xl"
            >
              <div className="space-y-3">
                <div style={mono} className="text-2xl font-bold text-teal-400">
                  Step {step.n.toString().padStart(2, "0")}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {step.tags.map((t) => (
                    <Tag key={t}>{t}</Tag>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h2 style={display} className="text-xl font-bold text-white">
                  {step.title}
                </h2>
                <p className="text-[15px] leading-relaxed text-slate-200">
                  {step.summary}
                </p>

                {step.bullets && <Bullets items={step.bullets} />}
                {step.code && <CodeBlock label={step.code.label} text={step.code.text} />}
                {step.links && <LinkRow links={step.links} />}

                {step.after && (
                  <div className="mt-4 space-y-2 border-l-2 border-teal-500/50 pl-4 text-sm text-slate-300">
                    {step.after.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>

        {/* Good to know grid */}
        <h2 style={display} className="mt-16 text-2xl font-bold text-white">
          Good to Know
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {goodToKnow.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-white/10 bg-[#0D1322]/60 p-5 shadow-md flex flex-col justify-between"
            >
              <div>
                <h3 className="font-semibold text-white text-base">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-200 leading-relaxed">{item.text}</p>
              </div>
              <a
                href={item.link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 text-sm font-semibold text-teal-400 hover:underline inline-block"
              >
                {item.link.label} ↗
              </a>
            </div>
          ))}
        </div>

        {/* Stack section */}
        <h2 style={display} className="mt-16 text-2xl font-bold text-white">
          Technology Stack
        </h2>
        <div className="mt-6 overflow-hidden rounded-xl border border-white/10 bg-[#0D1322]/60 shadow-lg">
          <dl className="divide-y divide-white/10">
            {stack.map(([k, v]) => (
              <div key={k} className="grid grid-cols-1 sm:grid-cols-[180px_1fr] px-5 py-3.5 text-sm">
                <dt style={mono} className="font-semibold text-teal-400">{k}</dt>
                <dd className="text-slate-200 mt-0.5 sm:mt-0">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Footer */}
        <p
          style={mono}
          className="mt-20 text-center text-xs uppercase tracking-wider text-slate-400"
        >
          — end of transmission —
        </p>
        <p className="mt-3 text-center text-xs text-slate-400">
          © MIWeather by Michigan Weather Authority.
        </p>
      </main>
    </div>
  );
}

export const Route = createFileRoute("/develop")({
  head: () => ({
    meta: [
      { title: "Develop & Contribute — MIWeather" },
      { name: "description", content: "Development guidelines, workflow, and pull request checklist for MIWeather." },
      { property: "og:title", content: "Develop & Contribute — MIWeather" },
      { property: "og:description", content: "Development guidelines, workflow, and pull request checklist for MIWeather." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Develop,
});

export default Develop;
