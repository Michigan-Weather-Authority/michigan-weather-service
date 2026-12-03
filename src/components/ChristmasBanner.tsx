import { useEffect, useState } from "react";
import { X } from "lucide-react";

const KEY = "miweather_xmas_banner_2026_dismissed";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

export function ChristmasBanner() {
  const [now, setNow] = useState<number | null>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    try { setHidden(localStorage.getItem(KEY) === "1"); } catch { /* ignore */ }
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (now === null || hidden) return null;
  const year = new Date(now).getFullYear();
  const xmas = new Date(year, 11, 25).getTime();
  const after = new Date(year, 11, 26).getTime();
  if (now >= after || new Date(now).getMonth() !== 11) return null;
  const isDay = now >= xmas;
  const p = parts(xmas - now);

  return (
    <div role="region" aria-label="Christmas announcement" className="relative z-50 border-b border-border bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-3 px-10 py-2 text-center text-sm font-medium">
        <span aria-hidden="true">🎄</span>
        {isDay ? (
          <span>Merry Christmas from MIWeather! 🎁</span>
        ) : (
          <span>
            Merry Christmas from MIWeather! <span className="font-mono tabular-nums">{p.d}d {p.h}h {p.m}m {p.s}s</span> until Christmas
          </span>
        )}
        <span aria-hidden="true">❄️</span>
      </div>
      <button
        type="button"
        aria-label="Dismiss Christmas announcement"
        onClick={() => { setHidden(true); try { localStorage.setItem(KEY, "1"); } catch { /* ignore */ } }}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 opacity-80 hover:opacity-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
