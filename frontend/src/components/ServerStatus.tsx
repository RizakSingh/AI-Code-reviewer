import { useEffect, useState, useSyncExternalStore } from "react"
import { getServerStatus, onServerStatusChange, waitForServer } from "../api/server"
import { Spinner } from "./Spinner"

const SHOW_AFTER_SECONDS = 2

const BOX =
  "fixed bottom-6 left-1/2 z-20 flex w-max max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-3 rounded-xl border border-white/60 bg-white/80 px-5 py-3 text-sm text-slate-700 shadow-xl shadow-indigo-200/40 backdrop-blur-xl"

function StartingMessage() {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(timer)
  }, [])

  if (seconds < SHOW_AFTER_SECONDS) return null
  return (
    <div className={BOX} role="status">
      <Spinner className="h-5 w-5 shrink-0" />
      <span>
        Starting the server… {seconds}s
        <span className="block text-xs text-slate-500">
          It runs on free hosting and sleeps when idle. This can take up to a minute.
        </span>
      </span>
    </div>
  )
}

/** Wakes the API on page load and explains the wait if it was asleep. */
export function ServerStatus() {
  const status = useSyncExternalStore(onServerStatusChange, getServerStatus)

  useEffect(() => {
    waitForServer().catch(() => {}) // shown through the status
  }, [])

  if (status === "up") return null
  if (status === "checking") return <StartingMessage />
  return (
    <div className={BOX} role="status">
      The server is not responding right now. Please try again in a few minutes.
    </div>
  )
}
