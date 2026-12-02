import { getTranslations } from "next-intl/server"
import { ExternalRegistries } from "@/components/custom/external-registries"
import {
  RegistryImages,
  type RegistryImagesInitial,
} from "@/components/custom/registry-images"
import { SelfHostedRegistryCard } from "@/components/custom/self-hosted-registry-card"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import { ScrollableTabsList } from "@/components/custom/scrollable-tabs-list"
import { PageTabsTrigger } from "@/components/custom/page-tabs-trigger"
import { Server, Cloud } from "lucide-react"
import { canUseTerminal } from "@/features/auth/auth.entity"
import { getVerifiedSession } from "@/features/auth/auth.session"
import { listBackupDestinations } from "@/features/backup-destination/backup-destination.queries"
import { getProxyStatus } from "@/features/proxy/proxy.queries"
import { ApiError } from "@/lib/api"
import {
  getSelfHostedStatus,
  listRegistries,
  listRepositories,
} from "@/features/registry/registry.queries"

export const metadata = { title: "Registry · aoox" }

export default async function RegistryPage() {
  const t = await getTranslations("registry.page")
  const [session, status, registries, destinations] = await Promise.all([
    getVerifiedSession(),
    getSelfHostedStatus(),
    listRegistries(),
    listBackupDestinations(),
  ])
  // Same roles that may open the terminal manage registries (owner/admin).
  const canManage = session ? canUseTerminal(session.user) : false
  // The API restricts enabling, replacing, removing and garbage-collecting the
  // local registry to owners; admins may only manage its domain and images.
  const isOwner = session?.user.role === "owner"
  const selfHosted = status.registry
  // A 503 (registry restarting) is retried by the client component.
  let images: RegistryImagesInitial | null = null
  if (selfHosted && status.container.running) {
    try {
      images = { repositories: await listRepositories(selfHosted.id) }
    } catch (err) {
      images =
        err instanceof ApiError
          ? { error: err.message, status: err.status }
          : { error: t("unreachable"), status: null }
    }
  }
  // What the host proxy really runs with: the registry domain goes through it, and a
  // 60 s read timeout cuts big layer pushes. Unknown (no proxy, daemon down) = no notice.
  let proxyReadTimeout: number | null | undefined
  if (selfHosted?.domain) {
    try {
      const proxy = await getProxyStatus()
      if (
        proxy.installed &&
        !proxy.unreachable &&
        proxy.readTimeout !== undefined
      ) {
        proxyReadTimeout = proxy.readTimeout
      }
    } catch {
      // no notice
    }
  }
  const external = registries.filter((r) => r.type === "external")

  return (
    <>
      <div>
        <h1 className="text-lg font-semibold">Registry</h1>
        <p className="text-xs text-muted-foreground">{t("description")}</p>
      </div>

      <Tabs defaultValue="local">
        <ScrollableTabsList>
          <PageTabsTrigger icon={Server} value="local">
            {t("local")}
          </PageTabsTrigger>
          <PageTabsTrigger icon={Cloud} value="external">
            {t("external", { count: external.length })}
          </PageTabsTrigger>
        </ScrollableTabsList>
        <TabsContent value="local" className="space-y-4 pt-4">
          <SelfHostedRegistryCard
            status={status}
            canManage={canManage}
            isOwner={isOwner}
            destinations={destinations}
            proxyReadTimeout={proxyReadTimeout}
          />
          {selfHosted && (
            <section className="space-y-2">
              <h2 className="text-sm font-medium">{t("images")}</h2>
              {images === null ? (
                <p className="text-xs text-muted-foreground">
                  {t("unreachable")}
                </p>
              ) : (
                <RegistryImages
                  registryId={selfHosted.id}
                  canManage={canManage}
                  initial={images}
                />
              )}
            </section>
          )}
        </TabsContent>
        <TabsContent value="external" className="pt-4">
          <ExternalRegistries registries={external} canManage={canManage} />
        </TabsContent>
      </Tabs>
    </>
  )
}
