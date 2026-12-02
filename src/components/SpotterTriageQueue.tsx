import { useState, useEffect } from "react";
import { triageReportWithHailey } from "@/lib/hailey.functions";
import { useServerFn } from "@tanstack/react-start";
import { listReportsForStaff, staffDeleteReport } from "@/lib/spotter-staff.functions";
import { SpotterApplicationsReview } from "@/components/SpotterApplicationsReview";
import { SpotterBadge } from "@/components/SpotterBadge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, ShieldCheck, AlertCircle, ArrowRight, Loader2, CheckCircle2, MapPin, Trash2, User } from "lucide-react";
import { toast } from "sonner";

interface TriageResult {
  credibility: "High" | "Moderate" | "Suspicious";
  action: "verify_and_alert" | "verify_only" | "request_corroboration" | "dismiss";
  alertHeadline?: string | null;
  explanation: string;
}

interface Props {
  onApplyAlert?: (headline: string, county: string, notes: string) => void;
}

export function SpotterTriageQueue({ onApplyAlert }: Props) {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [evaluatingId, setEvaluatingId] = useState<string | null>(null);
  const [triageResults, setTriageResults] = useState<Record<string, TriageResult>>({});

  const listStaff = useServerFn(listReportsForStaff);
  const removeReport = useServerFn(staffDeleteReport);

  const deleteReport = async (id: string, quiet = false) => {
    try {
      await removeReport({ data: { report_id: id } });
      setReports((prev) => prev.filter((r) => r.id !== id));
      if (!quiet) toast.success("Report deleted");
    } catch {
      toast.error("Could not delete report");
    }
  };

  useEffect(() => {
    listStaff()
      .then((data) => setReports(data || []))
      .catch(() => toast.error("Failed to load spotter reports"))
      .finally(() => setLoading(false));
  }, []);

  const handleAskHailey = async (report: any) => {
    setEvaluatingId(report.id);
    try {
      const res = await triageReportWithHailey({
        data: {
          reportId: report.id,
          kind: report.kind,
          measurement: report.measurement,
          locationLabel: report.location_label,
          notes: report.notes,
          confirmedCount: report.confirmed_count ?? 0,
          doubtCount: report.doubt_count ?? 0,
        },
      });
      setTriageResults((prev) => ({ ...prev, [report.id]: res as TriageResult }));
      toast.success("Hailey completed report triage");
    } catch {
      toast.error("Hailey could not evaluate report");
    } finally {
      setEvaluatingId(null);
    }
  };

  const handleExecuteAction = async (report: any, triage: TriageResult) => {
    if (triage.action === "verify_and_alert" && onApplyAlert) {
      onApplyAlert(
        triage.alertHeadline || `Confirmed Spotter Report: ${report.kind.toUpperCase()}`,
        report.location_label || "Kent",
        `Verified spotter report: ${report.measurement || report.kind}. ${report.notes || ""}`
      );
      toast.success("Loaded alert into Command Console!");
    } else {
      toast.success("Hailey's action applied.");
    }
    await deleteReport(report.id, true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8 text-xs text-muted-foreground gap-2">
        <Loader2 className="h-4 w-4 animate-spin text-accent" /> Loading live spotter feed...
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between border-b border-border pb-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-accent" />
          <h3 className="font-display tracking-wider text-xs uppercase font-semibold text-foreground">
            Live Spotter Verification & Triage Queue
          </h3>
        </div>
        <span className="text-[11px] font-mono text-muted-foreground">{reports.length} incoming reports</span>
      </div>

      {reports.length === 0 ? (
        <p className="text-xs text-muted-foreground py-4 text-center">No pending spotter reports.</p>
      ) : (
        <div className="space-y-3">
          {reports.map((r) => {
            const triage = triageResults[r.id];
            const isEvaluating = evaluatingId === r.id;

            return (
              <div key={r.id} className="rounded-xl border border-border/70 bg-card p-3.5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline" className="font-mono text-[10px] uppercase font-bold text-accent border-accent/40 bg-accent/10">
                      {r.kind.replace("_", " ")}
                    </Badge>
                    {r.measurement && (
                      <span className="text-xs font-semibold text-foreground">
                        {r.measurement}
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-muted-foreground" /> {r.location_label || "Michigan"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <SpotterBadge confirmedCount={r.confirmed_count ?? 0} />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => { if (confirm("Delete this report?")) deleteReport(r.id); }}
                      className="h-7 text-xs gap-1 border-destructive/40 text-destructive hover:bg-destructive/10"
                      aria-label="Delete report"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isEvaluating}
                      onClick={() => handleAskHailey(r)}
                      className="h-7 text-xs gap-1 border-violet-500/40 bg-violet-500/10 text-violet-400 hover:bg-violet-500/20"
                    >
                      {isEvaluating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                      Ask Hailey
                    </Button>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <User className="h-3 w-3" />
                  Reported by <span className="text-foreground font-semibold">{r.reporter_name || r.reporter_email || "Unknown account"}</span>
                  {r.reporter_email && r.reporter_name && <span>({r.reporter_email})</span>}
                  {r.reporter_verified && <span className="text-accent font-semibold">· Verified Spotter</span>}
                  <span>· {new Date(r.created_at).toLocaleString()}</span>
                </div>

                {r.notes && (
                  <p className="text-xs text-muted-foreground bg-muted/20 p-2 rounded-lg border border-border/40">
                    "{r.notes}"
                  </p>
                )}

                {/* HAILEY RECOMMENDATION CARD */}
                {triage && (
                  <div className="rounded-lg border border-violet-500/30 bg-violet-950/20 p-3 space-y-2 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300">
                        <Sparkles className="h-3.5 w-3.5" /> Hailey Recommendation
                      </span>
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-mono uppercase ${
                          triage.credibility === "High"
                            ? "border-emerald-500 text-emerald-400 bg-emerald-500/10"
                            : triage.credibility === "Moderate"
                            ? "border-amber-500 text-amber-400 bg-amber-500/10"
                            : "border-destructive text-destructive bg-destructive/10"
                        }`}
                      >
                        {triage.credibility} Credibility
                      </Badge>
                    </div>

                    <p className="text-xs text-foreground/90 leading-relaxed">
                      {triage.explanation}
                    </p>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] font-mono text-muted-foreground">
                        Action: <span className="text-foreground font-semibold">{triage.action.replace(/_/g, " ")}</span>
                      </span>
                      <Button
                        size="sm"
                        onClick={() => handleExecuteAction(r, triage)}
                        className="h-7 text-xs gap-1 bg-violet-600 hover:bg-violet-500 text-white font-semibold"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {triage.action === "verify_and_alert" ? "Issue Alert from Report" : "Confirm & Verify"}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      <p className="text-[10px] text-muted-foreground">Reports are deleted automatically after 24 hours, or right after Hailey's action is applied.</p>
      <div className="border-t border-border pt-3">
        <SpotterApplicationsReview />
      </div>
    </div>
  );
}
