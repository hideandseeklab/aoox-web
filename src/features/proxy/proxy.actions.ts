"use server"

import { revalidatePath } from "next/cache"
import { getTranslations } from "next-intl/server"
import { requireToken } from "@/features/auth/auth.session"
import { api, ApiError } from "@/lib/api"
import type { ProxyStatus } from "./proxy.entity"

export type ActionResult<T = undefined> =
  { ok: true; data: T } | { ok: false; error: string }

async function fail(err: unknown): Promise<{ ok: false; error: string }> {
  const t = await getTranslations("infra.errors")
  return {
    ok: false,
    error: err instanceof ApiError ? err.message : t("serverUnreachable"),
  }
}

export async function provisionProxyAction(): Promise<
  ActionResult<ProxyStatus>
> {
  try {
    const data = await api<ProxyStatus>("/proxy", {
      method: "POST",
      token: await requireToken(),
    })
    revalidatePath("/infra/proxy")
    return { ok: true, data }
  } catch (err) {
    return fail(err)
  }
}

export async function removeProxyAction(purge: boolean): Promise<ActionResult> {
  try {
    await api<void>(`/proxy?purge=${purge}`, {
      method: "DELETE",
      token: await requireToken(),
    })
    revalidatePath("/infra/proxy")
    return { ok: true, data: undefined }
  } catch (err) {
    return fail(err)
  }
}

/**
 * Sets (or clears with null) the proxy read timeout. A running proxy is recreated only with
 * `acceptProxyRestart`; without it the API answers 409 when a recreate would be needed.
 */
export async function setReadTimeoutAction(input: {
  serverId: string | null
  seconds: number | null
  acceptProxyRestart: boolean
}): Promise<ActionResult> {
  try {
    await api("/proxy/read-timeout", {
      method: "PUT",
      body: {
        seconds: input.seconds,
        acceptProxyRestart: input.acceptProxyRestart,
        ...(input.serverId ? { serverId: input.serverId } : {}),
      },
      token: await requireToken(),
    })
    revalidatePath("/infra/proxy")
    revalidatePath("/registry")
    return { ok: true, data: undefined }
  } catch (err) {
    return fail(err)
  }
}
