import type { Review, Severity } from "../api/types"
import { SeverityBadge } from "./SeverityBadge"

const SEVERITY_ORDER: Severity[] = ["critical", "warning", "info"]

export function ReviewSections({ review }: { review: Review }) {
  const sortedIssues = [...review.issues_found].sort(
    (a, b) => SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity),
  )

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-white/50 bg-white/50 p-5 shadow-sm backdrop-blur-xl">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-indigo-500">
          Summary
        </h2>
        <p className="mt-2 text-slate-800">
          {review.ai_summary || "No summary was returned."}
        </p>
      </section>

      <section className="rounded-xl border border-white/50 bg-white/50 p-5 shadow-sm backdrop-blur-xl">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-fuchsia-500">
          Issues found ({sortedIssues.length})
        </h2>
        {sortedIssues.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">No issues found. Nice work!</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {sortedIssues.map((issue, i) => (
              <li key={i} className="flex items-start gap-3 text-sm">
                <SeverityBadge severity={issue.severity} />
                <span className="text-slate-700">
                  {issue.line != null && (
                    <span className="mr-1.5 font-mono text-xs text-slate-400">
                      L{issue.line}
                    </span>
                  )}
                  {issue.message}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-white/50 bg-white/50 p-5 shadow-sm backdrop-blur-xl">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-cyan-500">
          Suggestions
        </h2>
        {review.suggestions.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">No suggestions.</p>
        ) : (
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
            {review.suggestions.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
