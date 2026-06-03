import { describe, it, expect, beforeEach, vi } from "vitest";

const { capture } = vi.hoisted(() => ({ capture: vi.fn(async () => {}) }));

vi.mock("@/lib/posthog", () => ({
  captureEvent: capture,
}));

import { getVariantAndTrack, _resetExposedForTests } from "../../lib/ab-test";

beforeEach(() => {
  capture.mockClear();
  _resetExposedForTests();
});

describe("getVariantAndTrack", () => {
  it("fires experiment_viewed once per (userId, experimentId)", async () => {
    await getVariantAndTrack("pricing_cta_copy", "user_1");
    await getVariantAndTrack("pricing_cta_copy", "user_1");
    await getVariantAndTrack("pricing_cta_copy", "user_1");
    expect(capture).toHaveBeenCalledTimes(1);
    expect(capture).toHaveBeenCalledWith(
      "user_1",
      "experiment_viewed",
      expect.objectContaining({ experimentId: "pricing_cta_copy" })
    );
  });

  it("does not track anonymous users", async () => {
    await getVariantAndTrack("pricing_cta_copy", null);
    await getVariantAndTrack("pricing_cta_copy", undefined);
    expect(capture).not.toHaveBeenCalled();
  });

  it("tracks the actual variant the user got", async () => {
    const variant = await getVariantAndTrack("pricing_cta_copy", "user_42");
    expect(capture).toHaveBeenCalledWith(
      "user_42",
      "experiment_viewed",
      expect.objectContaining({ variant })
    );
  });

  it("tracks different users independently", async () => {
    await getVariantAndTrack("pricing_cta_copy", "user_a");
    await getVariantAndTrack("pricing_cta_copy", "user_b");
    expect(capture).toHaveBeenCalledTimes(2);
  });
});
