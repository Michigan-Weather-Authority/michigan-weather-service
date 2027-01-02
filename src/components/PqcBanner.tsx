import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ShieldCheck, X } from "lucide-react";

const KEY = "miweather_pqc_banner_2027_dismissed";

export function PqcBanner() {
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    try {
      setHidden(localStorage.getItem(KEY) === "1");
    } catch {
      setHidden(false);
    }
  }, []);

  if (hidden) return null;

  return (
    <div
      role="region"
      aria-label="Post-quantum security announcement"
      className="relative z-50 border-b border-border bg-primary text-primary-foreground"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-10 py-2 text-center text-sm font-medium">
        <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          MIWeather is upgrading to post-quantum cryptography (PQC) — target: fully quantum-secure by March 15, 2027 as browsers phase in new certificate standards.
        </span>
        <Link
          to="/news/$slug"
          params={{ slug: "post-quantum-cryptography" }}
          className="underline underline-offset-2 font-semibold whitespace-nowrap"
        >
          Read what&apos;s happening
        </Link>
      </div>
      <button
        type="button"
        aria-label="Dismiss PQC announcement"
        onClick={() => {
          setHidden(true);
          try {
            localStorage.setItem(KEY, "1");
          } catch {
            /* ignore */
          }
        }}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 opacity-80 hover:opacity-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
