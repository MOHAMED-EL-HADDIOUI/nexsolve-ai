// Experiment registry for A/B testing
// Each variant's `weight` is a fraction of 1.0; weights across an experiment's 
// variants should sum to 1. The first variant is the fallback/control returned 
// for anonymous users or disabled experiments.

export interface Variant<TId extends string = string> {
  readonly id: TId;
  readonly weight: number;
  readonly label?: string;
}

export interface Experiment<TVariantId extends string = string> {
  readonly id: string;
  readonly description: string;
  readonly enabled: boolean;
  readonly variants: readonly Variant<TVariantId>[];
}

export const EXPERIMENTS = {
  pricing_cta_copy: {
    id: "pricing_cta_copy",
    description: "Pricing page primary CTA wording",
    enabled: true,
    variants: [
      { id: "control", weight: 0.5, label: "Start Free Trial" },
      { id: "concrete", weight: 0.5, label: "Get Started Free" },
    ],
  },
  onboarding_first_step: {
    id: "onboarding_first_step",
    description: "Whether onboarding starts with role selection or template gallery",
    enabled: true,
    variants: [
      { id: "role_first", weight: 0.5 },
      { id: "templates_first", weight: 0.5 },
    ],
  },
} as const satisfies Record<string, Experiment>;

export type ExperimentId = keyof typeof EXPERIMENTS;
