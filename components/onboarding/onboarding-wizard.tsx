"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, ChevronRight, Sparkles, Users, Zap, Loader2, ArrowLeft } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

const TOTAL_STEPS = 3;

const ROLES = [
  { id: "developer", label: "Developer / Engineer" },
  { id: "manager", label: "Product / Project Manager" },
  { id: "founder", label: "Founder / Entrepreneur" },
  { id: "student", label: "Student / Researcher" },
  { id: "other", label: "Other" },
];

const FEATURES = [
  {
    icon: <Sparkles className="h-5 w-5 text-indigo-500" />,
    title: "AI-Powered Decomposition",
    description: "Break any complex problem into manageable sub-tasks automatically",
  },
  {
    icon: <Zap className="h-5 w-5 text-yellow-500" />,
    title: "Smart Solutions",
    description: "Get AI-generated solutions for each node in your problem tree",
  },
  {
    icon: <Users className="h-5 w-5 text-blue-500" />,
    title: "Team Collaboration",
    description: "Invite teammates, assign roles, and solve together in real-time",
  },
];

interface OnboardingWizardProps {
  firstStepVariant?: string;
}

interface TemplateInfo {
  id: string;
  title: string;
  description: string;
  category: string;
}

export function OnboardingWizard({ firstStepVariant }: OnboardingWizardProps) {
  const router = useRouter();
  const { update: updateSession } = useSession();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState("");
  const [problemTitle, setProblemTitle] = useState("");
  const [problemDesc, setProblemDesc] = useState("");
  const [creating, setCreating] = useState(false);

  // templates_first variant states
  const [templates, setTemplates] = useState<TemplateInfo[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [usingTemplateId, setUsingTemplateId] = useState<string | null>(null);

  const isTemplatesFirst = firstStepVariant === "templates_first";

  const steps = isTemplatesFirst
    ? [
        {
          id: 1,
          title: showCustomForm ? "Create custom problem" : "Choose a starter template",
          subtitle: showCustomForm
            ? "Describe your problem manually"
            : "Pick a starter or write custom",
        },
        {
          id: 2,
          title: "What's your role?",
          subtitle: "Help us personalize your experience",
        },
        {
          id: 3,
          title: "You're all set!",
          subtitle: "Here's what you can do with NexSolve AI",
        },
      ]
    : [
        {
          id: 1,
          title: "What's your role?",
          subtitle: "Help us personalize your experience",
        },
        {
          id: 2,
          title: "Your first problem",
          subtitle: "Let's create your first problem to decompose",
        },
        {
          id: 3,
          title: "You're all set!",
          subtitle: "Here's what you can do with NexSolve AI",
        },
      ];

  // Fetch starter templates if templates_first is enabled
  useEffect(() => {
    if (isTemplatesFirst) {
      setLoadingTemplates(true);
      fetch("/api/templates")
        .then((res) => {
          if (!res.ok) throw new Error("Failed to load");
          return res.json();
        })
        .then((data) => {
          // Take the first 3 templates to keep it clean
          setTemplates((data.templates || []).slice(0, 3));
        })
        .catch(() => {
          toast({ title: "Failed to load templates", variant: "destructive" });
        })
        .finally(() => {
          setLoadingTemplates(false);
        });
    }
  }, [isTemplatesFirst, toast]);

  const handleUseTemplate = async (templateId: string) => {
    setUsingTemplateId(templateId);
    try {
      const res = await fetch(`/api/templates/${templateId}/use`, {
        method: "POST",
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Failed");
      }
      toast({ title: "Template applied successfully!" });
      setStep(2);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to use template";
      toast({ title: message, variant: "destructive" });
    } finally {
      setUsingTemplateId(null);
    }
  };

  const handleNext = async () => {
    // In default flow: Step 1 (Role) -> Step 2 (Problem) -> Step 3 (Set)
    if (!isTemplatesFirst) {
      if (step === 2) {
        await createCustomProblem();
        return;
      }
      setStep((s) => Math.min(s + 1, TOTAL_STEPS));
      return;
    }

    // In templates_first flow: Step 1 (Template or Custom Form) -> Step 2 (Role) -> Step 3 (Set)
    if (step === 1) {
      if (showCustomForm) {
        await createCustomProblem();
      } else {
        toast({
          title: "Please choose a template or click 'Write custom'",
          variant: "destructive",
        });
      }
      return;
    }

    if (step === 2) {
      setStep(3);
    }
  };

  const createCustomProblem = async () => {
    if (!problemTitle.trim() || !problemDesc.trim()) {
      toast({ title: "Please fill in both fields", variant: "destructive" });
      return;
    }
    setCreating(true);
    try {
      const res = await fetch("/api/problems", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: problemTitle, description: problemDesc }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Failed");
      }
      setStep(step + 1);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to create problem";
      toast({ title: message, variant: "destructive" });
    } finally {
      setCreating(false);
    }
  };

  const handleFinish = async () => {
    // Save role selection if one was chosen
    if (role) {
      await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      }).catch(() => {});
    }
    await fetch("/api/user/onboarded", { method: "POST" }).catch(() => {});
    // Refresh JWT so the onboarded flag is updated before dashboard redirect
    await updateSession();
    router.push("/dashboard");
  };

  const currentStep = steps[step - 1];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      {/* Progress bar */}
      <div className="w-full max-w-md mb-8">
        <div className="flex justify-between text-xs text-muted-foreground mb-2">
          <span>
            Step {step} of {TOTAL_STEPS}
          </span>
          <span>{Math.round((step / TOTAL_STEPS) * 100)}% complete</span>
        </div>
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-300"
            style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
          />
        </div>
      </div>

      <Card className="w-full max-w-md">
        <CardContent className="pt-8 pb-6 px-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold">{currentStep.title}</h1>
            <p className="text-muted-foreground mt-1">{currentStep.subtitle}</p>
          </div>

          {/* Render Default Step 1 OR Templates-First Step 2: Role Selection */}
          {((!isTemplatesFirst && step === 1) || (isTemplatesFirst && step === 2)) && (
            <div className="space-y-3" role="radiogroup" aria-label="Select your role">
              {ROLES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  role="radio"
                  aria-checked={role === r.id}
                  className={`w-full text-left px-4 py-3 rounded-lg border text-sm font-medium transition-colors ${
                    role === r.id
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border bg-background hover:border-primary/50"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          )}

          {/* Render Templates-First Step 1: Template Picker / Custom Form Toggle */}
          {isTemplatesFirst && step === 1 && (
            <div className="space-y-4">
              {showCustomForm ? (
                <div className="space-y-4">
                  <button
                    onClick={() => setShowCustomForm(false)}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mb-2"
                  >
                    <ArrowLeft className="h-3 w-3" /> Back to templates
                  </button>
                  <div>
                    <Label htmlFor="onb-prob-title">Problem title</Label>
                    <Input
                      id="onb-prob-title"
                      className="mt-1"
                      placeholder="e.g. How to scale our backend for 10x growth"
                      value={problemTitle}
                      onChange={(e) => setProblemTitle(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="onb-prob-desc">Describe the problem</Label>
                    <textarea
                      id="onb-prob-desc"
                      className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm min-h-[100px] resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      placeholder="Provide context so the AI can break it down effectively..."
                      value={problemDesc}
                      onChange={(e) => setProblemDesc(e.target.value)}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {loadingTemplates ? (
                    <div className="flex justify-center py-6">
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    templates.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleUseTemplate(t.id)}
                        disabled={usingTemplateId !== null}
                        className="w-full text-left p-4 rounded-lg border bg-background hover:border-primary/50 transition-colors"
                      >
                        <div className="flex justify-between items-center">
                          <p className="font-semibold text-sm">{t.title}</p>
                          {usingTemplateId === t.id && (
                            <Loader2 className="h-4 w-4 animate-spin text-primary" />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                          {t.description}
                        </p>
                      </button>
                    ))
                  )}

                  <button
                    type="button"
                    onClick={() => setShowCustomForm(true)}
                    className="w-full text-center py-3 rounded-lg border border-dashed hover:border-primary hover:text-primary transition-colors text-sm font-medium"
                  >
                    ✏️ Write custom problem instead
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Render Default Step 2: Problem Manual Creation Form */}
          {!isTemplatesFirst && step === 2 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="prob-title">Problem title</Label>
                <Input
                  id="prob-title"
                  className="mt-1"
                  placeholder="e.g. How to scale our backend for 10x growth"
                  value={problemTitle}
                  onChange={(e) => setProblemTitle(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="prob-desc">Describe the problem</Label>
                <textarea
                  id="prob-desc"
                  className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm min-h-[100px] resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  placeholder="Provide context so the AI can break it down effectively..."
                  value={problemDesc}
                  onChange={(e) => setProblemDesc(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Step 3: Finished Checklist Info */}
          {step === 3 && (
            <div className="space-y-4">
              {FEATURES.map((f) => (
                <div key={f.title} className="flex gap-3">
                  <div className="mt-0.5 shrink-0">{f.icon}</div>
                  <div>
                    <p className="font-medium text-sm">{f.title}</p>
                    <p className="text-xs text-muted-foreground">{f.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 flex gap-3">
            {step > 1 && step < TOTAL_STEPS && (
              <Button variant="outline" onClick={() => setStep((s) => s - 1)}>
                Back
              </Button>
            )}
            {step < TOTAL_STEPS && (!isTemplatesFirst || step !== 1 || showCustomForm) && (
              <Button className="flex-1" onClick={handleNext} disabled={creating}>
                {creating ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating...
                  </span>
                ) : (
                  <>
                    {(!isTemplatesFirst && step === 1) || (isTemplatesFirst && step === 2)
                      ? "Continue"
                      : "Create & Continue"}
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </>
                )}
              </Button>
            )}
            {step === 1 && !isTemplatesFirst && !role && (
              <Button variant="ghost" onClick={() => setStep(2)}>
                Skip
              </Button>
            )}
            {step === TOTAL_STEPS && (
              <Button className="flex-1" onClick={handleFinish}>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Go to Dashboard
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
