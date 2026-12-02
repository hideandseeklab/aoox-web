export interface ProxyStatus {
  installed: boolean
  running: boolean
  state: string | null
  containerId: string | null
  httpPort: number
  httpsPort: number
  acmeEmail: string | null
  /** The running proxy has the DNS-01 resolver. */
  dnsChallenge?: boolean
  /** The running proxy loads files (custom certificates, dynamic configuration). */
  customCerts?: boolean
  /** Read timeout (seconds) the running proxy was created with; null = Traefik's default (60 s). */
  readTimeout?: number | null
  /** The configured read timeout in seconds (stored value, else the API's env fallback; null = default). */
  configuredReadTimeout?: number | null
  /** Where the configured value comes from: stored in the panel, the API's env, or the Traefik default. */
  readTimeoutSource?: "db" | "env" | "default"
  /** Why the Docker daemon could not be asked (the other fields are then placeholders); null/absent = it answered. */
  unreachable?: string | null
}
