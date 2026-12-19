// contributors.tsx — MIWeather · Contributors & Staff
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

const REPO = "https://github.com/Michigan-Weather-Authority/michigan-weather-service";
const TEAL = "#14b8a6";

const HENRY_PFP = "data:image/jpeg;base64,/9j/2wCEAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDIBCQkJDAsMGA0NGDIhHCEyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMv/AABEIAEAAQAMBIgACEQEDEQH/xAGiAAABBQEBAQEBAQAAAAAAAAAAAQIDBAUGBwgJCgsQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygZGhCCNCscEVUtHwJDNicoIJChYXGBkaJSYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2drh4uPk5ebn6Onq8fLz9PX29/j5+gEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoLEQACAQIEBAMEBwUEBAABAncAAQIDEQQFITEGEkFRB2FxEyIygQgUQpGhscEJIzNS8BVictEKFiQ04SXxFxgZGiYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2dri4+Tl5ufo6ery8/T19vf4+fr/2gAMAwEAAhEDEQA/AOVdSmT2qIEntxWiY93ao2t/m9q0IILaLzJQO1aOwRjgVE0ltYWz3E8gSNByf6VzU/i+4lci1to0jzhWkOTj6Um0hpXOtjVpKlMQWuYsvEt5lmkjicAZ2gY/I1vabqUerWhnjQoVYqyE5xQpJg4tFhohjimowUYIqwsbsARTZITjI60ySFlwvFQbWB6VdUDoaeiDPSgZxPihmnvbOy5CH5yPUk4/ofzre0fwZpt9HiTcDjqG6Vl61C03iWGYRtsSMqpIwCwJz/Ouh0jVDasodCwPHEbDH44wa46s3f3TuoU1b3kbVp8MtKmVdtxOjLzkNXPS6OPDHiP7MszSxzfKw9P7p/p+Nd4dc+wCAbFxOuVJBIx+ANYOv2z33iHT71V4Mb78H5cDGDz05NRTm1JXZdWmnF2Q1FAAFLtApjsVpFbPWu880YsBJ4qxFbleoqaFBkcVcEfy5Apgc7q9icecqggMGJx07GlmWM20YjVSxHJJxWpdoWtZ1I6of5VjwLFdeUkqhHQ8NjkVw14qMrrqenhajlGz6HV28qNZW5aBGWPCt84JHuKsaj5fmeZFKwGzb5f97OOT9MVHaWVp5YmlEU0y8I4UZH0pk5MkrH3xWdKCnLUvEVnTjpuZUyD0qo/B4rVuI8CqJgJavSR5JZidQAO9WfPVF5NZkZZ5FROWb9K6S00aOSISZ3nuTyfpXPVrxhp1NKdJy1OX1Rr0wnYmyJh8zA5P09qiggWWNSRzXefYIolUFck9PWki0uz3ZMA/L/CuCdVzfvHfT5YKyRlWMKW0ChF+Yjk1YOl3X2YXAUkE5298etbsFpAjDZCPbPNX+q5JzjrRTquDuhVbTVjg5D1BqsCN1dveaba3inemHP8AGvBrj9QsJNOvDFJ8ynlGHRhXoUq8Z6dThnTcT//Z";
const DEPENDABOT_PFP = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABAEAIAAAB1mzrKAAAFhElEQVR4nOybe0xTVxzHz+VSHpXB6PAFtqP4rM7HBk4wMwS3+kg0vjqHmSI2WDU6I8wozE2zTKIOH/jClAky5zZ0IiTIVPAx57YLCGP6B0SRV1uqKFDomlZpoUu5/DYXBanUFuvv++sf93x/lzT9fe45995zDq40LZOVlxOUg+QCBwgAASAABIAAEAACQAAIAAEgAASAABDAKwHAFQ5eDr2bJBR6NgqKeDxOCXg9qfCn6mrDbRWl0RjXg4cA+gDgmnHTksAzdKbLm2QfeD3px4HFydpty46kaerBwiGoL0MQvam3pWeDE05PowqhhQD6DMD5AgEgAASAABBAbwGUDVece2iAFr4H2P09YHJdYk5NLXElOeA8KZNJLheJoIU9wKY9wPnCZj2AKqT4VFiEx5gvuHm87Vw5XQwZh6irBwwb5uvrelAiCQ72zoPU8+veNC1jGs2oqkYYstuTOhTmOMg8vyhb7YpI50dz/X+Lqgnb57MSPOfUcSET27pBqszQq1eB59AhaJw2INMjfNmg0FifceA5szp/6dQx0UN2uR8Cz6EARNIhSW4JVBElIFPBc2Z1/tLFb+kCTrmPAM+hADD6EggAASAABIAAEAACQAAIAAEgAADQvr6jjsSe+K6Q0QZcrbqdob8IGdsrN+UmV7ey7E+l/0MDAugCkHj554WNbdErjmXUX5z1ZbJO0XrjL1Xoo7mQt40O+F76XDNhwfrDy5RxH7TsKVdI1cktLaYfIG8PWT0ZFyoJEnqOvLJmY2Tge5xwOpA8554DZUDzWdNgfj1vjmsDeJbIrL1+Rnt+uTy9Qp31+IyjZcbJ3e0Gd2tr0HA4tyeZp5gV5A8V0WiMk/lFvIkcDmQssbsuP6Z5evzwLLrhMHiWmF0wPt9LkxuxroZvxbSK8fv2m0QUXpokr00tPlBjMvhB5gX0gGHEl8c52JfSxwdlZd0/JGxIyK38ZXOJ5bjn0rMRMkig9oyCVk9ih6+lS9PK1R8JSxNS7tyRnssovivTr2rbYV7UXem7Fnx+DQz0TIFWb8X5mJ5AKgRq3kROiRV/Zv8Vsc8Sspc88NutyPduusauiO0Jzc9vev/qrtvZ+uVljQrRQ7cnSx8pmLzAZ0bq6qjGoRJCyADwu9NepiC9afnJlOv3WmVdE8hzmbSW2N/d7rytL6lKe0C3hcC5/2mjYOY3b1zaum1Oh98J8F6qBZnexKQcvtY9jRDiDQ4bJZtrBxjiCSEKcNiYuWPcWK+kY+IV/v5e9KTebskSbvKLd9tMlpANJBk8S1S1PSh7Wuln68ZTXnU7PRZ2DFoHnpPehBdXhOR5z9sVvGjR4LXgPV3sVZ8jXhvBZziTLB0cMs+W5MNgz9cusFc0eE/XbN14F6+649ul5oAV4Dk1APbzadGMGbzL3WFgS//taqnIX2Jt6R/XzmrLFd0dBtbP9Vh3hD/LdztX7nIXMvaWqwO+8zEMlJKiyJYt87Nv3X9ncUzIdG9z+t/RA/wl1u4B7U4shrFzhh513xC799S2hsrVl8I5vrrENfM7Bl6FsxwphwFgP3F8sZiXGFcqFvP+9QghEjiwTUSdDYvxSY4iYTE+hIwCt3/IxWHfjOqU1QAUU5qbjCHtX1uetcF71fUoyDTSfFLFaJqNn4D3wt6En4zOXTfnMzNlsoBXCElkZGpq/b7Tp0tLtbPAs0sPwCHIwUMQAkAACAAB9CsA6oIWjX3n0PuD7k3THjWN6hcAmAvVRoPhSuUtmV72v4ST6orhlkz/FaOqmmfIeebJ9ngM7foH0v0uAmpvROPoaK789QpuHr0fMs4jdYFlvYy5UN1mqDSHmpVmBjL9AADeAxx2D0AACAABIAAEgAAQAAJAAAgAASAABIAAXiIA/wwAmQrznjiYSBoAAAAASUVORK5CYII=";

