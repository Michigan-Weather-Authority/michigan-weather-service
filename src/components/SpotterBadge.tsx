import { ShieldCheck, Award, CheckCircle2, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export type SpotterTier = "skywarn" | "top_reporter" | "verified" | "community";

interface SpotterBadgeProps {
  confirmedCount?: number;
  isSkywarn?: boolean;
  tierOverride?: SpotterTier;
  className?: string;
}

export function resolveSpotterTier(confirmedCount = 0, isSkywarn = false): SpotterTier {
  if (isSkywarn) return "skywarn";
  if (confirmedCount >= 5) return "top_reporter";
  if (confirmedCount >= 1) return "verified";
  return "community";
}

export function SpotterBadge({ confirmedCount = 0, isSkywarn = false, tierOverride, className }: SpotterBadgeProps) {
  const tier = tierOverride ?? resolveSpotterTier(confirmedCount, isSkywarn);

  switch (tier) {
    case "skywarn":
      return (
        <Badge variant="outline" className={`border-amber-500/50 bg-amber-500/10 text-amber-400 font-mono text-[10px] gap-1 px-1.5 py-0.5 ${className}`}>
          <ShieldCheck className="h-3 w-3 text-amber-400" /> SKYWARN Certified
        </Badge>
      );
    case "top_reporter":
      return (
        <Badge variant="outline" className={`border-accent/50 bg-accent/10 text-accent font-mono text-[10px] gap-1 px-1.5 py-0.5 ${className}`}>
          <Award className="h-3 w-3 text-accent" /> Top Reporter ({confirmedCount} Confirmed)
        </Badge>
      );
    case "verified":
      return (
        <Badge variant="outline" className={`border-emerald-500/50 bg-emerald-500/10 text-emerald-400 font-mono text-[10px] gap-1 px-1.5 py-0.5 ${className}`}>
          <CheckCircle2 className="h-3 w-3 text-emerald-400" /> Verified Spotter
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" className={`border-border bg-muted/30 text-muted-foreground font-mono text-[10px] gap-1 px-1.5 py-0.5 ${className}`}>
          <User className="h-3 w-3" /> Community Spotter
        </Badge>
      );
  }
}
