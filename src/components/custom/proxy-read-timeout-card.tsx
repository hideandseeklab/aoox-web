"use client"

import { useTranslations } from "next-intl"
import { useState, useTransition } from "react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/custom/confirm-dialog"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { setReadTimeoutAction } from "@/features/proxy/proxy.actions"
import type { ProxyStatus } from "@/features/proxy/proxy.entity"
import {
  parseReadTimeout,
  TRAEFIK_DEFAULT_READ_TIMEOUT,
  waitUntilPanelAnswers,
} from "@/lib/read-timeout"
import { useRouter } from "@/lib/use-router"

type Choice = "default" | "10m" | "1h" | "custom"
const PRESET_SECONDS = { "10m": 600, "1h": 3600 } as const

const code = (c: React.ReactNode) => <code>{c}</code>

/** Which button a stored value lights up (anything that is not a preset is "custom"). */
function choiceOf(stored: number | null): Choice {
  if (stored === null) return "default"
  if (stored === PRESET_SECONDS["10m"]) return "10m"
  if (stored === PRESET_SECONDS["1h"]) return "1h"
  return "custom"
}

/**
 * Read timeout of one proxy (the aoox host, or a remote server): how long a client may take to
 * send a whole request. Stored in the panel, applied by recreating a running proxy, so saving a
 * change on a running proxy asks first. Only the owner can change it; admins see the value.
 */
export function ProxyReadTimeoutCard({
  status,
  serverId,
  isOwner,
}: {
  status: ProxyStatus
  serverId: string | null
  isOwner: boolean
}) {
  const t = useTranslations("infra.readTimeoutCard")
  const router = useRouter()
  const [pending, start] = useTransition()

  const source = status.readTimeoutSource ?? "default"
  const configured = status.configuredReadTimeout ?? null
  // Only the stored value is editable here; the env fallback shows as the "default" choice.
  const stored = source === "db" ? configured : null
  const running = status.readTimeout ?? null

  const [choice, setChoice] = useState<Choice>(choiceOf(stored))
  const [custom, setCustom] = useState(stored === null ? "" : String(stored))

  const customSeconds = parseReadTimeout(custom)
  const customInvalid = choice === "custom" && customSeconds === null
  const value: number | null =
    choice === "default"
      ? null
      : choice === "custom"
        ? customSeconds
        : PRESET_SECONDS[choice]
  const unchanged = !customInvalid && value === stored
  // Applied value differs from what runs: saving the same value again repairs it.
  // No flag and an explicit 60 s flag behave the same (Traefik's default), so they match.
  const mismatch =
    status.running &&
    status.readTimeout !== undefined &&
    (running ?? TRAEFIK_DEFAULT_READ_TIMEOUT) !== (configured ?? TRAEFIK_DEFAULT_READ_TIMEOUT)
  const needsConfirm = status.running && (!unchanged || mismatch)

  const duration = (seconds: number) =>
    seconds % 3600 === 0
      ? t("duration.hours", { n: seconds / 3600 })
      : seconds % 60 === 0 && seconds >= 120
        ? t("duration.minutes", { n: seconds / 60 })
        : t("duration.seconds", { n: seconds })

  const save = async (acceptProxyRestart: boolean) => {
    if (customInvalid) return { ok: false as const, error: t("customInvalid") }
    try {
      const r = await setReadTimeoutAction({
        serverId,
        seconds: value,
        acceptProxyRestart,
      })
      if (!r.ok) return r
    } catch {
      // Only when the host proxy is recreated (the panel may sit behind it) is a
      // lost response expected: the save most likely went through, wait, then
      // refresh. Anything else is a real failure.
      if (!(acceptProxyRestart && !serverId)) {
        return { ok: false as const, error: t("failed") }
      }
    }
    if (acceptProxyRestart && !serverId) await waitUntilPanelAnswers()
    toast.success(t("saved"))
    router.refresh()
    return { ok: true as const }
  }

  const saveButton = (onClick?: () => void) => (
    <Button
      size="sm"
      disabled={pending || customInvalid || (unchanged && !mismatch)}
      onClick={onClick}
    >
      {pending ? t("saving") : mismatch && unchanged ? t("apply") : t("save")}
    </Button>
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-xs">
        <p>
          {t("current", {
            // The source already says "Traefik default"; no second "(default)" here.
            value: duration(configured ?? TRAEFIK_DEFAULT_READ_TIMEOUT),
            source: t(`source.${source}`),
          })}
        </p>
        <div
          role="group"
          aria-label={t("title")}
          className="flex flex-wrap gap-2"
        >
          {(
            [
              ["default", t("choice.default")],
              ["10m", t("choice.10m")],
              ["1h", t("choice.1h")],
              ["custom", t("choice.custom")],
            ] as const
          ).map(([id, label]) => (
            <Button
              key={id}
              type="button"
              size="sm"
              variant={choice === id ? "default" : "outline"}
              aria-pressed={choice === id}
              disabled={!isOwner || pending}
              onClick={() => setChoice(id)}
            >
              {label}
            </Button>
          ))}
        </div>
        {choice === "custom" && (
          <div className="max-w-xs space-y-1.5">
            <Label htmlFor="read-timeout-custom">{t("customLabel")}</Label>
            <Input
              id="read-timeout-custom"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              placeholder={t("customPlaceholder")}
              inputMode="text"
              autoComplete="off"
              disabled={!isOwner || pending}
              aria-invalid={customInvalid && custom.trim() !== ""}
            />
            <p
              className={
                customInvalid && custom.trim() !== ""
                  ? "text-destructive"
                  : "text-muted-foreground"
              }
            >
              {t("customHint")}
            </p>
          </div>
        )}
        {choice === "default" && source === "env" && configured !== null && (
          <p className="text-muted-foreground">
            {t.rich("envNote", {
              code,
              value: duration(configured),
            })}
          </p>
        )}
        {mismatch && (
          <p className="text-amber-700 dark:text-amber-400">
            {t("mismatch", {
              running:
                running === null
                  ? t("defaultValue", { n: TRAEFIK_DEFAULT_READ_TIMEOUT })
                  : duration(running),
              configured:
                configured === null
                  ? t("defaultValue", { n: TRAEFIK_DEFAULT_READ_TIMEOUT })
                  : duration(configured),
            })}
          </p>
        )}
        <p className="text-muted-foreground">{t("scopeNote")}</p>
        {!isOwner && <p className="text-muted-foreground">{t("ownerOnly")}</p>}
      </CardContent>
      {isOwner && (
        <CardFooter>
          {needsConfirm ? (
            <ConfirmDialog
              tone="neutral"
              trigger={saveButton()}
              title={t("confirmTitle")}
              description={t("confirmDescription")}
              confirmLabel={t("confirm")}
              onConfirm={() => save(true)}
            />
          ) : (
            saveButton(() =>
              start(async () => {
                const r = await save(false)
                if (!r.ok) toast.error(r.error ?? t("failed"))
              })
            )
          )}
        </CardFooter>
      )}
    </Card>
  )
}