const display = {
  fontFamily:
    "var(--font-display, 'Space Grotesk'), 'Space Grotesk', Inter, system-ui, sans-serif",
} as const;
const mono = {
  fontFamily:
    "var(--font-mono, 'JetBrains Mono'), 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
} as const;

type Person = {
  name: string;
  handle: string;
  tagline: string;
  avatar: string;
  href: string;
  commits: number;
  tags: string[];
  did: string[];
};

const people: Person[] = [
  {
    name: "404henryyynotfound",
    handle: "@404henryyynotfound",
    tagline:
      "Founder and owner of MIWeather. Sets the direction, reviews and merges contributions, and keeps the project running.",
    avatar: HENRY_PFP,
    href: "https://github.com/404henryyynotfound",
    commits: 196,
    tags: ["Founder", "Owner"],
    did: [
      "Started the project and leads its roadmap.",
      "Reviews and merges pull requests from the community.",
      "Wrote and maintains the README, contributing guide, and changelog entries.",
      "Set up the automation: Prettier checks, PR gate, deploy workflow, CodeRabbit reviews, and Dependabot.",
      "Keeps pages like Status and Great Lakes up to date.",
    ],
  },
  {
    name: "dependabot[bot]",
    handle: "@dependabot",
    tagline: "Our little dependency helper:)",
    avatar: DEPENDABOT_PFP,
    href: "https://github.com/apps/dependabot",
    commits: 6,
    tags: ["Bot", "Dependency Update"],
    did: [
      "Proposed updates for zod, @hookform/resolvers, @eslint/js, and @types/node.",
      "Kept our GitHub Actions current (actions/checkout and actions/github-script).",
    ],
  },
];

