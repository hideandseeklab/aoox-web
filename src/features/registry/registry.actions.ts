"use server"

import { getTranslations } from "next-intl/server"
import { revalidatePath } from "next/cache"
import { requireToken } from "@/features/auth/auth.session"
import { api, ApiError } from "@/lib/api"
import type {
  DeleteRepositoryResult,
  ProvisionResult,
  Registry,
  RegistryCredentials,
  RegistryTestResult,
  ResetPasswordResult,
  RepositorySummary,
  RepositoryUsage,
  Tag,
} from "./registry.entity"
import { externalRegistrySchema } from "./registry.schema"

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  // `status` is the API's HTTP status when it answered; 503 = the registry is
  // restarting and a retry in a few seconds will likely work.
  | { ok: false; error: string; status?: number }

async function fail(
  err: unknown
): Promise<{ ok: false; error: string; status?: number }> {
  if (err instanceof ApiError) {
    return { ok: false, error: err.message, status: err.status }
  }
  const t = await getTranslations("registry")
  return { ok: false, error: t("errors.serverUnreachable") }
}

/** Audited read of the stored password; "" when it cannot be read. */
async function revealPassword(registryId: string): Promise<string> {
  try {
    const creds = await api<RegistryCredentials>(
      `/registries/${registryId}/credentials/reveal`,
      { method: "POST", token: await requireToken() }
    )
    return creds.password ?? ""
  } catch {
    return ""
  }
}

export async function provisionSelfHostedAction(
  destinationId?: string,
  replace = false
): Promise<ActionResult<ProvisionResult>> {
  try {
    const created = await api<Omit<ProvisionResult, "password">>(
      "/registries/self-hosted",
      {
        method: "POST",
        body: {
          ...(destinationId ? { destinationId } : {}),
          ...(replace ? { replace: true } : {}),
        },
        token: await requireToken(),
      }
    )
    revalidatePath("/registry")
    // The API never returns the password here; read it through the audited
    // reveal route. Empty when that read fails (the UI says so).
    const password = await revealPassword(created.registry.id)
    return { ok: true, data: { ...created, password } }
  } catch (err) {
    return await fail(err)
  }
}

/**
 * Reads the stored password through the POST reveal route, so the audit log
 * records who looked at it (the GET used by the CLI is not logged).
 */
export async function revealRegistryPasswordAction(
  registryId: string
): Promise<ActionResult<RegistryCredentials>> {
  try {
    const data = await api<RegistryCredentials>(
      `/registries/${registryId}/credentials/reveal`,
      { method: "POST", token: await requireToken() }
    )
    return { ok: true, data }
  } catch (err) {
    return await fail(err)
  }
}

export async function resetRegistryPasswordAction(
  registryId: string
): Promise<ActionResult<ResetPasswordResult>> {
  try {
    const reset = await api<Omit<ResetPasswordResult, "password">>(
      "/registries/self-hosted/password",
      { method: "POST", token: await requireToken() }
    )
    revalidatePath("/registry")
    const password = await revealPassword(registryId)
    return { ok: true, data: { ...reset, password } }
  } catch (err) {
    return await fail(err)
  }
}

export async function removeSelfHostedAction(
  purge: boolean
): Promise<ActionResult> {
  try {
    await api<void>(`/registries/self-hosted?purge=${purge}`, {
      method: "DELETE",
      token: await requireToken(),
    })
    revalidatePath("/registry")
    return { ok: true, data: undefined }
  } catch (err) {
    return await fail(err)
  }
}

export async function setRegistryDomainAction(
  registryId: string,
  domain: string | null
): Promise<ActionResult<Registry & { proxyRecreated?: boolean }>> {
  try {
    const data = await api<Registry & { proxyRecreated?: boolean }>(
      `/registries/${registryId}/domain`,
      {
        method: "PATCH",
        body: { domain },
        token: await requireToken(),
      }
    )
    revalidatePath("/registry")
    return { ok: true, data }
  } catch (err) {
    return await fail(err)
  }
}

export async function garbageCollectAction(
  dryRun: boolean
): Promise<ActionResult<{ output: string }>> {
  try {
    const data = await api<{ output: string }>(
      `/registries/self-hosted/garbage-collect?dryRun=${dryRun}`,
      { method: "POST", token: await requireToken() }
    )
    revalidatePath("/registry")
    return { ok: true, data }
  } catch (err) {
    return await fail(err)
  }
}

