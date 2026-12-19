// contributors.tsx
// MIWeather · Contributors page, styled to match /changelog:
// back link + breadcrumb header, small teal mono kicker, large light display headline,
// fading teal divider, left meta column (avatar, commits, tags) beside bordered cards with teal bullets.
// Source: github.com/Michigan-Weather-Authority/michigan-weather-service/graphs/contributors

import { useState } from "react";

const HOME = "https://miweatherapp.lovable.app/";
const REPO = "https://github.com/Michigan-Weather-Authority/michigan-weather-service";
const TEAL = "#137E8D";

// Profile pictures are embedded so this file works on its own.
// To use files instead, put them in /public and swap these for "/henry.jpg" and "/dependabot.png".
const HENRY_PFP = "data:image/jpeg;base64,/9j/2wCEAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDIBCQkJDAsMGA0NGDIhHCEyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMv/AABEIAEAAQAMBIgACEQEDEQH/xAGiAAABBQEBAQEBAQAAAAAAAAAAAQIDBAUGBwgJCgsQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygZGhCCNCscEVUtHwJDNicoIJChYXGBkaJSYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2drh4uPk5ebn6Onq8fLz9PX29/j5+gEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoLEQACAQIEBAMEBwUEBAABAncAAQIDEQQFITEGEkFRB2FxEyIygQgUQpGhscEJIzNS8BVictEKFiQ04SXxFxgZGiYnKCkqNTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqCg4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2dri4+Tl5ufo6ery8/T19vf4+fr/2gAMAwEAAhEDEQA/AOVdSmT2qIEntxWiY93ao2t/m9q0IILaLzJQO1aOwRjgVE0ltYWz3E8gSNByf6VzU/i+4lci1to0jzhWkOTj6Um0hpXOtjVpKlMQWuYsvEt5lmkjicAZ2gY/I1vabqUerWhnjQoVYqyE5xQpJg4tFhohjimowUYIqwsbsARTZITjI60ySFlwvFQbWB6VdUDoaeiDPSgZxPihmnvbOy5CH5yPUk4/ofzre0fwZpt9HiTcDjqG6Vl61C03iWGYRtsSMqpIwCwJz/Ouh0jVDasodCwPHEbDH44wa46s3f3TuoU1b3kbVp8MtKmVdtxOjLzkNXPS6OPDHiP7MszSxzfKw9P7p/p+Nd4dc+wCAbFxOuVJBIx+ANYOv2z33iHT71V4Mb78H5cDGDz05NRTm1JXZdWmnF2Q1FAAFLtApjsVpFbPWu880YsBJ4qxFbleoqaFBkcVcEfy5Apgc7q9icecqggMGJx07GlmWM20YjVSxHJJxWpdoWtZ1I6of5VjwLFdeUkqhHQ8NjkVw14qMrrqenhajlGz6HV28qNZW5aBGWPCt84JHuKsaj5fmeZFKwGzb5f97OOT9MVHaWVp5YmlEU0y8I4UZH0pk5MkrH3xWdKCnLUvEVnTjpuZUyD0qo/B4rVuI8CqJgJavSR5JZidQAO9WfPVF5NZkZZ5FROWb9K6S00aOSISZ3nuTyfpXPVrxhp1NKdJy1OX1Rr0wnYmyJh8zA5P09qiggWWNSRzXefYIolUFck9PWki0uz3ZMA/L/CuCdVzfvHfT5YKyRlWMKW0ChF+Yjk1YOl3X2YXAUkE5298etbsFpAjDZCPbPNX+q5JzjrRTquDuhVbTVjg5D1BqsCN1dveaba3inemHP8AGvBrj9QsJNOvDFJ8ynlGHRhXoUq8Z6dThnTcT//Z";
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
  const cls = "h-20 w-20 rounded-full border border-foreground/80";
  if (failed) {
    return (
      <div
        aria-label={alt}
        style={display}
        className={`${cls} flex items-center justify-center bg-muted text-2xl text-muted-foreground`}
      >
        {alt.charAt(0).toUpperCase()}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      width={80}
      height={80}
      onError={() => setFailed(true)}
      className={`${cls} object-cover`}
    />
  );
}

export default function Contributors() {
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
            MIWeather &nbsp;·&nbsp; Contributors
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 pb-24 pt-16 sm:pt-[72px]">
        {/* Hero */}
        <p
          style={{ ...mono, color: TEAL }}
          className="text-[11px] uppercase tracking-wider"
        >
          The team
        </p>
        <h1
          style={display}
          className="mt-5 text-6xl font-normal leading-[1.05] tracking-tight sm:text-7xl md:text-[88px]"
        >
          Who built this.
        </h1>
        <p className="mt-8 max-w-[640px] text-xl leading-relaxed text-foreground/80">
          MIWeather is open source. These are the people and helpers behind it, taken from our{" "}
          <a
            href={`${REPO}/graphs/contributors`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: TEAL }}
            className="hover:underline"
          >
            GitHub contributors
          </a>
          .
        </p>

        <div
          className="mt-14 h-px w-full"
          style={{
            background: `linear-gradient(90deg, transparent, ${TEAL}66, transparent)`,
          }}
        />

        {/* Contributors */}
        <ol className="mt-14 space-y-12">
          {people.map((p) => (
            <li
              key={p.name}
              className="grid grid-cols-1 gap-5 md:grid-cols-[168px_1fr] md:gap-8"
            >
              {/* Left meta column */}
              <div className="flex items-center gap-4 md:flex-col md:items-end md:gap-3 md:pt-1">
                <Avatar src={p.avatar} alt={p.name} />
                <div className="flex flex-col gap-2 md:items-end">
                  <span
                    style={mono}
                    className="text-[11px] uppercase tracking-wider text-muted-foreground md:text-right"
                  >
                    {p.commits} commits
                  </span>
                  <div className="flex flex-wrap gap-2 md:justify-end">
                    {p.tags.map((t) => (
                      <span
                        key={t}
                        style={{
                          ...mono,
                          color: TEAL,
                          borderColor: `${TEAL}66`,
                          backgroundColor: `${TEAL}1A`,
                        }}
                        className="rounded-[3px] border px-2 py-0.5 text-[10px] uppercase tracking-wider"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Card */}
              <article className="rounded-lg border border-foreground/80 bg-card p-6">
                <h2 style={display} className="text-2xl font-normal leading-tight sm:text-[28px]">
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {p.name}
                  </a>
                </h2>
                <p style={mono} className="mt-1 text-xs text-muted-foreground">
                  {p.handle}
                </p>
                <p className="mt-3 text-[15px] leading-relaxed text-foreground/80">
                  {p.tagline}
                </p>

                <hr className="my-5 border-border" />

                <ul className="space-y-3 text-[15px] leading-snug text-foreground/90">
                  {p.did.map((d) => (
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
              </article>
            </li>
          ))}
        </ol>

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
