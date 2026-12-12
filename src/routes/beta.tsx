import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  FlaskConical,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowLeft,
  Lock,
  Unlock,
  Award,
  Sparkles,
  Tag,
  Filter,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/beta")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Beta Program & CBT Testing · MIWeather" },
      {
        name: "description",
        content:
          "Apply for targeted MIWeather Pre-Alpha, Alpha, Closed, and Public Beta feature tracks. Certified Build Tester (CBT) qualifications.",
      },
      { property: "og:title", content: "Beta Program & CBT Testing · MIWeather" },
      {
        property: "og:description",
        content:
          "Select targeted Michigan Weather Authority test tracks, verify qualifications, and unlock preview builds.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: BetaPage,
});

export type BetaChannel = "pre-alpha" | "alpha" | "closed" | "public";

export interface BetaTrack {
  id: string;
  title: string;
  description: string;
  channel: BetaChannel;
  tags: string[];
  status: "open" | "invite-only" | "full";
  minCbtScore?: number;
}

export const ACTIVE_BETAS: BetaTrack[] = [
  {
    id: "lake-effect-radar-v2",
    title: "Lake-Effect Radar 2.0 & Band Tracking",
    description:
      "High-resolution snow squall vectoring and lake-effect band inland penetration prediction models along Lake Michigan and Lake Superior.",
    channel: "pre-alpha",
    tags: ["Radar", "Lake-Effect", "Winter-Sports", "Experimental"],
    status: "invite-only",
    minCbtScore: 100,
  },
  {
    id: "hailey-voice-briefings",
    title: "Hailey AI Voice Daily Weather Briefings",
    description:
      "Interactive audio voice summaries tailored to your active Michigan county, school commutes, and morning road freeze risks.",
    channel: "alpha",
    tags: ["AI", "Hailey", "Audio", "Personalization"],
    status: "open",
    minCbtScore: 100,
  },
  {
    id: "marine-buoy-telemetry",
    title: "Great Lakes Buoy & Wave Height Live Mesh",
    description:
      "Direct NOAA/GLERL marine station telemetry integration, wave swell vectoring, and gale surge warning overlays.",
    channel: "closed",
    tags: ["Marine", "Great Lakes", "Telemetry"],
    status: "open",
  },
  {
    id: "pwa-background-eas",
    title: "Offline PWA & Background EAS Alerts",
    description:
      "Push notification reliability testing and offline cache persistence when cellular signal degrades along rural Michigan corridors.",
    channel: "public",
    tags: ["PWA", "EAS", "Notifications", "Mobile"],
    status: "open",
  },
  {
    id: "spotter-photo-radar-sync",
    title: "Spotter Ground Truth Photo Sync",
    description:
      "Synchronizing SKYWARN spotter hail/damage photo uploads directly to concurrent radar scans for faster triage.",
    channel: "closed",
    tags: ["Spotter", "Radar", "Photos"],
    status: "open",
  },
];

interface TestQuestion {
  id: string;
  scenario: string;
  options: { label: string; correct: boolean }[];
}

const CBT_QUESTIONS: TestQuestion[] = [
  {
    id: "repro_steps",
    scenario:
      "When testing an experimental radar layer, you notice tile rendering stalls. What is the proper bug report format?",
    options: [
      { label: "Post 'radar is broken' in general discussion", correct: false },
      {
        label:
          "Record exact steps to reproduce, zoom level, browser/device model, and console network errors",
        correct: true,
      },
      { label: "Wait a few days to see if someone else reports it", correct: false },
    ],
  },
  {
    id: "upstream_vs_app",
    scenario:
      "NWS alerts stop updating across the app, but radar and Great Lakes feeds work normally. What is the likely cause?",
    options: [
      {
        label:
          "An upstream National Weather Service API timeout or latency issue, verified via the /status monitor",
        correct: true,
      },
      { label: "A total client-side device crash requiring OS restart", correct: false },
      { label: "Your internet service provider blocking weather data", correct: false },
    ],
  },
  {
    id: "eas_testing",
    scenario:
      "During an Alpha EAS simulation, you receive a test warning push notification. What is your responsibility?",
    options: [
      { label: "Call 911 or alert local news stations immediately", correct: false },
      { label: "Share screenshots on social media without an 'Alpha Test' watermark", correct: false },
      {
        label:
          "Confirm the 'TEST ONLY' flag appeared and log banner dismissal latency in the beta feedback queue",
        correct: true,
      },
    ],
  },
  {
    id: "confidentiality",
    scenario:
      "You are granted early access to an unreleased severe storm ML model. Which statement matches CBT policy?",
    options: [
      {
        label:
          "Pre-release Alpha features and passcode-protected builds remain strictly confidential until public rollout",
        correct: true,
      },
      { label: "You may distribute the beta passcode to friends and family", correct: false },
      { label: "You can publish APKs or source bundles to external forums", correct: false },
    ],
  },
];

