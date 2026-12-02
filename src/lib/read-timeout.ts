/** Same bounds as the API (`proxy/read-timeout.ts`). */
export const READ_TIMEOUT_MIN_SECONDS = 1
export const READ_TIMEOUT_MAX_SECONDS = 86400

/** Traefik's own default for an entrypoint read timeout. */
export const TRAEFIK_DEFAULT_READ_TIMEOUT = 60

const UNIT_SECONDS: Record<string, number> = { h: 3600, m: 60, s: 1 }

/**
 * Whole seconds (`300`) or a duration of whole `h`/`m`/`s` parts (`300s`, `5m`,
 * `1h30m`) to seconds; null when it is neither or outside 1-86400. Mirrors the
 * API parser so the form can reject early; the API still validates.
 */
export function parseReadTimeout(raw: string): number | null {
  const value = raw.trim().toLowerCase()
  let seconds: number
  if (/^\d+$/.test(value)) {
    seconds = Number(value)
  } else if (/^(\d+h)?(\d+m)?(\d+s)?$/.test(value) && value !== "") {
    seconds = 0
    for (const [, n, unit] of value.matchAll(/(\d+)([hms])/g)) {
      seconds += Number(n) * UNIT_SECONDS[unit]
    }
  } else {
    return null
  }
  return Number.isSafeInteger(seconds) &&
    seconds >= READ_TIMEOUT_MIN_SECONDS &&
    seconds <= READ_TIMEOUT_MAX_SECONDS
    ? seconds
    : null
}

/** Polls the current page until it answers again (the proxy in front of the panel restarts). */
export async function waitUntilPanelAnswers(): Promise<void> {
  for (let i = 0; i < 20; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    try {
      const res = await fetch(window.location.href, {
        method: "HEAD",
        cache: "no-store",
      })
      if (res.ok) return
    } catch {
      // still restarting
    }
  }
}