export async function deleteTagAction(
  registryId: string,
  repository: string,
  tag: string
): Promise<ActionResult> {
  try {
    await api<void>(
      `/registries/${registryId}/repositories/${repository}/tags/${encodeURIComponent(tag)}`,
      { method: "DELETE", token: await requireToken() }
    )
    revalidatePath("/registry")
    return { ok: true, data: undefined }
  } catch (err) {
    return await fail(err)
  }
}

export type DeleteRepositoryActionResult =
  | { ok: true; data: DeleteRepositoryResult }
  | { ok: false; error: string; usage?: RepositoryUsage[] }

/**
 * Deletes an entire repository (all tags/manifests, its storage folder, then
 * a GC pass) — distinct from `deleteTagAction`, which only drops one tag.
 * Without `force`, the API 409s with a `usage` list of applications whose
 * current/running image looks like it came from this repository; the caller
 * shows that in a confirmation dialog and retries with `force: true`.
 */
export async function deleteRepositoryAction(
  registryId: string,
  repository: string,
  force = false
): Promise<DeleteRepositoryActionResult> {
  try {
    const data = await api<DeleteRepositoryResult>(
      `/registries/${registryId}/repositories/${repository}?force=${force}`,
      { method: "DELETE", token: await requireToken() }
    )
    revalidatePath("/registry")
    return { ok: true, data }
  } catch (err) {
    if (err instanceof ApiError && err.status === 409) {
      const usage = (err.details as { usage?: RepositoryUsage[] } | undefined)
        ?.usage
      return { ok: false, error: err.message, usage }
    }
    return await fail(err)
  }
}

export async function fetchRepositoryUsageAction(
  registryId: string,
  repository: string
): Promise<ActionResult<RepositoryUsage[]>> {
  try {
    const data = await api<RepositoryUsage[]>(
      `/registries/${registryId}/repositories/${repository}/usage`,
      { token: await requireToken() }
    )
    return { ok: true, data }
  } catch (err) {
    return await fail(err)
  }
}

export async function fetchRepositoriesAction(
  registryId: string
): Promise<ActionResult<RepositorySummary[]>> {
  try {
    const data = await api<RepositorySummary[]>(
      `/registries/${registryId}/repositories`,
      { token: await requireToken() }
    )
    return { ok: true, data }
  } catch (err) {
    return await fail(err)
  }
}

export async function fetchTagsAction(
  registryId: string,
  repository: string
): Promise<ActionResult<Tag[]>> {
  try {
    const data = await api<Tag[]>(
      `/registries/${registryId}/repositories/${repository}/tags`,
      { token: await requireToken() }
    )
    return { ok: true, data }
  } catch (err) {
    return await fail(err)
  }
}

export async function testRegistryAction(
  registryId: string
): Promise<ActionResult<RegistryTestResult>> {
  try {
    const data = await api<RegistryTestResult>(
      `/registries/${registryId}/test`,
      { method: "POST", token: await requireToken() }
    )
    return { ok: true, data }
  } catch (err) {
    return await fail(err)
  }
}

export async function deleteRegistryAction(
  registryId: string
): Promise<ActionResult> {
  try {
    await api<void>(`/registries/${registryId}`, {
      method: "DELETE",
      token: await requireToken(),
    })
    revalidatePath("/registry")
    return { ok: true, data: undefined }
  } catch (err) {
    return await fail(err)
  }
}

export interface ExternalRegistryFormState {
  error?: string
  fieldErrors?: Partial<
    Record<"name" | "url" | "username" | "password" | "imagePrefix", string[]>
  >
  values?: Record<"name" | "url" | "username" | "imagePrefix", string>
  created?: boolean
}

export async function createExternalRegistryAction(
  _prev: ExternalRegistryFormState,
  formData: FormData
): Promise<ExternalRegistryFormState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    url: String(formData.get("url") ?? ""),
    username: String(formData.get("username") ?? ""),
    imagePrefix: String(formData.get("imagePrefix") ?? ""),
  }
  const t = await getTranslations("registry")
  const parsed = externalRegistrySchema((key) => t(key)).safeParse({
    ...values,
    password: String(formData.get("password") ?? ""),
  })
  if (!parsed.success) {
    const fieldErrors: ExternalRegistryFormState["fieldErrors"] = {}
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof NonNullable<typeof fieldErrors>
      ;(fieldErrors[key] ??= []).push(issue.message)
    }
    return { fieldErrors, values }
  }
  try {
    await api<Registry>("/registries", {
      method: "POST",
      body: parsed.data,
      token: await requireToken(),
    })
  } catch (err) {
    return { ...(await fail(err)), values }
  }
  revalidatePath("/registry")
  return { created: true }
}
