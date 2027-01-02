import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, Clock, Eye, ShieldAlert, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  ACTIVE_SECURITY_ISSUES,
  PQC_CHECKLIST,
  SECURITY_LAST_UPDATED,
  SERVICE_AUDIT,
  type SecurityIssue,
} from "@/lib/security-status";

export const Route = createFileRoute("/security")({
  head: () => ({
    meta: [
      { title: "Security Center — MIWeather" },
      {
        name: "description",
        content:
          "Active security advisories, post-quantum cryptography (PQC) readiness checklist, and external service audit for MIWeather.",
      },
      { property: "og:title", content: "Security Center — MIWeather" },
      {
        property: "og:description",
        content:
          "Live view of MIWeather security advisories, PQC transition progress, and TLS service audit.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SecurityPage,
});

function severityBadgeVariant(severity: SecurityIssue["severity"]) {
  if (severity === "critical" || severity === "high") return "destructive" as const;
  if (severity === "medium") return "default" as const;
  return "secondary" as const;
}

function SecurityPage() {
  const mlkemCount = SERVICE_AUDIT.filter((r) => r.mlkem).length;
  const p256Count = SERVICE_AUDIT.filter((r) => r.certKey === "ECDSA P-256").length;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
        <div className="space-y-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition"
          >
            <ArrowLeft className="h-4 w-4" /> Back to MIWeather
          </Link>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-sm font-medium text-primary">
                <ShieldCheck className="h-4 w-4" /> Michigan Weather Authority Security Center
              </div>
              <h1 className="text-3xl font-bold tracking-tight">Security Status &amp; Advisories</h1>
              <p className="text-sm text-muted-foreground">
                Active security items, post-quantum cryptography readiness, and external API audit. Last updated{" "}
                {SECURITY_LAST_UPDATED}.
              </p>
            </div>
            <Badge variant="outline" className="text-xs">
              Target PQC deadline: Mar 15, 2027
            </Badge>
          </div>
        </div>

        <section className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">Active issues</p>
            <p className="mt-1 text-2xl font-bold">{ACTIVE_SECURITY_ISSUES.length}</p>
            <p className="text-xs text-muted-foreground">0 critical / 0 high</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">Hybrid PQC (X25519MLKEM768)</p>
            <p className="mt-1 text-2xl font-bold">
              {mlkemCount} / {SERVICE_AUDIT.length}
            </p>
            <p className="text-xs text-muted-foreground">endpoints enabled</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">ECDSA P-256 certs tracked</p>
            <p className="mt-1 text-2xl font-bold">{p256Count}</p>
            <p className="text-xs text-muted-foreground">monitored ahead of renewal</p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-primary" /> Active security issues
          </h2>
          {ACTIVE_SECURITY_ISSUES.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">
              No active security issues reported.
            </div>
          ) : (
            <div className="space-y-3">
              {ACTIVE_SECURITY_ISSUES.map((issue) => (
                <article key={issue.id} className="rounded-xl border border-border bg-card p-5 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">{issue.id}</span>
                    <Badge variant={severityBadgeVariant(issue.severity)} className="capitalize">
                      {issue.severity}
                    </Badge>
                    <Badge variant="outline" className="capitalize">
                      {issue.status.replace("-", " ")}
                    </Badge>
                    <span className="ml-auto text-xs text-muted-foreground">Updated {issue.updated}</span>
                  </div>
                  <h3 className="font-semibold">{issue.title}</h3>
                  <p className="text-sm text-muted-foreground">{issue.summary}</p>
                  {issue.link ? (
                    <Link to={issue.link.to} className="inline-flex text-sm font-medium text-primary hover:underline">
                      {issue.link.label} →
                    </Link>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Cryptographic inventory checklist</h2>
          <div className="divide-y divide-border rounded-xl border border-border bg-card">
            {PQC_CHECKLIST.map((item) => (
              <div key={item.area} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 font-medium text-sm">
                    {item.state === "done" ? (
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                    ) : item.state === "monitoring" ? (
                      <Eye className="h-4 w-4 text-muted-foreground shrink-0" />
                    ) : (
                      <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                    )}
                    <span>{item.area}</span>
                  </div>
                  <p className="text-xs text-muted-foreground pl-6">{item.detail}</p>
                </div>
                <div className="flex items-center gap-2 pl-6 sm:pl-0 shrink-0">
                  <Badge variant="outline" className="text-xs">
                    {item.owner}
                  </Badge>
                  <Badge variant={item.state === "done" ? "default" : "secondary"} className="text-xs capitalize">
                    {item.state}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">External HTTPS service audit</h2>
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Service</th>
                  <th className="px-4 py-2.5 font-medium">Host</th>
                  <th className="px-4 py-2.5 font-medium">ML-KEM</th>
                  <th className="px-4 py-2.5 font-medium">Cert Key</th>
                  <th className="px-4 py-2.5 font-medium">Expires</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {SERVICE_AUDIT.map((row) => (
                  <tr key={row.host}>
                    <td className="px-4 py-2.5 font-medium">{row.service}</td>
                    <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">{row.host}</td>
                    <td className="px-4 py-2.5">
                      <Badge variant={row.mlkem ? "default" : "secondary"} className="text-xs">
                        {row.mlkem ? "Yes" : "TLS 1.3 only"}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 text-xs">{row.certKey}</td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground">{row.expires}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="rounded-xl border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
          Report a security issue or unexpected browser certificate warning to{" "}
          <a href="mailto:greenhenry441@gmail.com" className="font-medium text-primary hover:underline">
            greenhenry441@gmail.com
          </a>
          . Never click through full-page HTTPS warnings.
        </footer>
      </div>
    </div>
  );
}
