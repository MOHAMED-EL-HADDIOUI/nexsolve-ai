import { createHash } from "crypto";
import { EXPERIMENTS, type ExperimentId, type Experiment } from "@/lib/experiments";
import { captureEvent } from "@/lib/posthog";

type ExperimentRegistry = typeof EXPERIMENTS;
type VariantIdOf<E extends ExperimentId> = ExperimentRegistry[E]["variants"][number]["id"];

// In-process LRU dedupe so we only fire `experiment_viewed` once per
// (userId, experimentId) per server instance. Bounded so we don't leak
// memory in long-lived processes.
const EXPOSED_LRU_MAX = 10_000;
class ExposedLru {
  private map = new Map<string, true>();
  has(key: string): boolean {
    if (!this.map.has(key)) return false;
    // Touch: move to end (most-recently-used).
    this.map.delete(key);
    this.map.set(key, true);
    return true;
  }
  add(key: string): void {
    if (this.map.has(key)) this.map.delete(key);
    this.map.set(key, true);
    if (this.map.size > EXPOSED_LRU_MAX) {
      // Drop the oldest entry.
      const oldest = this.map.keys().next().value;
      if (oldest !== undefined) this.map.delete(oldest);
    }
  }
  clear(): void {
    this.map.clear();
  }
}
const exposedKeys = new ExposedLru();

// Deterministic bucket assignment. Same (userId, experimentId) → same variant
// forever, so we never flip a user mid-experiment. SHA256 instead of a fast
// hash because we want even distribution across small bucket counts.
export function getVariant<E extends ExperimentId>(
  experimentId: E,
  userId: string | null | undefined
): VariantIdOf<E> {
  const experiment = EXPERIMENTS[experimentId] as Experiment;
  const fallback = experiment.variants[0].id as VariantIdOf<E>;

  if (!userId) return fallback;
  if (!experiment.enabled) return fallback;

  const digest = createHash("sha256").update(`${userId}:${experimentId}`).digest();
  // First 4 bytes → uint32 → [0, 1)
  const bucket = digest.readUInt32BE(0) / 0xffffffff;

  let cumulative = 0;
  for (const variant of experiment.variants) {
    cumulative += variant.weight;
    if (bucket < cumulative) return variant.id as VariantIdOf<E>;
  }
  return experiment.variants[experiment.variants.length - 1].id as VariantIdOf<E>;
}

export function getAllVariants(userId: string | null | undefined): Record<ExperimentId, string> {
  const out = {} as Record<ExperimentId, string>;
  for (const key of Object.keys(EXPERIMENTS) as ExperimentId[]) {
    out[key] = getVariant(key, userId);
  }
  return out;
}

// Same as getVariant but also fires the `experiment_viewed` event to PostHog
// the first time we see this (userId, experimentId) pair. Anonymous users
// (no userId) are not tracked — the variant is still returned (the control).
//
// Safe to call from hot render paths: captureEvent never throws and is no-op
// when POSTHOG_API_KEY isn't set.
export async function getVariantAndTrack<E extends ExperimentId>(
  experimentId: E,
  userId: string | null | undefined
): Promise<VariantIdOf<E>> {
  const variant = getVariant(experimentId, userId);
  if (!userId) return variant;

  const key = `${userId}:${experimentId}`;
  if (exposedKeys.has(key)) return variant;
  exposedKeys.add(key);

  await captureEvent(userId, "experiment_viewed", {
    experimentId,
    variant,
  });

  return variant;
}

// Test-only helper. Avoid in production code paths.
export function _resetExposedForTests(): void {
  exposedKeys.clear();
}

// Exposed for tests that want to assert LRU eviction.
export const _EXPOSED_LRU_MAX = EXPOSED_LRU_MAX;
