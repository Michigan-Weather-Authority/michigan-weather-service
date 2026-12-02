import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { applyForSpotterVerification, getMySpotterApplication } from "@/lib/spotter-staff.functions";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export function SpotterApplyCard() {
  const apply = useServerFn(applyForSpotterVerification);
  const getMine = useServerFn(getMySpotterApplication);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [app, setApp] = useState<{ status: string } | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ full_name: "", skywarn_trained_on: "", skywarn_cert_id: "", years_experience: 0, home_county: "", reason: "", agree: false });

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSignedIn(!!data.session);
      if (data.session) getMine().then(setApp).catch(() => {});
    });
  }, [getMine]);

  if (signedIn === null) return null;

  const submit = async () => {
    if (!f.agree) return toast.error("Please agree to the spotter code of conduct.");
    setBusy(true);
    try {
      const res = await apply({ data: { ...f, agree: true, skywarn_cert_id: f.skywarn_cert_id || null } });
      if (res.ok) { toast.success("Application sent! Staff will review it."); setApp({ status: "pending" }); setOpen(false); }
      else toast.error(res.error);
    } catch { toast.error("Please fill in every field (reason needs 30+ characters)."); }
    finally { setBusy(false); }
  };

  return (
    <div className="rounded-xl border border-accent/40 bg-accent/5 p-5 space-y-3">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-accent" />
        <h2 className="font-display text-lg">Become a Verified Spotter</h2>
      </div>
      <ul className="text-xs text-muted-foreground list-disc pl-5 space-y-0.5">
        <li>Account at least 7 days old</li>
        <li>SKYWARN spotter training completed within the last 3 years</li>
        <li>Your home county and a short reason (30+ characters)</li>
        <li>Agree to the spotter code of conduct</li>
      </ul>
      {!signedIn ? (
        <p className="text-xs text-muted-foreground">Sign in to apply.</p>
      ) : app && app.status !== "denied" ? (
        <p className="text-sm">Application status: <span className="font-semibold capitalize text-accent">{app.status}</span></p>
      ) : !open ? (
        <Button size="sm" onClick={() => setOpen(true)}>{app?.status === "denied" ? "Re-apply" : "Apply now"}</Button>
      ) : (
        <div className="grid gap-3">
          <div className="space-y-1"><Label>Full name</Label><Input value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} /></div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1"><Label>SKYWARN training date</Label><Input type="date" value={f.skywarn_trained_on} onChange={(e) => setF({ ...f, skywarn_trained_on: e.target.value })} /></div>
            <div className="space-y-1"><Label>Certificate ID (optional)</Label><Input value={f.skywarn_cert_id} onChange={(e) => setF({ ...f, skywarn_cert_id: e.target.value })} /></div>
            <div className="space-y-1"><Label>Years spotting</Label><Input type="number" min={0} value={f.years_experience} onChange={(e) => setF({ ...f, years_experience: Number(e.target.value) || 0 })} /></div>
            <div className="space-y-1"><Label>Home county</Label><Input value={f.home_county} onChange={(e) => setF({ ...f, home_county: e.target.value })} /></div>
          </div>
          <div className="space-y-1"><Label>Why do you want to be verified?</Label><Textarea value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} /></div>
          <label className="flex items-start gap-2 text-xs"><input type="checkbox" checked={f.agree} onChange={(e) => setF({ ...f, agree: e.target.checked })} className="mt-0.5" /> I will only submit honest, first-hand reports and follow NWS spotter safety guidance.</label>
          <Button onClick={submit} disabled={busy}>{busy ? "Sending…" : "Submit application"}</Button>
        </div>
      )}
    </div>
  );
}
