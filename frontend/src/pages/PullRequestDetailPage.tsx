import { useQuery } from "@tanstack/react-query"
import { Link, useParams } from "react-router-dom"
import { api } from "../api/client"
import type { PullRequest } from "../api/types"
import { StatusBadge } from "../components/StatusBadge"
import { ReviewSections } from "../components/ReviewSections"
import { Spinner } from "../components/Spinner"

export function PullRequestDetailPage() {
  const { prId } = useParams<{ prId: string }>()

  const { data: pr, isLoading, isError } = useQuery({
    queryKey: ["pull-request", prId],
    queryFn: () => api.get<PullRequest>(`/api/reviews/pull-request/${prId}`),
    refetchInterval: (query) =>
      query.state.data?.status === "pending" || query.state.data?.status === "reviewing"
        ? 3000
        : false,
  })

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    )
  }

  if (isError || !pr) {
    return (
      <p className="rounded-lg border border-rose-200 bg-rose-50/70 px-4 py-3 text-sm text-rose-700 backdrop-blur">
        Couldn't load this pull request.
      </p>
    )
  }

  const review = pr.reviews[pr.reviews.length - 1]

  return (
    <div>
      <Link to="/" className="text-sm font-medium text-indigo-600 hover:text-fuchsia-600">
        ← Back to repos
      </Link>

      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            #{pr.pr_number} {pr.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Opened by {pr.author} · {new Date(pr.created_at).toLocaleString()}
          </p>
        </div>
        <StatusBadge status={pr.status} />
      </div>

      <div className="mt-6">
        {(pr.status === "pending" || pr.status === "reviewing") && (
          <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-5 py-4 text-sm text-amber-800 backdrop-blur">
            <Spinner className="h-5 w-5 text-amber-500" />
            {pr.status === "pending"
              ? "Queued for review — this updates automatically."
              : "The AI is reviewing this pull request — this updates automatically."}
          </div>
        )}

        {pr.status === "failed" && (
          <div className="rounded-xl border border-rose-200 bg-rose-50/70 px-5 py-4 text-sm text-rose-700 backdrop-blur">
            This review failed after retrying. Check the worker logs, or push a new commit to
            trigger another review.
          </div>
        )}

        {pr.status === "reviewed" && review && <ReviewSections review={review} />}
      </div>
    </div>
  )
}
