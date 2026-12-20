import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Sparkles, X, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AssistantConversation } from "@/components/AssistantConversation";

// Keep the legacy export for existing imports; all visible branding is MIWeather Assistant.
export function HaileyChat() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (pathname === "/ai") return null;
  return <>
    {!open && <Button onClick={() => setOpen(true)} aria-label="Chat with MIWeather Assistant" className="fixed bottom-5 right-5 z-40 gap-2 rounded-full shadow-lg"><Sparkles className="h-4 w-4" />MIWeather Assistant</Button>}
    {open && <div role="dialog" aria-modal="false" aria-label="MIWeather Assistant chat" className="fixed bottom-20 right-4 z-50 flex h-[min(690px,88dvh)] w-[calc(100vw-2rem)] max-w-[420px] flex-col overflow-hidden rounded-xl border border-accent/30 bg-card shadow-2xl">
      <div className="flex items-center justify-between gap-2 border-b border-border p-4"><div className="min-w-0"><h2 className="text-sm font-bold">MIWeather Assistant</h2><p className="text-[11px] text-muted-foreground">Your Michigan weather guide</p></div><div className="flex shrink-0 gap-2"><Link to="/ai" onClick={() => setOpen(false)} aria-label="Open full AI page" className="p-2 text-accent"><ArrowUpRight className="h-4 w-4" /></Link><button type="button" onClick={() => setOpen(false)} aria-label="Close assistant chat" className="p-2"><X className="h-4 w-4" /></button></div></div>
      <AssistantConversation compact />
    </div>}
  </>;
}
