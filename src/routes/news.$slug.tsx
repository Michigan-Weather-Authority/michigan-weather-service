import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, CircleDashed, Clock, ExternalLink, Link2, Loader2, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getNewsArticle, formatNewsDate, readingMinutes, type NewsArticle } from "@/lib/news-articles";

export const Route = createFileRoute("/news/$slug")({
  loader: ({ params }) => {
    const article = getNewsArticle(params.slug);
    if (!article) throw notFound();
    return { article };
  },
  head: ({ loaderData }) => {
    const a = loaderData?.article;
    if (!a) return { meta: [{ title: "Article not found — MIWeather" }, { name: "robots", content: "noindex" }] };
    return {
      meta: [
        { title: `${a.title} — MIWeather News` },
        { name: "description", content: a.summary },
        { property: "og:title", content: a.title },
        { property: "og:description", content: a.summary },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: ArticlePage,
  errorComponent: ({ error }: ErrorComponentProps) => <main className="max-w-3xl mx-auto p-8"><p>Couldn't load this article: {error.message}</p><Link to="/news" className="text-accent underline">Back to news</Link></main>,
  notFoundComponent: () => <main className="max-w-3xl mx-auto p-8"><h1 className="font-display text-3xl">Article not found</h1><Link to="/news" className="mt-4 inline-block text-accent underline">Back to news</Link></main>,
});

function sectionId(heading: string) {
  return heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function Countdown({ deadline }: { deadline: NonNullable<NewsArticle["deadline"]> }) {
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    const ms = new Date(deadline.iso).getTime() - Date.now();
    setDays(Math.max(0, Math.ceil(ms / 86_400_000)));
  }, [deadline.iso]);
  return (
    <div className="rounded-xl border border-accent/40 bg-accent/10 p-5">
      <p className="text-xs font-mono uppercase text-accent flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> {deadline.label}</p>
      <p className="mt-2 font-display text-4xl">{days === null ? "—" : days === 0 ? "Today" : `${days} days`}</p>
      <p className="text-sm text-muted-foreground">until {new Date(deadline.iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
    </div>
  );
}

function ArticlePage() {
  const { article } = Route.useLoaderData();
  const [copied, setCopied] = useState(false);
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-5 py-8 sm:py-12 min-h-screen">
      <Link to="/news" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-accent mb-8"><ArrowLeft className="h-4 w-4" /> All news</Link>
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Badge>{article.category}</Badge>
        <span>{formatNewsDate(article.date)}</span><span>·</span>
        <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {readingMinutes(article)} min read</span><span>·</span>
        <span>{article.author}</span>
      </div>
      <h1 className="mt-4 font-display text-4xl sm:text-5xl leading-tight break-words">{article.title}</h1>
      <p className="mt-4 text-lg text-muted-foreground max-w-3xl">{article.summary}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {article.tags.map((t) => <Link key={t} to="/news" search={{ tag: t }} className="text-xs px-2.5 py-1 rounded-full border border-border hover:border-accent">#{t}</Link>)}
        <Button variant="outline" size="sm" onClick={share} className="ml-auto gap-2"><Link2 className="h-4 w-4" /> {copied ? "Link copied" : "Copy link"}</Button>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
        <article className="space-y-10 text-[15px] leading-relaxed">
          {article.sections.map((s) => (
            <section key={s.heading} id={sectionId(s.heading)} className="scroll-mt-6">
              <h2 className="font-display text-2xl mb-3">{s.heading}</h2>
              {s.paragraphs.map((p) => <p key={p.slice(0, 40)} className="mb-4">{p}</p>)}
              {s.bullets && <ul className="space-y-2">{s.bullets.map((b) => <li key={b} className="flex gap-2"><CheckCircle2 className="h-5 w-5 shrink-0 text-accent mt-0.5" /><span>{b}</span></li>)}</ul>}
            </section>
          ))}
          {article.sources && (
            <section>
              <h2 className="font-display text-xl mb-3">Sources</h2>
              <ul className="space-y-2 text-sm">{article.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent underline">{s.label} <ExternalLink className="h-3 w-3" /></a></li>)}</ul>
            </section>
          )}
        </article>

        <aside className="space-y-6 lg:sticky lg:top-6 self-start">
          {article.deadline && <Countdown deadline={article.deadline} />}
          {article.milestones && (
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="text-xs font-mono uppercase text-muted-foreground mb-4">Our roadmap</p>
              <ol className="space-y-4">
                {article.milestones.map((m) => (
                  <li key={m.label} className="flex gap-3">
                    {m.state === "done" ? <CheckCircle2 className="h-5 w-5 shrink-0 text-accent" /> : m.state === "in-progress" ? <Loader2 className="h-5 w-5 shrink-0 text-warning" /> : <CircleDashed className="h-5 w-5 shrink-0 text-muted-foreground" />}
                    <div className="min-w-0"><p className="text-xs text-muted-foreground">{m.date}</p><p className="text-sm">{m.label}</p></div>
                  </li>
                ))}
              </ol>
            </div>
          )}
          <nav className="rounded-xl border border-border bg-card p-5" aria-label="On this page">
            <p className="text-xs font-mono uppercase text-muted-foreground mb-3">On this page</p>
            <ul className="space-y-2 text-sm">{article.sections.map((s) => <li key={s.heading}><a href={`#${sectionId(s.heading)}`} className="hover:text-accent">{s.heading}</a></li>)}</ul>
          </nav>
        </aside>
      </div>
    </main>
  );
}
