import type { Review } from "../api/types"

// A real review this app posted, copied as it is from the pull request below.
// It ships with the page, so it opens at once: no sign-in, no waiting for the
// API to wake up.
export const samplePullRequest = {
  url: "https://github.com/RizakSingh/CODEY/pull/3",
  repo: "RizakSingh/CODEY",
  number: 3,
  title: "Fix chunk line numbers for files ending in a newline or using CRLF",
}

export const sampleReview: Review = {
  id: 0,
  created_at: "2027-01-01T17:15:42Z",
  ai_summary:
    "The changes improve line ending handling and ignore a single trailing newline, but they don't fully normalize content for returned chunks and only remove one trailing empty line.",
  issues_found: [
    {
      line: 18,
      severity: "warning",
      message:
        "Only a single trailing empty line is removed; files ending with multiple newlines will still count extra empty lines.",
    },
    {
      line: 24,
      severity: "warning",
      message:
        "The function normalises line endings for splitting but returns the original content, so Windows line endings are not stripped from the chunk's `content` field, causing the related test to fail.",
    },
  ],
  suggestions: [
    "Iterate to pop all trailing empty strings: while (lines.length && lines[lines.length - 1] === '') lines.pop();",
    "After normalising line endings, rebuild the chunk content from the normalized lines (e.g., using lines.slice(startIdx, endIdx + 1).join('\\n')) so the returned `content` uses '\\n' exclusively.",
    "Add a comment clarifying that the function both normalises line endings for counting and for the returned chunk content.",
  ],
}
