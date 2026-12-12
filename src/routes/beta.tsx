import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  FlaskConical,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Lock,
  Unlock,
  Award,
  Sparkles,
  Mail,
  Tag,
  AlertCircle,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/beta")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Beta Testing & CBT Certification · MIWeather" },
      {
        name: "description",
        content:
          "Apply for MIWeather preview programs and earn Certified Build Tester (CBT) status. Contact greenhenry441@gmail.com for inquiries.",
      },
      { property: "og:title", content: "Beta Testing & CBT Certification · MIWeather" },
      {
        property: "og:description",
        content:
          "Certified Build Tester (CBT) qualification and preview access hub for MIWeather.",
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
  requiresPasscode: boolean;
}

// Clean list — add real betas here when ready to test!
export const ACTIVE_BETAS: BetaTrack[] = [
  // Example for future deployment:
  // {
  //   id: "winter-2027-preview",
  //   title: "MIWeather v5.1 Winter Preview",
  //   description: "Testing upcoming radar models and notification updates.",
  //   channel: "closed",
  //   tags: ["Radar", "EAS"],
  //   status: "open",
  //   requiresPasscode: true,
  // },
];

interface TestQuestion {
  id: string;
  scenario: string;
  options: { label: string; correct: boolean }[];
}

const SHORT_CBT_QUESTIONS: TestQuestion[] = [
  {
    id: "bug_reporting",
    scenario:
      "When encountering a glitch, crash, or frozen alert tile during beta testing, what is the required action?",
    options: [
      {
        label:
          "Document your device model, browser, and reproduction steps, then email greenhenry441@gmail.com",
        correct: true,
      },
      { label: "Ignore it and wait for the official public rollout", correct: false },
      { label: "Share unapproved bug screenshots on social media", correct: false },
    ],
  },
  {
    id: "pre_release_policy",
    scenario:
      "What is MIWeather's policy regarding pre-release Alpha/Beta features and assigned passcodes?",
    options: [
      {
        label:
          "Features and passcodes are confidential and meant exclusively for the assigned tester",
        correct: true,
      },
      { label: "You may freely distribute private passcodes to anyone", correct: false },
    ],
  },
];

