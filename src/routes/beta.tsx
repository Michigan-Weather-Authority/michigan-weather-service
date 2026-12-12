import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  FlaskConical,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  Key,
  Sparkles,
  ArrowLeft,
  HelpCircle,
  Send,
  Lock,
  Unlock,
  Award,
  ChevronRight,
  ExternalLink,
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
          "Apply for MIWeather Alpha, Closed, and Public Beta testing. Become a Certified Build Tester (CBT) to preview upcoming releases.",
      },
      { property: "og:title", content: "Beta Program & CBT Testing · MIWeather" },
      {
        property: "og:description",
        content:
          "Join the MIWeather preview testing programs and earn Certified Build Tester status.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: BetaPage,
});

type ProgramTier = "public" | "closed" | "alpha";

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

function BetaPage() {
  const [session, setSession] = useState<any>(null);
  const [accountAgeDays, setAccountAgeDays] = useState<number | null>(null);
  const [selectedProgram, setSelectedProgram] = useState<ProgramTier>("public");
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
        const createdTime = new Date(current.user.created_at).getTime();
        const now = Date.now();
        const diffDays = Math.floor((now - createdTime) / (1000 * 60 * 60 * 24));
        setAccountAgeDays(diffDays);
      }
    });

    // Check if tester has saved unlock
    const savedUnlock = localStorage.getItem("miweather_beta_passcode_active");
    if (savedUnlock) {
      setIsUnlocked(true);
    }
  }, []);

  const isOldEnough = (accountAgeDays ?? 0) >= 30;

  const handleAnswerSelect = (questionId: string, optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handlePasscodeUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = passcode.trim().toUpperCase();
    if (!normalized) return;

    // Accepts common staff beta codes or standard formats
    if (
      normalized.startsWith("MIW-") ||
      normalized === "MIWEATHER-ALPHA" ||
      normalized === "BETA-2026"
    ) {
      setIsUnlocked(true);
      localStorage.setItem("miweather_beta_passcode_active", normalized);
      toast.success("Beta Passcode verified! Preview builds unlocked.");
    } else {
      toast.error("Invalid passcode. Enter the code emailed by MIWeather Staff.");
    }
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!session) {
      toast.error("Please sign in before submitting your beta application.");
      return;
    }

    if (!isOldEnough) {
      toast.error("Your account must be at least 30 days old to join early testing.");
      return;
    }

    // Verify CBT test answers
    const allAnswered = CBT_QUESTIONS.every((q) => answers[q.id] !== undefined);
    if (!allAnswered) {
      toast.error("Please answer all 4 CBT scenario test questions.");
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
      // Record application in Supabase table (or gracefully log if schema pending)
      await supabase.from("beta_applications" as any).insert({
        user_id: session.user.id,
        email: session.user.email,
        program_tier: selectedProgram,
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
      "Application & CBT Test submitted! MIWeather Staff will review and email your passcode."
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
            Test cutting-edge radar models, experimental severe weather layers, and
            upcoming Hailey AI features before they roll out to all of Michigan.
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

        {/* 3 Testing Program Tiers */}
        <section className="mb-12">
          <h2 className="font-display text-2xl mb-2">Select a Preview Program</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Pick the release channel matching your device testing preference.
          </p>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Public Beta */}
            <div
              onClick={() => setSelectedProgram("public")}
              className={`cursor-pointer glass rounded-xl p-6 border transition-all ${
                selectedProgram === "public"
                  ? "border-accent ring-1 ring-accent"
                  : "border-border/60 hover:border-accent/40"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-accent/20 text-accent">
                  T1 Priority
                </span>
                <FlaskConical className="w-5 h-5 text-accent" />
              </div>
              <h3 className="font-display text-xl">Public Beta</h3>
              <p className="text-xs text-muted-foreground mt-2">
                Fastest acceptance. Test stable release candidates 1–2 weeks before general release.
              </p>
              <ul className="text-xs space-y-1.5 mt-4 text-foreground/80">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent" /> Low risk of regressions
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent" /> Early feature previews
                </li>
              </ul>
            </div>

            {/* Closed Beta */}
            <div
              onClick={() => setSelectedProgram("closed")}
              className={`cursor-pointer glass rounded-xl p-6 border transition-all ${
                selectedProgram === "closed"
                  ? "border-accent ring-1 ring-accent"
                  : "border-border/60 hover:border-accent/40"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-violet-glow/20 text-violet-glow">
                  T2 Priority
                </span>
                <Sparkles className="w-5 h-5 text-violet-glow" />
              </div>
              <h3 className="font-display text-xl">Closed Beta</h3>
              <p className="text-xs text-muted-foreground mt-2">
                Focused feature cohorts. Test experimental Great Lakes and outage tracking layers.
              </p>
              <ul className="text-xs space-y-1.5 mt-4 text-foreground/80">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-violet-glow" /> Direct dev feedback
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-violet-glow" /> High priority review
                </li>
              </ul>
            </div>

            {/* Alpha Builds */}
            <div
              onClick={() => setSelectedProgram("alpha")}
              className={`cursor-pointer glass rounded-xl p-6 border transition-all ${
                selectedProgram === "alpha"
                  ? "border-accent ring-1 ring-accent"
                  : "border-border/60 hover:border-accent/40"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-severe/20 text-severe">
                  T3 Priority
                </span>
                <Award className="w-5 h-5 text-severe" />
              </div>
              <h3 className="font-display text-xl">Alpha Testing</h3>
              <p className="text-xs text-muted-foreground mt-2">
                Earliest internal builds. Highest priority review; requires high bug-reporting rigor.
              </p>
              <ul className="text-xs space-y-1.5 mt-4 text-foreground/80">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-severe" /> First access to new tech
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-severe" /> Strict confidentiality
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Eligibility Verification Card */}
        <section className="glass aurora-border rounded-xl p-6 mb-12">
          <h2 className="font-display text-2xl mb-4 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-accent" /> Account Eligibility
          </h2>

          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-lg bg-secondary/40 border border-border">
              <span className="text-xs text-muted-foreground font-mono uppercase block mb-1">
                Account Age Requirement
              </span>
              <div className="flex items-center gap-2 font-medium">
                <Clock className="w-4 h-4 text-accent" />
                {session ? (
                  isOldEnough ? (
                    <span className="text-accent">
                      Eligible ({accountAgeDays} days active / 30 required)
                    </span>
                  ) : (
                    <span className="text-warning">
                      Ineligible ({accountAgeDays} of 30 days active)
                    </span>
                  )
                ) : (
                  <span className="text-muted-foreground">Sign in to verify</span>
                )}
              </div>
            </div>

            <div className="p-4 rounded-lg bg-secondary/40 border border-border">
              <span className="text-xs text-muted-foreground font-mono uppercase block mb-1">
                Account Status
              </span>
              <div className="flex items-center gap-2 font-medium">
                {session ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-accent" />
                    <span>Active Member ({session.user.email})</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4 text-muted-foreground" />
                    <Link to="/auth" className="text-accent hover:underline">
                      Sign in to your account
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* CBT Certification Test & Application Form */}
        <section className="glass aurora-border rounded-xl p-8 mb-12">
          <div className="mb-8">
            <h2 className="font-display text-3xl flex items-center gap-3">
              <Award className="w-7 h-7 text-accent" /> MIWeather Certified Build Tester (CBT)
            </h2>
            <p className="text-muted-foreground mt-2 text-sm max-w-2xl">
              Complete the 4-question triage test to earn your CBT status. Certified testers
              receive prioritized staff review and automated test build assignments.
            </p>
          </div>

          {submitted ? (
            <div className="text-center py-12 space-y-4">
              <div className="w-16 h-16 bg-accent/20 text-accent rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-display text-2xl">Application Under Staff Review</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                You scored 100% on the CBT test! MIWeather management will verify your profile and
                dispatch your custom beta passcode via email.
              </p>
              <Button asChild variant="outline" className="mt-4">
                <Link to="/">Return to Dashboard</Link>
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmitApplication} className="space-y-8">
              {/* Scenario Questions */}
              <div className="space-y-6">
                <h3 className="text-xs uppercase font-mono tracking-wider text-accent">
                  Part 1 · Scenario Triage Questions
                </h3>

                {CBT_QUESTIONS.map((q, idx) => (
                  <div key={q.id} className="p-5 rounded-lg bg-secondary/30 border border-border">
                    <p className="text-sm font-medium mb-3">
                      <span className="font-mono text-accent mr-2">{idx + 1}.</span>
                      {q.scenario}
                    </p>
                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => (
                        <label
                          key={optIdx}
                          className={`flex items-start gap-3 p-3 rounded-md cursor-pointer border text-xs transition-colors ${
                            answers[q.id] === optIdx
                              ? "bg-accent/10 border-accent text-foreground"
                              : "border-border/60 hover:bg-secondary/60 text-muted-foreground"
                          }`}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            checked={answers[q.id] === optIdx}
                            onChange={() => handleAnswerSelect(q.id, optIdx)}
                            className="mt-0.5"
                          />
                          <span>{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Hardware & Motivation */}
              <div className="space-y-4">
                <h3 className="text-xs uppercase font-mono tracking-wider text-accent">
                  Part 2 · Hardware & Background
                </h3>

                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Primary Testing Devices & OS (e.g. iPhone 15 Pro iOS 18, Windows 11 Chrome, Pixel 8)
                  </label>
                  <input
                    type="text"
                    required
                    value={deviceInfo}
                    onChange={(e) => setDeviceInfo(e.target.value)}
                    placeholder="List your daily driver phone and desktop browser..."
                    className="w-full px-3 py-2 rounded-lg bg-secondary/50 border border-border text-sm focus:outline-none focus:ring-1 focus:ring-accent"
                  />
                </div>

                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Why do you want to join the MIWeather preview team?
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={motivation}
                    onChange={(e) => setMotivation(e.target.value)}
                    placeholder="Share your interest in Michigan weather monitoring, past bug-testing experience, or home county..."
                    className="w-full px-3 py-2 rounded-lg bg-secondary/50 border border-border text-sm focus:outline-none focus:ring-1 focus:ring-accent"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={!session || !isOldEnough}
                className="w-full py-3 rounded-lg bg-accent text-accent-foreground font-medium text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" /> Submit Application & Certification Test
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}

function Button({
  asChild,
  children,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean; variant?: string }) {
  return (
    <button
      className={`px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-secondary transition-colors ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
