"use client"

import { RefreshCw, TriangleAlert } from "lucide-react"
import { useTranslations } from "next-intl"
import { useCallback, useEffect, useRef, useState } from "react"
import { ActionAlert } from "@/components/custom/action-alert"
import { RegistryRepositories } from "@/components/custom/registry-repositories"
import { Button } from "@/components/ui/button"
import { fetchRepositoriesAction } from "@/features/registry/registry.actions"
import type { RepositorySummary } from "@/features/registry/registry.entity"
import {
  REGISTRY_UNAVAILABLE,
  retryWhileUnavailable,
} from "@/features/registry/registry-retry"

export type RegistryImagesInitial =
  | { repositories: RepositorySummary[] }
  | { error: string; status: number | null }

type State =
  | { kind: "ok"; repositories: RepositorySummary[] }
  | { kind: "loading" }
  | { kind: "error"; message: string }

/**
 * The image list of the local registry. The server render already asked once;
 * when that answer was a 503 (the registry is restarting, for example right
 * after deleting an image) it asks again a few times before showing the
 * message with a retry button.
 */
export function RegistryImages({
  registryId,
  canManage,
  initial,
}: {
  registryId: string
  canManage: boolean
  initial: RegistryImagesInitial
}) {
  const t = useTranslations("registry.page")
  const [state, setState] = useState<State>(
    "repositories" in initial
      ? { kind: "ok", repositories: initial.repositories }
      : initial.status === REGISTRY_UNAVAILABLE
        ? { kind: "loading" }
        : { kind: "error", message: initial.error }
  )
  const [generation, setGeneration] = useState(0)
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  const load = useCallback(async () => {
    const r = await retryWhileUnavailable(() =>
      fetchRepositoriesAction(registryId)
    )
    if (!alive.current) return
    setState(
      r.ok
        ? { kind: "ok", repositories: r.data }
        : { kind: "error", message: r.error }
    )
    setGeneration((g) => g + 1)
  }, [registryId])

  const needsLoad = state.kind === "loading"
  useEffect(() => {
    if (needsLoad) void load()
  }, [needsLoad, load])

  if (state.kind === "loading") {
    return (
      <p className="text-xs text-muted-foreground" role="status">
        {t("retrying")}
      </p>
    )
  }
  if (state.kind === "error") {
    return (
      <ActionAlert
        variant="warning"
        icon={<TriangleAlert />}
        title={t("imagesUnavailable")}
        description={state.message}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => setState({ kind: "loading" })}
          >
            <RefreshCw />
            {t("retry")}
          </Button>
        }
      />
    )
  }
  return (
    <RegistryRepositories
      key={generation}
      registryId={registryId}
      repositories={state.repositories}
      canManage={canManage}
    />
  )
}
