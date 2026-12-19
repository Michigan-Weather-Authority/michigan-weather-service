// develop.tsx
// MIWeather · Develop page. Same branding as /changelog and contributors.tsx:
// back link + breadcrumb header, teal mono kicker, large light display headline, fading teal divider,
// left meta column beside bordered cards with teal bullets.
// Content comes from README.md and CONTRIBUTING.md in
// github.com/Michigan-Weather-Authority/michigan-weather-service

import { useState } from "react";

const HOME = "https://miweatherapp.lovable.app/";
const REPO = "https://github.com/Michigan-Weather-Authority/michigan-weather-service";
const TEAL = "#137E8D";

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

type Link = { label: string; href: string };

type Step = {
  n: number;
  title: string;
  summary: string;
  tags: string[];
  bullets?: string[];
  code?: { label: string; text: string };
  links?: Link[];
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

const goodToKnow: { title: string; text: string; link: Link }[] = [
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
    } catch {
      /* clipboard unavailable: the text can still be selected by hand */
    }
  };
  return (
    <div className="mt-5 overflow-hidden rounded-md border border-border bg-muted/60">
      <div className="flex items-center justify-between border-b border-border px-3 py-1.5">
        <span style={mono} className="text-[10px] uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <button
          type="button"
          onClick={copy}
          style={{ ...mono, color: TEAL }}
          className="text-[10px] uppercase tracking-wider hover:underline"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre
        style={mono}
        className="overflow-x-auto p-4 text-[13px] leading-relaxed text-foreground/90"
      >
        <code>{text}</code>
      </pre>
    </div>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3 text-[15px] leading-snug text-foreground/90">
      {items.map((d) => (
        <li key={d} className="flex gap-3">
          <span
            aria-hidden="true"
            className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full"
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
      className="rounded-[3px] border px-2 py-0.5 text-[10px] uppercase tracking-wider"
    >
      {children}
    </span>
  );
}

function LinkRow({ links }: { links: Link[] }) {
  return (
    <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
      {links.map((l) => (
        <a
          key={l.href}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: TEAL }}
          className="text-sm font-medium hover:underline"
        >
          {l.label} ↗
        </a>
      ))}
    </div>
  );
}

export default function Develop() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top bar */}
      <header className="border-b border-border">
        <div className="mx-auto flex h-[62px] max-w-4xl items-center justify-between px-6">
          <a
            href={HOME}
            className="flex items-center gap-2 text-[15px] text-foreground/80 transition-colors hover:text-foreground"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
            Back to MIWeather
          </a>
          <span
            style={mono}
            className="text-[10px] uppercase tracking-wider text-muted-foreground"
          >
            MIWeather &nbsp;·&nbsp; Develop
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 pb-24 pt-16 sm:pt-[72px]">
        {/* Hero */}
        <p style={{ ...mono, color: TEAL }} className="text-[11px] uppercase tracking-wider">
          Contribute
        </p>
        <h1
          style={display}
          className="mt-5 text-6xl font-normal leading-[1.05] tracking-tight sm:text-7xl md:text-[88px]"
        >
          Build with us.
        </h1>
        <p className="mt-8 max-w-[640px] text-xl leading-relaxed text-foreground/80">
          MIWeather is open source and community pull requests, bug reports, and feature ideas are
          welcome. Follow these five steps to go from idea to merged change. See who's already
          helped on our{" "}
          <a href="/contributors" style={{ color: TEAL }} className="hover:underline">
            contributors page
          </a>
          .
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={REPO}
            target="_blank"
            rel="noopener noreferrer"
            style={{ borderColor: TEAL, color: TEAL }}
            className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-foreground/5"
          >
            View the repository ↗
          </a>
          <a
            href={`${REPO}/blob/main/CONTRIBUTING.md`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground/80 hover:text-foreground"
          >
            Read CONTRIBUTING.md ↗
          </a>
        </div>

        <div
          className="mt-14 h-px w-full"
          style={{ background: `linear-gradient(90deg, transparent, ${TEAL}66, transparent)` }}
        />

        {/* Steps */}
        <ol className="mt-14 space-y-12">
          {steps.map((s) => (
            <li
              key={s.n}
              className="grid grid-cols-1 gap-4 md:grid-cols-[168px_1fr] md:gap-8"
            >
              <div className="flex items-baseline gap-4 md:flex-col md:items-end md:gap-2 md:pt-3">
                <span style={display} className="text-4xl leading-none">
                  Step {s.n}
                </span>
                <div className="flex flex-wrap gap-2 md:justify-end">
                  {s.tags.map((t) => (
                    <Tag key={t}>{t}</Tag>
                  ))}
                </div>
              </div>

              <article className="rounded-lg border border-foreground/80 bg-card p-6">
                <h2 style={display} className="text-2xl font-normal leading-tight sm:text-[28px]">
                  {s.title}
                </h2>
                <p className="mt-2 text-[15px] leading-relaxed text-foreground/80">{s.summary}</p>

                <hr className="my-5 border-border" />

                {s.bullets && s.n !== 4 && <Bullets items={s.bullets} />}
                {s.code && <CodeBlock label={s.code.label} text={s.code.text} />}
                {s.bullets && s.n === 4 && (
                  <div className="mt-5">
                    <Bullets items={s.bullets} />
                  </div>
                )}
                {s.after && (
                  <div className="mt-5 rounded-md border border-border p-4">
                    <p style={mono} className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      What happens if it's missing
                    </p>
                    <div className="mt-3">
                      <Bullets items={s.after} />
                    </div>
                  </div>
                )}
                {s.links && <LinkRow links={s.links} />}
              </article>
            </li>
          ))}
        </ol>

        {/* Good to know */}
        <div
          className="mt-16 h-px w-full"
          style={{ background: `linear-gradient(90deg, transparent, ${TEAL}66, transparent)` }}
        />
        <p style={{ ...mono, color: TEAL }} className="mt-14 text-[11px] uppercase tracking-wider">
          Good to know
        </p>
        <h2 style={display} className="mt-4 text-4xl font-normal tracking-tight sm:text-5xl">
          Before you dive in.
        </h2>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {goodToKnow.map((g) => (
            <article key={g.title} className="rounded-lg border border-foreground/80 bg-card p-6">
              <h3 style={display} className="text-xl font-normal">
                {g.title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-foreground/80">{g.text}</p>
              <LinkRow links={[g.link]} />
            </article>
          ))}
        </div>

        <article className="mt-5 rounded-lg border border-foreground/80 bg-card p-6">
          <h3 style={display} className="text-xl font-normal">
            What it's built with
          </h3>
          <dl className="mt-4 divide-y divide-border text-[15px]">
            {stack.map(([k, v]) => (
              <div key={k} className="grid gap-1 py-3 sm:grid-cols-[160px_1fr] sm:gap-4">
                <dt style={mono} className="text-xs uppercase tracking-wider text-muted-foreground">
                  {k}
                </dt>
                <dd className="text-foreground/90">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            The project is built with Lovable. Changes made in the editor sync to the repository,
            and pushes to main deploy live.
          </p>
        </article>

        {/* Footer */}
        <p
          style={mono}
          className="mt-20 text-center text-xs uppercase tracking-wider text-muted-foreground"
        >
          — end of transmission —
        </p>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          © MIWeather by Michigan Weather Authority.
        </p>
      </main>
    </div>
  );
}
