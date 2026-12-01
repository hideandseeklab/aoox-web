import type { ActionResult } from "./registry.actions"

/** The API answers 503 while the registry container restarts (a few seconds). */
export const REGISTRY_UNAVAILABLE = 503

/**
 * Runs `fn` and, while the answer is a 503 (registry restarting), tries again
 * up to `attempts` times in total, `delayMs` apart. Any other answer, ok or
 * not, is returned at once. Client-side helper for the registry list views.
 */
export async function retryWhileUnavailable<T>(
  fn: () => Promise<ActionResult<T>>,
  { attempts = 3, delayMs = 2000 }: { attempts?: number; delayMs?: number } = {}
): Promise<ActionResult<T>> {
  let result = await fn()
  for (let i = 1; i < attempts; i++) {
    if (result.ok || result.status !== REGISTRY_UNAVAILABLE) break
    await new Promise((resolve) => setTimeout(resolve, delayMs))
    result = await fn()
  }
  return result
}
