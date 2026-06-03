/**
 * Parse @mentions from comment content
 * @param content - The comment content to parse
 * @returns Array of unique usernames mentioned
 */
export function parseMentions(content: string): string[] {
  // Require a non-word boundary (start-of-string or whitespace/punctuation)
  // before the @ so we don't pick up the domain in email addresses.
  const mentionRegex = /(?:^|[^\w@])@(\w+)/g;
  const mentions: string[] = [];
  let match;

  while ((match = mentionRegex.exec(content)) !== null) {
    mentions.push(match[1]);
  }

  return [...new Set(mentions)];
}