function Avatar({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  const cls = "h-20 w-20 rounded-full border-2 border-teal-400/80 shadow-md object-cover";
  if (failed) {
    return (
      <div
        aria-label={alt}
        style={display}
        className={`${cls} flex items-center justify-center bg-muted text-2xl text-slate-200`}
      >
        {alt.slice(0, 1)}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={cls}
      loading="lazy"
      width={80}
      height={80}
    />
  );
}

export function Contributors() {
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
            <span className="text-teal-400">Contributors</span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-4xl px-6 py-14">
        {/* Title area */}
        <p style={mono} className="text-xs uppercase tracking-widest text-teal-400 font-semibold">
          Community &amp; Team
        </p>
        <h1
          style={display}
          className="mt-3 text-4xl font-bold tracking-tight text-white md:text-5xl"
        >
          Contributors &amp; Staff
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-200">
          The people, spotters, and automated helpers who write code, review pull requests, and keep MIWeather reliable across Michigan.
        </p>

        {/* Divider */}
        <div className="my-10 h-px w-full bg-gradient-to-r from-teal-500/60 via-teal-500/20 to-transparent" />

        {/* Contributor list */}
        <ol className="space-y-12 list-none p-0">
          {people.map((p) => (
            <li
              key={p.handle}
              className="grid gap-6 md:grid-cols-[160px_1fr] md:gap-8 rounded-2xl border border-white/10 bg-[#0D1322]/70 p-6 shadow-xl"
            >
              {/* Left meta */}
              <aside className="space-y-3">
                <Avatar src={p.avatar} alt={p.name} />
                <div style={mono} className="text-xs text-slate-300 font-semibold">
                  {p.commits} {p.commits === 1 ? "commit" : "commits"}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {p.tags.map((t) => (
                    <span
                      key={t}
                      style={{
                        ...mono,
                        color: TEAL,
                        borderColor: `${TEAL}66`,
                        backgroundColor: `${TEAL}1A`,
                      }}
                      className="rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </aside>

              {/* Right card */}
              <article className="space-y-4">
                <header>
                  <h2 style={display} className="text-2xl font-bold text-white">
                    {p.name}
                  </h2>
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ ...mono, color: TEAL }}
                    className="text-xs font-semibold hover:underline mt-0.5 inline-block"
                  >
                    {p.handle} ↗
                  </a>
                </header>

                <p className="text-[15px] leading-relaxed text-slate-200">
                  {p.tagline}
                </p>

                <div>
                  <div
                    style={mono}
                    className="mb-2 text-xs uppercase tracking-wider text-teal-400 font-semibold"
                  >
                    Key contributions
                  </div>
                  <ul className="space-y-2 text-sm text-slate-200">
                    {p.did.map((item, i) => (
                      <li key={i} className="flex gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </li>
          ))}
        </ol>

        {/* Call to action */}
        <section className="mt-16 rounded-2xl border border-teal-500/30 bg-teal-950/20 p-6 text-center shadow-lg">
          <h2 style={display} className="text-2xl font-bold text-white">
            Want to see your name here?
          </h2>
          <p className="mt-2 text-sm text-slate-200 max-w-xl mx-auto">
            Check out our development guide to learn how to open issues, run the app locally, and submit pull requests.
          </p>
          <div className="mt-5">
            <Link
              to="/develop"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-teal-400 transition"
            >
              Read the Developer Guide →
            </Link>
          </div>
        </section>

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

export const Route = createFileRoute("/contributors")({
  head: () => ({
    meta: [
      { title: "Contributors & Staff — MIWeather" },
      { name: "description", content: "Meet the team and contributors building MIWeather." },
      { property: "og:title", content: "Contributors & Staff — MIWeather" },
      { property: "og:description", content: "Meet the team and contributors building MIWeather." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Contributors,
});

export default Contributors;
