import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { ArrowLeft, ArrowRight, Clock, Newspaper, Search, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { NEWS_ARTICLES, filterNews, formatNewsDate, readingMinutes } from "@/lib/news-articles";

const searchSchema = z.object({ q: z.string().optional(), tag: z.string().optional() });

export const Route = createFileRoute("/news/")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Newsroom — MIWeather" },
      { name: "description", content: "News, security updates and announcements from MIWeather and Michigan Weather Authority." },
      { property: "og:title", content: "MIWeather Newsroom" },
      { property: "og:description", content: "News, security updates and announcements from MIWeather." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NewsIndex,
});

const ALL_TAGS = Array.from(new Set(NEWS_ARTICLES.flatMap((a) => [a.category, ...a.tags])));

function NewsIndex() {
  const { q = "", tag = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const results = filterNews(NEWS_ARTICLES, q, tag);
  const featured = !q && !tag ? results.find((a) => a.featured) : undefined;
  const rest = results.filter((a) => a !== featured);

  return (
    <main className="max-w-5xl mx-auto px-5 py-8 sm:py-12 min-h-screen">
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-accent mb-8"><ArrowLeft className="h-4 w-4" /> Weather</Link>
      <p className="text-xs font-mono uppercase text-accent mb-3 flex items-center gap-2"><Newspaper className="h-4 w-4" /> Newsroom</p>
      <h1 className="font-display text-4xl sm:text-5xl leading-tight">MIWeather News</h1>
      <p className="mt-3 text-muted-foreground max-w-2xl">Announcements, security updates and stories from the MIWeather team at Michigan Weather Authority.</p>

      <div className="mt-8 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] items-start">
        <label className="relative block">
          <span className="sr-only">Search articles</span>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => navigate({ to: ".", search: (prev) => ({ ...prev, q: e.target.value || undefined }), replace: true })} placeholder="Search articles" className="pl-9" />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
          <button type="button" onClick={() => navigate({ to: ".", search: (prev) => ({ ...prev, tag: undefined }) })} className={`px-3 py-1.5 rounded-full text-xs border transition ${!tag ? "bg-accent text-accent-foreground border-accent" : "border-border hover:border-accent"}`} aria-pressed={!tag}>All</button>
          {ALL_TAGS.map((t) => (
            <button key={t} type="button" onClick={() => navigate({ to: ".", search: (prev) => ({ ...prev, tag: tag === t ? undefined : t }) })} className={`px-3 py-1.5 rounded-full text-xs border transition ${tag === t ? "bg-accent text-accent-foreground border-accent" : "border-border hover:border-accent"}`} aria-pressed={tag === t}>{t}</button>
          ))}
        </div>
      </div>

      {featured && (
        <Link to="/news/$slug" params={{ slug: featured.slug }} className="group mt-8 block rounded-2xl border border-accent/40 bg-card p-6 sm:p-8 shadow-lg hover:border-accent transition">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Badge className="gap-1"><ShieldCheck className="h-3 w-3" /> Featured · {featured.category}</Badge>
            <span>{formatNewsDate(featured.date)}</span><span>·</span>
            <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {readingMinutes(featured)} min read</span>
          </div>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl leading-tight group-hover:text-accent transition">{featured.title}</h2>
          <p className="mt-3 text-muted-foreground max-w-3xl">{featured.summary}</p>
          <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-accent">Read article <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" /></span>
        </Link>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {rest.map((a) => (
          <Link key={a.slug} to="/news/$slug" params={{ slug: a.slug }} className="group rounded-xl border border-border bg-card p-5 hover:border-accent transition">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><Badge variant="secondary">{a.category}</Badge><span>{formatNewsDate(a.date)}</span><span>· {readingMinutes(a)} min read</span></div>
            <h2 className="mt-3 font-display text-xl group-hover:text-accent transition">{a.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{a.summary}</p>
          </Link>
        ))}
      </div>
      {results.length === 0 && <p className="mt-10 text-center text-muted-foreground">No articles match that search yet.</p>}
    </main>
  );
}