function ChannelBadge({ channel }: { channel: BetaChannel }) {
  const styles: Record<BetaChannel, { label: string; badge: string }> = {
    "pre-alpha": {
      label: "Pre-Alpha",
      badge: "bg-red-500/20 text-red-400 border-red-500/30",
    },
    alpha: {
      label: "Alpha",
      badge: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    },
    closed: {
      label: "Closed Beta",
      badge: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    },
    public: {
      label: "Public Beta",
      badge: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    },
  };

  const current = styles[channel];
  return (
    <span className={`text-[11px] font-mono uppercase px-2.5 py-0.5 rounded-full border ${current.badge}`}>
      {current.label}
    </span>
  );
}

function BetaPage() {
  const [session, setSession] = useState<any>(null);
  const [accountAgeDays, setAccountAgeDays] = useState<number | null>(null);

  // Selected Beta Program Track
  const [selectedBetaId, setSelectedBetaId] = useState<string>(ACTIVE_BETAS[0].id);
  const [channelFilter, setChannelFilter] = useState<"all" | BetaChannel>("all");

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [motivation, setMotivation] = useState("");
  const [deviceInfo, setDeviceInfo] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [cbtPassed, setCbtPassed] = useState(false);

  // Passcode unlock state
  const [passcode, setPasscode] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const current = data.session;
      setSession(current);

      if (current?.user?.created_at) {
        const createdDate = new Date(current.user.created_at);
        const diffMs = Date.now() - createdDate.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        setAccountAgeDays(diffDays);
      }
    });

    const activePasscode = localStorage.getItem("miweather_beta_passcode_active");
    if (activePasscode) {
      setIsUnlocked(true);
      setPasscode(activePasscode);
    }
  }, []);

  const isOldEnough = (accountAgeDays ?? 0) >= 30;
  const activeBeta = ACTIVE_BETAS.find((b) => b.id === selectedBetaId) || ACTIVE_BETAS[0];

  const handlePasscodeUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = passcode.trim().toUpperCase();
    if (!clean.startsWith("MIW-")) {
      toast.error("Invalid passcode format. Tester passcodes start with MIW-");
      return;
    }
    localStorage.setItem("miweather_beta_passcode_active", clean);
    setIsUnlocked(true);
    toast.success(`Passcode ${clean} activated! Early tester flags enabled.`);
  };

  const handleSelectAnswer = (questionId: string, optionIdx: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!session?.user) {
      toast.error("Please sign in before applying for testing programs.");
      return;
    }

    if (!isOldEnough) {
      toast.error(
        "Accounts must be at least 30 days active to apply for closed/alpha testing."
      );
      return;
    }

    if (!motivation.trim() || !deviceInfo.trim()) {
      toast.error("Please provide both your device details and testing motivation.");
      return;
    }

    const unanswered = CBT_QUESTIONS.some((q) => answers[q.id] === undefined);
    if (unanswered) {
      toast.error("Please answer all 4 CBT triage scenarios before submitting.");
      return;
    }

    const allCorrect = CBT_QUESTIONS.every(
      (q) => q.options[answers[q.id] ?? -1]?.correct === true
    );

    if (!allCorrect) {
      toast.error(
        "Some scenario answers were incorrect. Review your triage choices and try again."
      );
      return;
    }

    setCbtPassed(true);

    try {
      await supabase.from("beta_applications" as any).insert({
        user_id: session.user.id,
        email: session.user.email,
        program_tier: activeBeta.channel,
        beta_track_id: activeBeta.id,
        beta_title: activeBeta.title,
        beta_tags: activeBeta.tags,
        account_age_days: accountAgeDays,
        device_info: deviceInfo,
        motivation: motivation,
        cbt_score: 100,
        status: "pending",
      });
    } catch {
      // Graceful fallback for local development preview
    }

    setSubmitted(true);
    toast.success(
      `Application for ${activeBeta.title} submitted! Staff will review and email your passcode.`
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Header Navigation */}
      <header className="border-b border-border/40 backdrop-blur sticky top-0 z-50 bg-background/80">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-accent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to MIWeather
          </Link>
          <span className="text-[10px] uppercase tracking-[0.32em] text-muted-foreground font-mono">
            miweather · preview programs
          </span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        {/* Page Hero */}
        <div className="mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-mono mb-4">
            <FlaskConical className="w-3.5 h-3.5" /> Testing & Early Access Hub
          </div>
          <h1 className="font-display text-5xl md:text-6xl text-aurora">
            MIWeather Beta Program.
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl">
            Choose specific feature tracks to test cutting-edge radar models, experimental severe
            weather layers, and Hailey AI features before general release.
          </p>
        </div>

        {/* Passcode Unlock Banner */}
        <section className="glass aurora-border rounded-xl p-6 mb-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-accent/10 text-accent shrink-0">
                {isUnlocked ? <Unlock className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
              </div>
              <div>
                <h2 className="font-display text-xl flex items-center gap-2">
                  Have a Tester Passcode?
                  {isUnlocked && (
                    <span className="text-xs px-2 py-0.5 rounded bg-accent/20 text-accent border border-accent/30 font-mono">
                      ACTIVE
                    </span>
                  )}
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {isUnlocked
                    ? "Your passcode is active. Early preview feature flags are enabled."
                    : "If MIWeather Staff accepted your application, enter your unique email passcode below."}
                </p>
              </div>
            </div>

            {!isUnlocked ? (
              <form onSubmit={handlePasscodeUnlock} className="flex gap-2 w-full md:w-auto">
                <input
                  type="text"
                  placeholder="e.g. MIW-ALPHA-9481"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-secondary/80 border border-border text-sm font-mono uppercase focus:outline-none focus:ring-1 focus:ring-accent w-full md:w-48"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-accent text-accent-foreground text-sm font-medium hover:opacity-90 transition-opacity shrink-0"
                >
                  Unlock
                </button>
              </form>
            ) : (
              <button
                onClick={() => {
                  localStorage.removeItem("miweather_beta_passcode_active");
                  setIsUnlocked(false);
                  toast.info("Beta passcode cleared from this browser session.");
                }}
                className="text-xs text-muted-foreground hover:text-destructive underline self-start md:self-auto"
              >
                Clear Passcode
              </button>
            )}
          </div>
        </section>

        {/* Targeted Beta Program Selector */}
        <section className="mb-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl">Available Beta Programs</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Select a specific feature track to join instead of testing at random.
              </p>
            </div>

            {/* Overarching Channel Filter */}
            <div className="flex items-center gap-1.5 p-1 rounded-lg bg-secondary/60 border border-border/60 self-start">
              <Filter className="w-3.5 h-3.5 text-muted-foreground ml-2 mr-1" />
              {(["all", "pre-alpha", "alpha", "closed", "public"] as const).map((chan) => (
                <button
                  key={chan}
                  type="button"
                  onClick={() => setChannelFilter(chan)}
                  className={`px-3 py-1 rounded text-xs font-mono capitalize transition-all ${
                    channelFilter === chan
                      ? "bg-accent text-accent-foreground font-semibold shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {chan === "all" ? "All Channels" : chan}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {ACTIVE_BETAS.filter((b) => channelFilter === "all" || b.channel === channelFilter).map(
              (beta) => {
                const isSelected = selectedBetaId === beta.id;
                return (
                  <div
                    key={beta.id}
                    onClick={() => setSelectedBetaId(beta.id)}
                    className={`cursor-pointer rounded-xl p-5 border transition-all ${
                      isSelected
                        ? "glass border-accent ring-2 ring-accent/40 shadow-lg"
                        : "bg-secondary/30 border-border/60 hover:border-accent/40 hover:bg-secondary/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <ChannelBadge channel={beta.channel} />
                      <span
                        className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded ${
                          beta.status === "open"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20"
                        }`}
                      >
                        {beta.status}
                      </span>
                    </div>

                    <h3 className="font-display text-lg text-foreground mt-2">{beta.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                      {beta.description}
                    </p>

                    {/* Specific Tags */}
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {beta.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-muted/80 text-muted-foreground border border-border/40"
                        >
                          <Tag className="w-2.5 h-2.5 opacity-60" /> #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </section>

        {/* Selected Track Confirmation Card */}
        <section className="glass rounded-xl p-5 border border-accent/30 mb-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider">
              Currently Selected Track
            </div>
            <div className="font-display text-xl text-foreground flex items-center gap-2 mt-1">
              {activeBeta.title}
              <ChannelBadge channel={activeBeta.channel} />
            </div>
          </div>
          <div className="text-xs text-muted-foreground font-mono">
            {activeBeta.tags.map((t) => `#${t}`).join("  ")}
          </div>
        </section>

        {/* Eligibility Verification Card */}
        <section className="glass rounded-xl p-6 mb-12 border border-border/60">
          <h2 className="font-display text-xl flex items-center gap-2 mb-4">
            <ShieldCheck className="w-5 h-5 text-accent" /> Tester Eligibility Check
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-secondary/40 border border-border/40 flex items-start gap-3">
              <Clock className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-medium">Account Age (30 Days Minimum)</div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {session?.user ? (
                    isOldEnough ? (
                      <span className="text-emerald-400 font-mono">
                        Qualified · Active for {accountAgeDays} days
                      </span>
                    ) : (
                      <span className="text-amber-400 font-mono">
                        Needs 30 days · Currently {accountAgeDays ?? 0} days
                      </span>
                    )
                  ) : (
                    "Sign in to check your account age"
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-secondary/40 border border-border/40 flex items-start gap-3">
              <Award className="w-5 h-5 text-accent shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-medium">Certified Build Tester (CBT) Status</div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  Pass the 4 triage scenarios below to earn your MIWeather CBT certification.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Application & CBT Test Form */}
        <section className="glass rounded-xl p-8 border border-border/60">
          <div className="mb-8">
            <h2 className="font-display text-2xl flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-accent" /> Apply for {activeBeta.title}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Answer the 4 Michigan weather triage scenarios below to prove bug reproduction skills.
            </p>
          </div>

          {submitted ? (
            <div className="p-8 text-center glass rounded-xl border border-accent/40">
              <CheckCircle2 className="w-12 h-12 text-accent mx-auto mb-4" />
              <h3 className="font-display text-2xl text-foreground">
                Application & CBT Certified!
              </h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto mt-2">
                Your application for <strong>{activeBeta.title}</strong> has been forwarded to
                MIWeather Staff in <code>/management</code>. If approved, your unlock passcode will
                be emailed to <strong>{session?.user?.email}</strong>.
              </p>
              <div className="mt-6 flex justify-center gap-4">
                <Link
                  to="/"
                  className="px-4 py-2 rounded-lg bg-accent text-accent-foreground text-sm font-medium hover:opacity-90"
                >
                  Return to Dashboard
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitApplication} className="space-y-8">
              {/* CBT Test Questions */}
              <div className="space-y-6">
                <h3 className="text-sm font-mono uppercase tracking-wider text-muted-foreground">
                  Section 1 · CBT Scenario Exam
                </h3>

                {CBT_QUESTIONS.map((q, qIndex) => (
                  <div
                    key={q.id}
                    className="p-5 rounded-xl bg-secondary/30 border border-border/40 space-y-3"
                  >
                    <div className="text-sm font-medium text-foreground">
                      <span className="text-accent font-mono mr-2">#{qIndex + 1}</span>
                      {q.scenario}
                    </div>

                    <div className="space-y-2 pt-1">
                      {q.options.map((opt, optIndex) => {
                        const isSelected = answers[q.id] === optIndex;
                        return (
                          <label
                            key={optIndex}
                            onClick={() => handleSelectAnswer(q.id, optIndex)}
                            className={`flex items-start gap-3 p-3 rounded-lg border text-xs cursor-pointer transition-all ${
                              isSelected
                                ? "bg-accent/10 border-accent text-foreground"
                                : "bg-background/40 border-border/40 text-muted-foreground hover:text-foreground hover:border-border"
                            }`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              checked={isSelected}
                              onChange={() => handleSelectAnswer(q.id, optIndex)}
                              className="mt-0.5 text-accent focus:ring-accent"
                            />
                            <span>{opt.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Hardware & Motivation */}
              <div className="space-y-4 pt-4 border-t border-border/40">
                <h3 className="text-sm font-mono uppercase tracking-wider text-muted-foreground">
                  Section 2 · Testing Hardware & Goals
                </h3>

                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">
                    Primary Test Devices & Browsers
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Pixel 8 (Android 14 Chrome), M2 MacBook Air (Safari / Edge)"
                    value={deviceInfo}
                    onChange={(e) => setDeviceInfo(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg bg-secondary/80 border border-border text-sm focus:outline-none focus:ring-1 focus:ring-accent"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">
                    Why do you want to test {activeBeta.title}?
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Describe your testing background, local Michigan county weather conditions, or what edge cases you plan to report..."
                    value={motivation}
                    onChange={(e) => setMotivation(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg bg-secondary/80 border border-border text-sm focus:outline-none focus:ring-1 focus:ring-accent"
                  />
                </div>
              </div>

              {/* Submit CTA */}
              <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-xs text-muted-foreground">
                  {!session?.user ? (
                    <span className="text-amber-400">Please sign in to submit your application.</span>
                  ) : !isOldEnough ? (
                    <span className="text-amber-400">
                      Account age is under 30 days ({accountAgeDays ?? 0}/30 days).
                    </span>
                  ) : (
                    <span>Ready to submit application for {activeBeta.title}</span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!session?.user || !isOldEnough}
                  className="px-6 py-3 rounded-lg bg-accent text-accent-foreground font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <FlaskConical className="w-4 h-4" /> Submit Application & CBT Test
                </button>
              </div>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
