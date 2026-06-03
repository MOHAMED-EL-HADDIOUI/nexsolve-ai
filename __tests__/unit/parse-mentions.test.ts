import { describe, it, expect } from "vitest";
import { parseMentions } from "../../lib/parse-mentions";

describe("parseMentions", () => {
  it("should extract single mention from content", () => {
    const content = "Hey @john, can you review this?";
    const mentions = parseMentions(content);
    expect(mentions).toEqual(["john"]);
  });

  it("should extract multiple mentions from content", () => {
    const content = "Hey @john and @jane, can you both review this?";
    const mentions = parseMentions(content);
    expect(mentions).toEqual(["john", "jane"]);
  });

  it("should remove duplicate mentions", () => {
    const content = "Hey @john, @john can you review this?";
    const mentions = parseMentions(content);
    expect(mentions).toEqual(["john"]);
  });

  it("should handle content with no mentions", () => {
    const content = "This is a comment without mentions";
    const mentions = parseMentions(content);
    expect(mentions).toEqual([]);
  });

  it("should handle mentions at the start of content", () => {
    const content = "@john please review this";
    const mentions = parseMentions(content);
    expect(mentions).toEqual(["john"]);
  });

  it("should handle mentions at the end of content", () => {
    const content = "Please review this @john";
    const mentions = parseMentions(content);
    expect(mentions).toEqual(["john"]);
  });

  it("should handle mentions with underscores", () => {
    const content = "Hey @john_doe, can you review?";
    const mentions = parseMentions(content);
    expect(mentions).toEqual(["john_doe"]);
  });

  it("should handle mentions with numbers", () => {
    const content = "Hey @user123, can you review?";
    const mentions = parseMentions(content);
    expect(mentions).toEqual(["user123"]);
  });

  it("should not extract email addresses as mentions", () => {
    const content = "Contact me at john@example.com";
    const mentions = parseMentions(content);
    expect(mentions).toEqual([]);
  });
});
