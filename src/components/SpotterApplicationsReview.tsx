import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { listSpotterApplications, reviewSpotterApplication } from "@/lib/spotter-staff.functions";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function SpotterApplicationsReview() {
  const list = useServerFn(listSpotterApplications);
  const review = useServerFn(reviewSpotterApplication);
  const [apps, setApps] = useState<any[]>([]);
  const load = () => list().then(setApps).catch(() => {});
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const act = async (id: string, status: "approved" | "denied") => {
    try { await review({ data: { id, status } }); toast.success(`Application ${status}`); load(); }
    catch { toast.error("Could not update application"); }
  };

  return (
    <div className="space-y-2">
      <h3 className="font-display tracking-wider text-xs uppercase font-semibold">Spotter Verification Applications</h3>
      {apps.length === 0 && <p className="text-xs text-muted-foreground">No applications yet.</p>}
      {apps.map((a) => (
        <div key={a.id} className="rounded-lg border border-border bg-card p-3 text-xs space-y-1">
          <div className="flex justify-between gap-2"><span className="font-semibold">{a.full_name}</span><span className="capitalize text-accent">{a.status}</span></div>
          <div className="text-muted-foreground">{a.email ?? "no email"} · {a.home_county} County · {a.years_experience} yrs · SKYWARN {a.skywarn_trained_on}{a.skywarn_cert_id ? ` (#${a.skywarn_cert_id})` : ""}</div>
          <p>{a.reason}</p>
          {a.status === "pending" && (
            <div className="flex gap-2 pt-1">
              <Button size="sm" className="h-7 text-xs" onClick={() => act(a.id, "approved")}>Approve</Button>
              <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => act(a.id, "denied")}>Deny</Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
