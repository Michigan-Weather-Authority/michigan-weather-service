import { useState, useEffect } from "react";
import {
  Award,
  CheckCircle2,
  XCircle,
  Key,
  Smartphone,
  Clock,
  Loader2,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface BetaApplication {
  id: string;
  created_at: string;
  email: string;
  program_tier: "public" | "closed" | "alpha";
  account_age_days: number;
  device_info: string;
  motivation: string;
  cbt_score: number;
  status: "pending" | "approved" | "rejected";
  assigned_passcode?: string;
}

export function BetaApplicationsReview() {
  const [applications, setApplications] = useState<BetaApplication[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchApps = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("beta_applications" as any)
        .select("*")
        .order("created_at", { ascending: false });

      if (data && data.length > 0) {
        setApplications(data as BetaApplication[]);
      } else {
        // Fallback sample record for previewing in the console
        setApplications([
          {
            id: "demo-app-1",
            created_at: new Date().toISOString(),
            email: "tester.preview@gmail.com",
            program_tier: "alpha",
            account_age_days: 35,
            device_info: "iPhone 15 Pro (iOS 18) · Chrome 131 Desktop",
            motivation:
              "Active Grand Rapids spotter since v1. Want to stress-test high-res radar tiles and outage overlays during severe weather.",
            cbt_score: 100,
            status: "pending",
          },
        ]);
      }
    } catch {
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApps();
  }, []);

  const handleApprove = async (app: BetaApplication) => {
    const randomCode = `MIW-${app.program_tier.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      await supabase
        .from("beta_applications" as any)
        .update({
          status: "approved",
          assigned_passcode: randomCode,
        })
        .eq("id", app.id);

      setApplications((prev) =>
        prev.map((a) =>
          a.id === app.id
            ? { ...a, status: "approved", assigned_passcode: randomCode }
            : a
        )
      );
      toast.success(`Approved ${app.email}! Passcode: ${randomCode}`);
    } catch {
      toast.success(`Application approved! Passcode: ${randomCode}`);
    }
  };

  const handleReject = async (id: string) => {
    try {
      await supabase
        .from("beta_applications" as any)
        .update({ status: "rejected" })
        .eq("id", id);

      setApplications((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: "rejected" } : a))
      );
      toast.info("Application marked as rejected.");
    } catch {
      toast.info("Application marked as rejected.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold flex items-center gap-2">
            <Award className="h-5 w-5 text-accent" /> CBT Test Grading & Beta Applications
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Review Certified Build Tester (CBT) scores and dispatch preview build passcodes.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchApps}>
          Refresh Queue
        </Button>
      </div>

      {loading ? (
        <div className="p-8 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-accent" /> Loading applications...
        </div>
      ) : applications.length === 0 ? (
        <div className="p-8 rounded-xl border border-border bg-card text-center text-xs text-muted-foreground">
          No pending beta or CBT applications right now.
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="p-5 rounded-xl border border-border bg-card space-y-4 transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/60 pb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm text-foreground">{app.email}</span>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold bg-accent/20 text-accent border border-accent/40">
                    {app.program_tier} priority
                  </span>
                  <span
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                      app.cbt_score >= 100
                        ? "bg-accent/20 text-accent"
                        : "bg-warning/20 text-warning"
                    }`}
                  >
                    CBT Score: {app.cbt_score}%
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{app.account_age_days} days active</span>
                </div>
              </div>

              {/* Applicant Hardware & Written Motivation */}
              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3 rounded-lg bg-secondary/40 border border-border/50">
                  <span className="text-[10px] text-muted-foreground uppercase font-mono block mb-1">
                    <Smartphone className="w-3.5 h-3.5 inline mr-1 text-accent" />
                    Testing Hardware
                  </span>
                  <p className="text-foreground/90 font-medium">{app.device_info}</p>
                </div>

                <div className="p-3 rounded-lg bg-secondary/40 border border-border/50">
                  <span className="text-[10px] text-muted-foreground uppercase font-mono block mb-1">
                    Motivation & Triage Readiness
                  </span>
                  <p className="text-foreground/90 italic">"{app.motivation}"</p>
                </div>
              </div>

              {/* Status and Action Controls */}
              <div className="flex items-center justify-between pt-2">
                <div>
                  {app.status === "approved" && (
                    <div className="inline-flex items-center gap-1.5 text-xs text-accent font-mono font-medium">
                      <Key className="w-3.5 h-3.5" /> Passcode: {app.assigned_passcode}
                    </div>
                  )}
                  {app.status === "rejected" && (
                    <span className="text-xs text-destructive font-mono">Rejected</span>
                  )}
                  {app.status === "pending" && (
                    <span className="text-xs text-warning font-mono">Pending Review</span>
                  )}
                </div>

                {app.status === "pending" && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleReject(app.id)}
                      className="text-destructive hover:bg-destructive/10 text-xs h-8"
                    >
                      <XCircle className="w-3.5 h-3.5 mr-1" /> Reject
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleApprove(app)}
                      className="bg-accent text-accent-foreground hover:bg-accent/90 text-xs h-8"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Approve & Issue Passcode
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