function BetaPage() {
  const [session, setSession] = useState<any>(null);
  const [accountAgeDays, setAccountAgeDays] = useState<number | null>(null);

  // Applicant info
  const [fullName, setFullName] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");
  const [targetChannel, setTargetChannel] = useState<BetaChannel>("public");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [deviceInfo, setDeviceInfo] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Specific Beta Track passcode unlock modal/state
  const [activePasscodePrompt, setActivePasscodePrompt] = useState<BetaTrack | null>(null);
  const [trackPasscode, setTrackPasscode] = useState("");
  const [unlockedTrackIds, setUnlockedTrackIds] = useState<string[]>([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const current = data.session;
      setSession(current);

      if (current?.user?.email) {
        setApplicantEmail(current.user.email);
      }

      if (current?.user?.created_at) {
        const createdDate = new Date(current.user.created_at);
        const diffMs = Date.now() - createdDate.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        setAccountAgeDays(diffDays);
      }
    });

    try {
      const saved = localStorage.getItem("miweather_unlocked_betas");
      if (saved) setUnlockedTrackIds(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  const isOldEnough = (accountAgeDays ?? 0) >= 30;

  const handleSelectAnswer = (questionId: string, optionIdx: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleUnlockTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePasscodePrompt) return;

    const clean = trackPasscode.trim().toUpperCase();
    if (!clean.startsWith("MIW-")) {
      toast.error("Invalid passcode. Tester passcodes start with MIW-");
      return;
    }

    const updated = [...new Set([...unlockedTrackIds, activePasscodePrompt.id])];
    setUnlockedTrackIds(updated);
    localStorage.setItem("miweather_unlocked_betas", JSON.stringify(updated));

    toast.success(`Access granted for ${activePasscodePrompt.title}!`);
    setActivePasscodePrompt(null);
    setTrackPasscode("");
  };

  const handleSubmitCBT = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!session?.user) {
      toast.error("Please sign in before applying for testing programs.");
      return;
    }

    if (!isOldEnough) {
      toast.error(
        "Accounts must be at least 30 days old to apply. Please contact greenhenry441@gmail.com for questions."
      );
      return;
    }

    if (!fullName.trim() || !applicantEmail.trim() || !deviceInfo.trim()) {
      toast.error("Please fill in your full name, email, and primary testing device.");
      return;
    }

    const unanswered = SHORT_CBT_QUESTIONS.some((q) => answers[q.id] === undefined);
    if (unanswered) {
      toast.error("Please answer both questions in the CBT test.");
      return;
    }

    const allCorrect = SHORT_CBT_QUESTIONS.every(
      (q) => q.options[answers[q.id] ?? -1]?.correct === true
    );

    if (!allCorrect) {
      toast.error(
        "One or more answers were incorrect. Please review the policies and try again."
      );
      return;
    }

    try {
      await supabase.from("beta_applications" as any).insert({
        user_id: session.user.id,
        applicant_name: fullName.trim(),
        email: applicantEmail.trim(),
        program_tier: targetChannel,
        account_age_days: accountAgeDays,
        device_info: deviceInfo.trim(),
        cbt_score: 100,
        status: "pending",
      });
    } catch {
      // Graceful fallback
    }

    setSubmitted(true);
    toast.success(
      "CBT Test & Application submitted! Henry Green will review and email your passcode."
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
          <a
            href="mailto:greenhenry441@gmail.com"
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-accent font-mono transition-colors"
          >
            <Mail className="w-3.5 h-3.5" /> greenhenry441@gmail.com
          </a>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        {/* Page Hero */}
        <div className="mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-mono mb-4">
            <FlaskConical className="w-3.5 h-3.5" /> MIWeather Early Access Hub
          </div>
          <h1 className="font-display text-4xl sm:text-5xl text-aurora">
            Certified Build Tester (CBT) Program
          </h1>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
            Take the short qualification test below to become a Certified Build Tester.
            Approved testers receive private email passcodes to unlock upcoming Public, Closed,
            and Alpha builds. Questions or issues? Email{" "}
            <a
              href="mailto:greenhenry441@gmail.com"
              className="text-accent underline underline-offset-4"
            >
              greenhenry441@gmail.com
            </a>
            .
          </p>
        </div>

        {/* Active Betas Section */}
        <section className="mb-12">
          <h2 className="font-display text-2xl mb-2">Scheduled Beta Tracks</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Specific testing channels. Passcodes are entered directly on the beta card to unlock access.
          </p>

          {ACTIVE_BETAS.length === 0 ? (
            <div className="glass rounded-xl p-8 border border-border/60 text-center">
              <FlaskConical className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-60" />
              <h3 className="font-display text-lg text-foreground">
                No Active Betas Scheduled Right Now
              </h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
                There are currently no active public or alpha builds open for testing. You can still
                take the quick CBT qualification test below so you're ready when new tracks launch!
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {ACTIVE_BETAS.map((beta) => {
                const isUnlocked = unlockedTrackIds.includes(beta.id);
                return (
                  <div
                    key={beta.id}
                    className="glass rounded-xl p-5 border border-border/60 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-accent/20 text-accent border border-accent/30">
                          {beta.channel}
                        </span>
                        {isUnlocked ? (
                          <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                            <Unlock className="w-3 h-3" /> Unlocked
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono text-muted-foreground flex items-center gap-1">
                            <Lock className="w-3 h-3" /> Passcode Required
                          </span>
                        )}
                      </div>

                      <h3 className="font-display text-lg text-foreground">{beta.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                        {beta.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {beta.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] font-mono px-2 py-0.5 rounded bg-secondary text-muted-foreground"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-border/40 flex justify-end">
                      {isUnlocked ? (
                        <span className="text-xs font-mono text-emerald-400">
                          ✓ Access Active on this Device
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActivePasscodePrompt(beta)}
                          className="px-3 py-1.5 rounded-lg bg-accent text-accent-foreground text-xs font-medium hover:opacity-90 transition-opacity flex items-center gap-1.5"
                        >
                          <Lock className="w-3 h-3" /> Enter Passcode for this Beta
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Passcode Entry Modal / Drawer */}
        {activePasscodePrompt && (
          <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="glass aurora-border rounded-xl p-6 max-w-md w-full border border-border">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 rounded-lg bg-accent/10 text-accent">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg">{activePasscodePrompt.title}</h3>
                  <p className="text-xs text-muted-foreground font-mono uppercase">
                    {activePasscodePrompt.channel} track
                  </p>
                </div>
              </div>

              <p className="text-xs text-muted-foreground mb-4">
                Enter the passcode emailed to you by Henry Green for this specific beta test.
              </p>

              <form onSubmit={handleUnlockTrack} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="e.g. MIW-ALPHA-9481"
                  value={trackPasscode}
                  onChange={(e) => setTrackPasscode(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-secondary/80 border border-border text-sm font-mono uppercase focus:outline-none focus:ring-1 focus:ring-accent"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActivePasscodePrompt(null);
                      setTrackPasscode("");
                    }}
                    className="px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:text-foreground"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-accent text-accent-foreground text-xs font-medium hover:opacity-90"
                  >
                    Unlock Track
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Short CBT Qualification Form */}
        <section className="glass rounded-xl p-6 sm:p-8 border border-border/60">
          <div className="mb-6">
            <h2 className="font-display text-2xl flex items-center gap-2">
              <Award className="w-5 h-5 text-accent" /> Certified Build Tester (CBT) Application
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Account must be 30 days old. Complete the 2-question triage policy test below.
            </p>
          </div>

          {submitted ? (
            <div className="p-8 text-center glass rounded-xl border border-accent/40">
              <CheckCircle2 className="w-12 h-12 text-accent mx-auto mb-3" />
              <h3 className="font-display text-2xl text-foreground">Application Received</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto mt-2">
                Thank you, <strong>{fullName}</strong>. Your test answers and application have been
                submitted. Henry Green will review your submission and email your passcode to{" "}
                <strong>{applicantEmail}</strong>.
              </p>
              <p className="text-xs text-muted-foreground mt-3 font-mono">
                Direct questions to: greenhenry441@gmail.com
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmitCBT} className="space-y-6">
              {/* Applicant Name & Email */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">
                    Your Full Name <span className="text-accent">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Jane Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-secondary/80 border border-border text-sm focus:outline-none focus:ring-1 focus:ring-accent"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">
                    Contact Email Address <span className="text-accent">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="your.email@example.com"
                    value={applicantEmail}
                    onChange={(e) => setApplicantEmail(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-secondary/80 border border-border text-sm focus:outline-none focus:ring-1 focus:ring-accent"
                  />
                </div>
              </div>

              {/* Target Channel & Testing Devices */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">
                    Preferred Testing Tier
                  </label>
                  <select
                    value={targetChannel}
                    onChange={(e) => setTargetChannel(e.target.value as BetaChannel)}
                    className="w-full px-3 py-2 rounded-lg bg-secondary/80 border border-border text-sm focus:outline-none focus:ring-1 focus:ring-accent"
                  >
                    <option value="public">Public Beta (Lowest Risk / Near Release)</option>
                    <option value="closed">Closed Beta (Feature Candidates)</option>
                    <option value="alpha">Alpha (Experimental Features)</option>
                    <option value="pre-alpha">Pre-Alpha (Early Architecture)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">
                    Testing Device(s) & Operating System <span className="text-accent">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. iPhone 15 Pro (Safari) or Windows 11 (Chrome)"
                    value={deviceInfo}
                    onChange={(e) => setDeviceInfo(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-secondary/80 border border-border text-sm focus:outline-none focus:ring-1 focus:ring-accent"
                  />
                </div>
              </div>

              {/* Short CBT Test Questions */}
              <div className="pt-4 border-t border-border/40 space-y-4">
                <div className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                  Short CBT Qualification Test (2 Questions)
                </div>

                {SHORT_CBT_QUESTIONS.map((q, idx) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-xl bg-secondary/30 border border-border/40 space-y-2.5"
                  >
                    <div className="text-xs sm:text-sm font-medium text-foreground">
                      <span className="text-accent font-mono mr-1.5">Q{idx + 1}:</span>
                      {q.scenario}
                    </div>

                    <div className="space-y-1.5">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = answers[q.id] === optIdx;
                        return (
                          <label
                            key={optIdx}
                            onClick={() => handleSelectAnswer(q.id, optIdx)}
                            className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer transition-all ${
                              isSelected
                                ? "bg-accent/10 border-accent text-foreground"
                                : "bg-background/40 border-border/40 text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              checked={isSelected}
                              onChange={() => handleSelectAnswer(q.id, optIdx)}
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

              {/* Submit Button & Eligibility note */}
              <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-xs text-muted-foreground">
                  {!session?.user ? (
                    <span className="text-amber-400">Please sign in to submit your test.</span>
                  ) : !isOldEnough ? (
                    <span className="text-amber-400">
                      Account age requirement: 30 days ({accountAgeDays ?? 0}/30 days).
                    </span>
                  ) : (
                    <span className="text-emerald-400">✓ Account age qualified ({accountAgeDays} days)</span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!session?.user || !isOldEnough}
                  className="px-5 py-2.5 rounded-lg bg-accent text-accent-foreground font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <FlaskConical className="w-4 h-4" /> Submit CBT Test & Application
                </button>
              </div>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
