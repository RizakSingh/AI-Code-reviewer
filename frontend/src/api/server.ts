import { API_BASE_URL } from "./client"

// The API runs on a free host that sleeps when nobody uses it. Waking it takes
// up to about a minute, so the app starts that as soon as the page opens.
const ATTEMPT_TIMEOUT_MS = 70_000
const RETRY_DELAY_MS = 2_000
const GIVE_UP_AFTER_MS = 180_000
// The host sleeps after 15 idle minutes, so an older "it's up" is not trusted.
const TRUST_FOR_MS = 10 * 60_000

export type ServerStatus = "checking" | "up" | "down"

let status: ServerStatus = "checking"
let check: Promise<void> | null = null
let checkedAt = 0
const listeners = new Set<() => void>()

function setStatus(next: ServerStatus) {
  status = next
  listeners.forEach((listener) => listener())
}

export const getServerStatus = () => status

export function onServerStatusChange(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

async function pollHealth() {
  const startedAt = Date.now()
  for (;;) {
    try {
      const res = await fetch(`${API_BASE_URL}/health`, {
        signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS),
      })
      if (res.ok) return
    } catch {
      // Still waking up.
    }
    if (Date.now() - startedAt > GIVE_UP_AFTER_MS) {
      throw new Error("The server is not responding right now.")
    }
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))
  }
}

/** Resolves once the API is up. Callers share one check; a failed one can be retried. */
export function waitForServer(): Promise<void> {
  if (check && Date.now() - checkedAt < TRUST_FOR_MS) return check
  checkedAt = Date.now()
  setStatus("checking")
  check = pollHealth().then(
    () => {
      checkedAt = Date.now()
      setStatus("up")
    },
    (err) => {
      check = null
      setStatus("down")
      throw err
    },
  )
  return check
}
