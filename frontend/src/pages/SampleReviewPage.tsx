import { Link } from "react-router-dom"
import { ReviewSections } from "../components/ReviewSections"
import { StatusBadge } from "../components/StatusBadge"
import { samplePullRequest as pr, sampleReview } from "../data/sampleReview"

export function SampleReviewPage() {
  return (
    <div>
      <Link to="/" className="text-sm font-medium text-indigo-600 hover:text-fuchsia-600">
        ← Back
      </Link>

      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            #{pr.number} {pr.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {pr.repo} ·{" "}
            <a
              href={pr.url}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-indigo-600 underline underline-offset-2 hover:text-fuchsia-600"
            >
              See the pull request on GitHub
            </a>
          </p>
        </div>
        <StatusBadge status="reviewed" />
      </div>

      <p className="mt-6 rounded-xl border border-sky-200 bg-sky-50/70 px-5 py-4 text-sm text-sky-900 backdrop-blur">
        This is a real review the app posted on GitHub, shown exactly as the AI wrote it. Connect a
        repo to get one on your own pull requests.
      </p>

      <div className="mt-6">
        <ReviewSections review={sampleReview} />
      </div>
    </div>
  )
}
