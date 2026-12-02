# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
Versions below 1.0.0 may include breaking changes in a minor release.

## [Unreleased]

## [0.1.4] - 2026-12-02

Adds a Read timeout card to the Reverse proxy page and a notice on the Registry page when large layer pushes may be cut by the proxy.

### UI UX Improvement

- Reverse proxy page: a "Read timeout" card with quick choices (Default, 10 minutes, 1 hour) and a custom value (`300`, `5m`, `1h30m`), for the aoox host and for each remote server through "Proxy on". Saving on a running proxy asks for confirmation (the proxy is recreated; routed apps are unreachable for a few seconds) and the card warns and offers "Apply" when the running proxy differs from the configured value. This replaces the "Proxy read timeout" field under Environment (now a pointer to the Proxy page) and the "Reinstall proxy" button of the old mismatch warning.
- Registry page: when the registry has a domain and the proxy runs with a read timeout of 60 s or less, a warning explains that large layer pushes can fail with `Client Closed Request`, that the setting affects all traffic on ports 80 and 443, and links to the proxy setting.

## [0.1.3] - 2026-12-01

Tells you when saving a domain recreated the reverse proxy for Let's Encrypt, and makes the Registry page retry and show the reason while the registry restarts.

### UI UX Improvement

- Registry page: while the local registry restarts (for example right after deleting an image) the image list is retried automatically a few times instead of failing; if it is still unreachable it shows the API's message with a Retry button. Opening the tags of an image retries the same way and offers Retry.
- A toast now tells you when saving an https domain (application domain or registry domain) recreated the reverse proxy to enable Let's Encrypt certificates, so you know routed apps were down for a few seconds.

## [0.1.2] - 2026-11-24

Makes the image update check button and the newer-version notice on the Deploy tab of an image application easier to see.

### UI UX Improvement

- Deploy tab of an image application: the "Check image update" button is now a filled secondary button with a spinner while it checks, and shows when the image was last checked. The "newer version available" notice is a brand-tinted callout with the new version in its title, a current to new tag comparison, and "Switch and deploy" as the primary button. The "no update" results stay quiet muted text. New `highlight` variant of `ActionAlert`.

## [0.1.1] - 2026-11-23

Adds the internal address card, restore to a new database, a storage card per application, database and stack, reordering of variables by drag and drop, the job notification setting, and a warning before leaving with unsaved variables. Fixes include pages that failed to open while the Docker daemon was down, deployment and container logs without the realtime socket, and confirmations before deleting backups.

### Added

- The environment help text (application Environment tab, create form, stack form) mentions `${{app.<appName>.url}}` (also `.host`, `.port`) for another application of the project; the API entity mirror has `internalAddress`.
- The logs protocol mirror (`features/application/logs.protocol.ts`) now types `subscribe:container` as a tail number or `{tail, follow}` (the CLI's `aoox logs` uses `follow: false`); the dashboard keeps sending a bare number.
- **Storage card** on the Overview of an application (Deploy tab), a database and a compose stack: total disk use and a breakdown (volumes, container layers, the image marked as not counted, backup files), measured when the page opens, with a Refresh button and a "measured" time. A daemon that cannot be reached shows the usual Docker notice inside the card.
- **Variables can be reordered in the Rows view of the env editor** (variable set environments, an application's and a stack's own environment): drag a row by its grip handle (mouse or touch), or focus the handle and use Space/Enter plus the arrow keys, or pick Move up / Move down / Move to top / Move to bottom from the row's move menu (the fallback on phones). The order really changes: it is the order of the saved `KEY=VALUE` text and of the Text view. A variable's note moves with it; comment blocks such as section headers move as one row; blank lines stay between the groups they separated (a row moved up joins the group of the row it was dropped before, moved down the group of the row it was dropped after), and a comment that ends up directly above a variable or another comment gets a blank line so it does not become a note or merge. Read-only editors show no handles. Screen-reader announcements are translated.
- `npm test` runs the pure checks of the env editor's row model (`node --test`, no new dependency).
- **Job run notifications.** The new-job dialog (applications, databases and compose stacks) has a **Notify** select: *Failures only* (default, as before), *When finished* (also successful runs) or *Start and finish* (also the start of every run), with a short hint. Notification channels get two new toggles, **job started** and **job succeeded** (on by default; the job's own setting is the opt-in). The Notifications list shows the new events in English and Indonesian (job started, job succeeded, job failed or timed out with owner, project, trigger, duration and exit code, and "job succeeded again" after a failure); older job failure rows still read as before.

### Fixed

- **Backup lists no longer claim "S3 only" when the file's location is unknown.** With the matching aoox-api, backup rows carry `local: null` while Docker cannot be reached; the volume, database and instance backup lists then show the plain S3 label instead of "only on S3".
- **Application, database and stack pages open while the Docker daemon is down.** They used to answer 500 (the proxy status read failed, and a running database's schema list was not guarded). They now render from the database with a short notice ("The Docker daemon is not reachable", with the reason); the application header shows "state unknown" instead of "not deployed", and the Reverse proxy card shows the notice (with its own wording: the proxy's state cannot be read and it cannot be installed or changed) instead of the "Enable proxy" empty state. Needs the matching aoox-api for the notice (an older API still answers 500).
- **Deployment logs no longer hang on "Loading…" without the realtime socket.** When the `/logs` socket is not available (the page is opened on another address than `WEB_ORIGIN`, for example through an SSH tunnel; the gateway rejects it; the connection fails or drops; or it is still not up after 3 seconds), the Deploy tab reads the selected deployment over HTTP (`GET /deployments/:id`): a finished one once, a running one every 2 seconds until it ends (log, status and step times update, then the page refreshes once). With a working socket nothing changes. An empty log now reads "No output yet." and a failed read says so instead of loading forever.
- **The Logs tab shows the container output without the socket too**: a one-off tail over HTTP (`GET /applications/:id/logs`, same line count choice) with a Refresh button and a note that live streaming is not available, instead of a disabled tab with no output.
- **Domains tab: the "Proxy is not running" notice no longer sends people to the Settings page.** It says the proxy is started automatically when the first domain is added (viewers: when a developer adds one), or, with domains already present, that adding a domain or an owner on the Reverse proxy page starts it again, and links to Infrastructure → Reverse proxy. It is no longer shown for applications on a remote server (the status it read was the host's proxy).
- The swarm placement constraint help points to Infrastructure → Docker Swarm instead of Settings.
- The "not available at this address" notices for realtime logs and the Console no longer say the panel "has a custom domain" when its address is an IP or `localhost`; they now name the panel's address.
- **Deleting a backup asks first.** The trash icon of database, volume and instance backups used to delete on one click; it now opens a confirmation that names the file and says when its S3 copy is deleted too. Deleting a backup destination (which leaves backups stored only in that bucket unrestorable from the panel) deleting an application domain (which takes the host off the proxy and removes the DNS records aoox created) and removing a swarm node (forced while the node is still up) confirm as well.
- **HTTPS on the Domains tab follows the proxy that serves the application.** For an application on a remote server the switch and its hint used the aoox host's ACME email; they now use that server's proxy settings (owners and admins), and other roles see the switch enabled with a hint that HTTPS needs an ACME email on that server's proxy. Domain links use that proxy's ports too, and the Access → Domain step of the new-application form follows the chosen server.
- **HTTPS with an uploaded certificate no longer needs an ACME email.** The switch is enabled when uploaded certificates exist; "Automatic (Let's Encrypt)" is then unavailable and a covering certificate is preselected.
- Volume and instance backup status badges are translated (they showed the raw API value).
- **The certificate picker of an existing domain follows the same ACME rule** as the add form: without an ACME email on the serving proxy, a domain on an uploaded certificate can no longer be switched back to "Automatic (Let's Encrypt)" (the option says it needs an ACME email); when the server's ACME setting cannot be read, the option says it works only if that proxy has one.
- **The "HTTPS needs an ACME email" hint names both ways to set it** (the panel domain page under Infrastructure → Panel domain, or `PROXY_ACME_EMAIL` in `.env.dist`), on the Domains tab and in the new-application form.
- **Deleting a backup destination names what still uses it**: the instance backup schedule and any registry that stores its images in that bucket (the registry keeps running but aoox loses the link to its storage).
- The header of a variable set that is not shared with any project reads "Not shared with any project" instead of "Shared with Not shared with any project".
- **Confirmation dialogs show their spinner while the action runs** (state set inside the async transition only appeared when it had finished). Expanding a compose history entry also opens at the click instead of after its log has loaded.

### UI UX Improvement

- **Internal address card** on the Domains tab of an application: the `http://aoox-app-<appName>:<port>` address other applications of the project reach it at, and the `${{app.<appName>.url}}` env reference, each with a copy button, plus one sentence on who can reach it (aoox host, Swarm services, or the same remote server) and that it is not for browsers. Shown to every project member. English and Indonesian.
- **Restore to new database** in the database backups list: a button on every successful backup row (developers and above) opens a dialog asking for the new database name and a target project (only projects where the caller can write; default: the source's project), then opens the new database page while it restores in the background. Whole-server SQL backups show the button disabled with the reason. A failed restore leaves the new database in `error` with its message and no retry button. The projects list type carries the caller's `myRole`.
- The new Storage card keeps its height while loading (skeleton rows), wraps long volume and container names, and fits a 375px screen.
- **The sidebar closes after navigating on phones.** On small screens the sidebar is a sheet over the page and stayed open after a link was tapped; it now closes once the route changes (a navigation held back by the unsaved-changes dialog leaves it open).
- **Backup lists keep their layout while a backup runs** (database, volume and instance backups): the backup button keeps its label (its icon turns into a spinner instead of the shorter "Working…" text), a placeholder "Creating backup…" row takes the new row's place at the moment of the click (with the S3 and "all databases" line the new row will carry, so its height matches) so nothing moves when the backup finishes, and errors appear as a toast instead of a line pushed in above the table.
- **Deploy tab explains a missing "Roll back to this"**: a successful deployment that runs the current image shows "This deployment runs the current image.", and one whose image was removed by cleanup says it cannot be rolled back to.
- **Jobs table has a Notify column**: developers change a job's notification level right from its row (a compact select); viewers see the level as text. The table is a little wider and still scrolls inside itself on phones.
- **Version history names note changes**: a version whose notes differ from the version before it lists them ("Notes: NAME"), so "Only comments or order changed" now really means that (for example a pure reorder).
- **Unsaved variables are no longer lost silently**: while an env editor has unsaved changes (variable set environments, the application's Environment tab, the env and build args of the application form, the stack env; a reorder counts), leaving asks first. Links, breadcrumbs, the command palette, the browser back button and switching the page's own tabs open a "Discard unsaved changes?" dialog (Keep editing / Discard changes); reload, tab close and a typed URL get the browser's own "Leave site?" prompt. Saving or cancelling clears it, a failed save keeps it, and read-only editors never ask. New-tab clicks, downloads and external links are untouched.

## [0.1.0] - 2026-11-17

First stable release of the dashboard. The feature set is that of 0.1.0-rc.1; this release only adds the new logo and the bug-report pointers.

### Added

- `SECURITY.md` and an issue-template config that send bug reports to aoox-api's issue forms; the README has a short "Using aoox?" section.

### Changed

- The Docker Hub publish workflow pushes `hideandseeklab/aoox-web:latest` only for stable versions (no `-` in the tag); a pre-release such as `0.2.0-rc.1` pushes just its own version tag, so `latest` (the compose default) never moves onto a pre-release. A manual run on a branch pushes `<branch>` and no longer pushes `latest`.

### UI UX Improvement

- **New aoox logo**: a lime chevron on a square dark tile replaces the `$` mark in a circle in the favicon (`icon.svg`, `favicon.ico` with 16, 32 and 48 px images). The sidebar header now shows the logo before the name and version, and in the collapsed icon rail it stays visible as a 32 px icon (the header used to be hidden there).

## [0.1.0-rc.1] - 2026-11-09

### Fixed

- The database companion type accepts a null `hostPortBind` (domain-only companions have no host port bind); the UI already showed no local-only label for them.

### UI UX Improvement

- **Integration test results** (DNS providers, secret manager, S3 destinations, remote servers, notification channels, external registries): the connection test is a labelled "Test" button that reads "Testing…" while it runs, and its result is one shared block: a green check with a translated sentence on success (the DNS card adds the zone list, S3 the object count, servers the Docker version), an amber triangle when it worked but with a caveat (no zone visible, Docker not reachable), and a red cross with the provider's own message on failure. English and Indonesian.

## [0.1.0-beta.2] - 2026-11-07

### Fixed

- **Update aoox card: no working "Apply update" on a pinned install** (needs the matching aoox-api). When the install is pinned to a version tag and applying would only pull the same tag, the button is disabled and an alert explains it and shows the two `.env.dist` lines to set (or remove) followed by `sudo aoox reinstall`; English and Indonesian.

### UI UX Improvement

- **Update aoox card on a pinned install**: the image rows show a "Pinned" badge instead of "Latest", and the pinned alert wraps on phones instead of being cut off.

## [0.1.0-beta.1] - 2026-11-07

### Added

- **Proxy read timeout** (needs the matching aoox-api). Infrastructure > Environment > Network has a "Proxy read timeout" field (seconds or a duration such as `300` / `5m`; empty = Traefik's 60 s default) for large uploads from slow connections. The Reverse proxy card shows the running read timeout and, when the panel setting differs, a warning with a "Reinstall proxy" confirmation (host) or a link to Remote servers. English and Indonesian.
- **Swarm init: listen address and overlay MTU** (needs the matching aoox-api). The init form has optional "Listen address" and "Overlay MTU" fields next to "Advertise address", with a hint for nodes over a VPN such as WireGuard (advertise the tunnel IP, MTU = the tunnel MTU). Once the swarm is up the card shows the overlay MTU and how to change it. Inbox entries for a crashed task name the node.

### Changed

- **MinIO template replaced by RustFS** (needs the matching aoox-api): catalog texts in English and Indonesian. The RustFS description now explains how to make it reachable as a backup destination (domain on any service, then the container name with port 9000), in English and Indonesian.

### UI UX Improvement

- **Reverse proxy card: read timeout row and a not-applied-yet warning** (`ActionAlert`, warning variant) plus the new field in the Environment card.
- **Alerts with an action share one layout** (`ActionAlert`, `components/custom/action-alert.tsx`). Icon, title and description sit on the left and the button(s) on the right, vertically centred, with even padding; on a phone they stack with full-width buttons. Used by the "newer version is available" alert (its text now reads "This app runs X. Y is available in the registry."), the failed-deployment, no-access-address and proxy-warning alerts on the Deploy tab, the wrong-origin alerts (Deploy/Logs, Console, Terminal), the registry "unmanaged container" and "missing container" alerts and the exposed-port warning. English and Indonesian.
- **Leaving the swarm warns about a Docker bug** (needs the matching aoox-api for the post-leave alert). The confirmation dialog says that, after leaving, `sudo systemctl restart docker` must be run on the server (copy button), and after a successful leave the Swarm card keeps an alert with the command, the reason (Docker's DNS stops resolving container names; the panel fails at its next api restart) and a link to moby/moby#45144. English and Indonesian.
- **Swarm card init form** wraps the three fields and a hint on one row set (English and Indonesian, 375 px).
- **Swarm init form layout.** The three fields are a grid: the labels share one baseline and stay on a single line at 1366 px (the "Overlay MTU" label no longer wraps), and all three inputs are full width at 375 px. The MTU placeholder is now `1500` (the MTU of the network under the VXLAN; Docker takes 50 off inside containers).
- **Swarm init and leave survive the proxy restarting under the panel.** If the response is lost ("Failed to fetch") after init or leave, the card no longer shows the error page: after init it waits for the page to answer again, then refreshes, with a short note, and after a confirmed leave it still shows the persistent "Restart Docker on the server" alert (no refresh after leave: Docker's DNS is broken until it restarts, so the card hides the stale nodes and tokens instead).
- **Panel domain: notice when the proxy was recreated** (needs the matching aoox-api). Saving a domain with an ACME email on a proxy that ran without Let's Encrypt recreates it once; the card says so and that routed apps are unreachable for a few seconds.

## [0.1.0-beta.0] - 2026-11-03

### Security

- **The registry password is read through the audited reveal route.** Provisioning the local registry and resetting its password no longer get the password from the API response (the API stopped returning it); the dashboard now fetches it with "reveal" right after, so the dialog still shows the credentials and the audit log records the read. If that read fails, an error says so and "Show password" on the card can be used instead. Needs the matching API version.

### UI UX Improvement

- **Panel update steps are tidier.** The three steps in the update overlay (downloading, restarting, back) are now separate rows, each with a status circle (check, spinner or step number), a one-line detail ("Pulling the new images from Docker Hub", "Recreating the api and web containers", "This page reloads by itself") and a Done / Running… label; the running step is highlighted and pending steps are dimmed. English and Indonesian, wraps cleanly at 375 px.

## [0.1.0-alpha.13] - 2026-10-20

### Added

- **Image update check names the tag and offers newer versions** (needs the matching aoox-api). "Check image update" says which tag was compared ("Tag 0.1.0-alpha.2 has not changed"), and when a newer version tag exists shows "A newer version is available: 0.1.0-alpha.3" with **Switch and deploy** (confirm dialog; saves the new image reference through the normal settings update and deploys). Developers and above only.
- **Auto-follow newer version tags** (needs the matching aoox-api). New switch in the image section next to Auto update: also move to the newest compatible version tag and redeploy. It never crosses a major version, and for `0.x` never a minor (`0.1.x` stays on `0.1.x`); the help text says so. Off by default.
- **`npm run dev:sandbox`**: starts `next dev` with the SWC native cache set up for sandboxed Windows shells (`ERR_SWC_NATIVE_CACHE`), see AGENTS.md "Local dev in a sandbox".
- **Docker disk details: unused anonymous volumes** (needs the matching aoox-api). A new box shows the number and size of unused anonymous volumes on the host, with copyable `docker volume ls -qf dangling=true` and `docker volume prune` and a warning that prune affects every unused anonymous volume on the host, not only aoox's. Report only.
- **Open ports tab on the Docker page** (needs the matching aoox-api). Lists every port the containers of the host (or a chosen remote server) publish, who owns it (application, database, admin app, stack, proxy, registry, panel, or "not managed by aoox") and who can reach it: "The internet (all interfaces)" or "This server only". A banner explains that ufw does not filter Docker ports and that the provider firewall (or binding the port to 127.0.0.1) is what closes them. Owner and admin, read only, with the same server picker and search as the other tabs.
- **"Listens on" choice next to every host port** (needs the matching aoox-api): "Public (all interfaces)" or "This server only (127.0.0.1)" on the application form (create and edit; a running application is recreated like for a new host port), the new database form, the admin app install dialog and the stack service-port editors (stack settings and the template dialog). New databases and admin apps default to "this server only", applications and stacks to public. Database and admin app connection details say the port is reachable from the server itself only (SSH tunnel) with the `ssh -L` command, and instance cards, the application/database headers and stack access links show `127.0.0.1:<port>`.
- **Docker disk details: volumes left by deleted stacks.** A new box lists compose-declared volumes whose stack was deleted, with a copyable `docker volume rm <name>` command per volume and no delete button (needs the matching aoox-api). English and Indonesian.
- **Multi-arch images.** The Docker publish workflow builds linux/amd64 and linux/arm64 (QEMU + buildx, GHA cache) from this release; 0.1.0-alpha.12 stays amd64 only. The lockfile already carries the arm64 optional binaries (SWC, sharp, lightningcss, Tailwind oxide); not built on arm64 locally.
- **Local registry: show and reset the password** (needs the matching aoox-api). The Local registry card has a masked **Password** row with an eye (reads it through the audited reveal route, hides again after 60 seconds) and a copy button for owners and admins, and a **Reset password** button for owners with a confirmation dialog (images are kept, every client has to `docker login` again) that then shows the new password. English and Indonesian.
- **Local registry: address and reachability.** The card shows the address, marks it *this server only* when the port is bound to localhost, shows the address other machines use when the registry has a domain or is exposed, and explains how to expose it (custom domain or `REGISTRY_PUBLISH_ADDRESS`) or that an IP address over plain HTTP needs `insecure-registries`.
- **Time zone next to schedules.** Job, database backup, volume backup and instance backup schedule forms show "Times are in <zone> (server time zone)" taken from `/auth/me` `timeZone` (hidden for an older API). English and Indonesian.
- **`AOOX_DEV_ORIGINS` for development**: a comma-separated list of hosts passed to Next's `allowedDevOrigins`, so the dev server works when opened from a LAN IP or a tunnel host (selects and tabs were dead there). Ignored in production builds; see the README.

### Fixed

- **Viewers no longer see environment values or build args** (needs the matching aoox-api, which now leaves them out). The application Environment tab, the compose stack Settings and the application build args field show a one-line note for viewers instead of the values, and the Export button on the project page is hidden for them (the export file holds every env value).
- **Deleting a database with data says what goes**: the dialog now mentions the stored config files of its mounts, which the API removes with the volume since this release (needs the matching aoox-api).
- **Viewers no longer see webhook URLs, tokens or secrets** (needs the matching aoox-api, which now refuses them). The application Webhook tab and the compose stack's webhook card show a one-line note instead, and the page no longer asks for the webhook when the project role is viewer. Developers see the card as before.
- **Viewers no longer see the contents of file mounts** (needs the matching aoox-api). The Mounts tab of applications, databases and compose stacks lists the file name and path and shows "Hidden for viewers" in place of the view button.
- **Project viewers no longer see database passwords or rows** (needs the matching aoox-api, which now refuses them). The Connection card shows host, port, database and user with a note and no password, URL or Show password button; the Data tab lists table names and column structure but no rows, and replaces the query box with a notice; Redis/Valkey show only the notice (keys are data); MongoDB lists collection names. Developers and admins are unchanged.
- **Delete dialogs say what is removed with the data.** Deleting a database or a project with "data" also removes the backups of its databases and application volumes, local files and S3 copies, and the texts say the backup files stay in the backups volume otherwise (needs the matching aoox-api). English and Indonesian.
- **Copy buttons inside dialogs on a panel opened over plain HTTP.** On `http://<ip>` (no clipboard API) the fallback copied nothing inside a dialog (for example "Token created") but still showed "copied": its hidden textarea was added to the page body, outside the dialog's focus trap, so the selection was lost. It now lives inside the open dialog, the result is only trusted when the text was really selected, and focus goes back to the button. When copying still fails the text is selected in place with a warning ("press Ctrl+C") instead of a success toast. Used by the API token dialog (token and CLI login command), connection and admin credentials, the registry credentials and every `CopyButton`; the other copy buttons keep their error toast.
- **Viewers no longer see export and download buttons** (needs the matching aoox-api): the Data tab's SQL export and CSV export, and the database and volume backup download icons are hidden for project viewers, whom the API now refuses.
- **Viewers can no longer open the create pages.** `/projects/:id/applications/new`, `/compose/new` and `/databases/new` send a viewer back to the project page instead of showing a form the API would refuse on submit.
- **Variable set page on a phone.** The environment tabs wrap instead of hiding `production` behind a sideways scroll, and a variable row now puts the note, show and copy buttons next to its value instead of next to its name.
- **Update card shows a registry lookup failure** (needs the matching aoox-api): an image that cannot be looked up gets a "Lookup failed" badge and the reason, instead of the page failing.

### UI UX Improvement

- **The ten application tabs fit at 1366 px.** The tab strip shared by the application, database and compose pages (and Settings) now uses tighter spacing (trigger padding 12 to 10 px, icon gap 8 to 6 px, tab gap 4 to 2 px), so Deploy, Logs, Domains, Mounts, Environment, Jobs, Monitor, Webhook, Console and Settings fit with the sidebar open for owners and developers in English and Indonesian, with room for two-digit counts. Nothing is hidden (labels and icons stay). On narrower screens the strip still scrolls, now with a fade and a small chevron on each side that has more tabs, and the active tab is scrolled into view on load, on change and on resize, with its neighbour peeking out (also for deep links like `?tab=settings`).
- **Container logs have their own Logs tab** on the application page, right after Deploy, for every role (viewers included). It streams the live output over the existing `/logs` socket with a status (live, ended, not running, no container, disconnected), a choice of initial lines (100/200/500/1000), Reconnect, search, Follow (turning it off pauses scrolling while lines keep arriving), copy and download as `.txt`. The socket only exists while the tab is open. A stopped container shows its last lines with a "No running container" note. The "Container logs (live)" toggle is gone from the Deploy tab, which keeps the deployment history and log. `?tab=logs` (or any other tab) on the page URL opens that tab.
- **Retry provisioning says what it will do** (needs the matching aoox-api). For a database that never became ready the button reads "Retry with a fresh data volume" and the dialog explains that its half-initialised volume is recreated and nothing is lost; otherwise the dialog says the existing data volume is kept and to delete and recreate a database that failed on its very first start. English and Indonesian.
- **The application header shows the image that is running** (needs the matching aoox-api). After a failed deploy of a newer tag the Image line used to show the configured target while the previous version still served. It now shows the deployed image (`currentImage`) and, when the configured target differs, a small "configured: <ref>" note. The project instance cards use the same image. Image references and container names in resource headers now wrap only after `/`, `:`, `@`, `-` or `_` (new `BreakRef`) instead of in the middle of a token such as `0.1.0`. Git applications still show their source (repository and branch).
- Deploy tab: when the newest deployment failed but the previous version is still serving, an alert says so, shows the error and has a "View log" button (needs the matching aoox-api, which keeps such an application `running`).
- The image update check result and the "newer version" hint are shown in the Deployments header (Alert with a Switch and deploy button), laid out for 375 px, light and dark, English and Indonesian.
- Database page: the error banner reads "Provisioning failed: …" (it said "Database creation failed" even when a mount change, a limit removal or a retry caused it), and the header badge follows the row status while it is `error` or `creating` instead of showing the container state; when the container is still running under an `error` row the banner adds a sentence saying so. Project cards and lists already used the row status.
- Database page: when a database is in `error`, the error banner has a "Retry provisioning" button (developer and up, hidden for viewers) with a confirm dialog; the page polls until the status leaves `creating` (needs the matching aoox-api). English and Indonesian texts.
- Mounts tabs (application, database, compose stack) on a phone: each mount is a stacked card with its path, source, type badges and actions (or "Hidden for viewers") instead of a table that scrolled sideways inside its card; from `sm` up the table is unchanged. Same approach as the Open ports tab.
- Webhook tab for viewers: a card with the title and one muted sentence instead of the URL and secret; file mount rows for viewers show an eye-off icon with "Hidden for viewers" where the view button was; Docker disk details gain a dashed box with two copyable commands for the unused anonymous volumes.
- Database page for viewers: the Connection card keeps its two columns without the password and URL rows and shows a one-line note; the Data tab shows the table list with the Structure view and a note (Redis/Valkey: the note alone).
- Docker page: the new "Open ports" tab, with an amber banner above a table (port, reachable from, container, owner badge, link), at 375 px the table scrolls inside its box.
- "Listens on" select under the host port fields (full width under the input; compact 224 px wide inside the inline stack and template editors, without the help line).
- Registry dialogs ("Registry ready", "Password reset"): the label column is wide enough that "Nama pengguna" and "From other machines" stay on one line at 360-375 px while values still truncate; the Indonesian registry texts say "Password" everywhere (the ready dialog and the token field said "Kata sandi").
- Database page: the Resource limits card no longer stretches to the height of the taller Resource alerts card (no empty bordered space under its content).
- New application, new compose stack and new database cards: removed the extra top padding, so top and bottom inner padding are equal (16 px both; was 40 px top, 16 px bottom).
- Registry card rows (address, other machines, password) and the local-only / exposed notices; schedule forms gain one muted line under the frequency field.
- Registry page: the external-registry image prefix hint and the empty-images hint showed `&lt;`/`&gt;` literally (rich text does not decode HTML entities); they now render `<` and `>` through ICU quoting, in English and Indonesian.
- Docker page, Open ports tab: below 640 px each port is a card (port and exposure badge, container and image, owner badge and the open-page button) instead of a table that scrolled sideways.

## [0.1.0-alpha.12] - 2026-10-17

### Fixed

- **Local registry: a leftover `aoox-registry` container is no longer shown as "Running" next to "Enable registry"** (needs the matching aoox-api). When a container exists that aoox has no record of, the page explains it and offers **Replace it** (confirmation dialog; its volumes are kept, a new password is shown once). A record whose container vanished offers **Remove record**. Enabling, replacing, removing and garbage collection are now shown to owners only, matching the API; admins no longer see an **Enable** button that answered 403 (they keep the custom domain, image deletion and external registries).
- **Stale cache refresh after proxy, remote server proxy, remote server, Docker Swarm and instance backup actions.** They revalidated `/settings`, which no longer shows those cards, so the page stayed stale until a manual reload. They now revalidate `/infra/proxy`, `/infra/servers`, `/infra/swarm` and `/infra/backup`. Account, API token and member actions still revalidate `/settings`, where those cards live.
- **Sign-in, setup and invitations now pass the real client IP to the API.** Dashboard calls go from the web server, so the API saw the web container for every user and rate-limited all sign-ins together. `api()` now forwards the incoming `X-Forwarded-For` (set by Traefik on the panel domain) to the API. Opened directly on port 3000 there is no proxy header and nothing is forwarded.

### UI UX Improvement

- **Secondary tokens and token scope chips.** `--secondary` moved from the old zinc hue into the mist family (light and dark), so secondary badges and buttons match the rest, and the remove button on variable scope chips in the API token dialog now has a hover that shows in both themes.
- **Danger zone border and dashboard clock.** Danger zone cards now show their red edge (the card ring was never coloured), and the dashboard clock is left-aligned under the title on phones instead of floating right.
- **Flat look.** The page, the sidebar and cards share one background colour in light and dark and are told apart by borders only; dialogs, menus, popovers and toasts keep their slightly raised colour in dark mode so overlays stay distinct. Card edges now follow the border colour (instead of a 10% foreground ring), the dark border is stronger (15%, was 10%), input borders stay a step stronger than card edges (dark 22%, light slightly darker than the border), and the mobile sidebar sheet keeps a border and a shadow.
- **Backup destination dialog: the "Path-style" switch label reads as one line of text.** The inline code made the label split into three flex columns; the text is now wrapped in a single span. Same fix for the static site "SPA mode" switch label.
- **Page headers are vertically centred.** The Projects, Variables and Dashboard headers (title and description on the left, actions on the right) now share one `PageHeader` component that centres the buttons (or the clock) against the whole title-and-description block instead of top-aligning them; on a phone the actions wrap under the title, left-aligned. The back-arrow headers (audit log and the new application, database and stack pages) centre the arrow against the title block from the `sm` breakpoint and keep it aligned with the title when the text wraps on a phone. The loading skeletons follow the same layout.
- **Panel domain: Remove domain.** An outline **Remove domain** button next to Save & apply (shown while a domain is saved) opens the standard confirmation dialog, which says the dashboard will be reachable on `IP:3000` again after the restart and to reopen it there. Afterwards the card shows where to reopen the dashboard and empties its fields (needs the matching aoox-api). English and Indonesian.
- **Panel domain: "Only allow access through the domain" switch.** A bordered row under the ACME email with the switch, a short explanation and, when it is on, a warning that the IP address stops working if the domain breaks, with the SSH recovery steps. The switch is disabled with a hint until both the dashboard and the API domain are filled in, and "Currently installed" shows whether the ports are open or domain-only. English and Indonesian.
- The Jobs table column "Active" is now **Schedule on** (id: Jadwal aktif) with a hint that it only turns the automatic schedule off and Run still works manually. Jobs without a cron no longer show a switch (it did nothing); the cell shows a dash with a "No schedule" label for screen readers. The switch's accessible label names the job.
- **Variable set values: reveal per row, copy, auto-hide.** "Reveal and edit" is split. Each row of an environment is laid out like the editor's Rows view: the name in a read-only box on the left and the value in a read-only box on the right (dots while masked; the real value replaces them in the same box, selectable; `(empty)` for an empty value), with the boxes at the same widths as the editor so **Edit** swaps in without the columns moving. A **Secret** badge sits inside the name box so every value box starts at the same place, and the note, eye and copy buttons share one right edge (the note slot is kept empty on rows without a note). On a phone the name and the buttons share a line and the value takes the full line below. Each row has an **eye** button (show this value read-only, press again to hide) and a **copy** button (copies the value without showing it; toast "API_ENDPOINT copied"); both are labelled with the variable name and keyboard reachable. The action bar is at the top of the environment, on the line of the variable count: **History**, **Reveal all** and **Edit** on the right (while editing, **Cancel** and **Save** in the same place), with the audit-log note and the countdown in muted text below it; a save error and the 409 **Load latest** button appear right under it. **Reveal all** shows every value in place (secret-flagged values stay masked until their own eye button) and toggles to **Hide values**; **Edit** opens the Rows/Text editor; when every value is already shown (secrets included) it starts with the values shown, otherwise it starts masked, so Edit never exposes a value that was still hidden. One audited reveal fetches the whole environment and is reused by the row buttons, Reveal all and Edit; shown values hide again 60 seconds after the last show (a hint counts down) and the values are dropped from the page then, on a tab switch and when leaving the page, so the next reveal or copy is a new audited reveal. The editor is never interrupted by the timer. Long values wrap inside their value box, which grows to about five lines and then scrolls inside. Viewers still see no value buttons; protected environments keep them for instance owners and admins only. A throttled reveal (30 per minute) says to wait a minute instead of showing the raw API error.
- **Scrollable tab strips show they scroll.** Environment tabs at 375 px and the application and database tabs fade out at an edge that has more tabs and scroll the selected tab fully into view.
- **Illustrated empty states on the Integrations pages, and every illustrated empty state in a dashed card.** Git credentials, Notifications, Backup destinations, Secret manager, DNS providers and SSL certificates now show a picture in the style of the Projects empty state, a title, one line on what the item is for and the page's own add or upload button (same dialog as before) while nothing is configured, instead of a one-line note inside an empty card. A member on Git credentials sees no button and is told to ask an owner or admin. All illustrated empty states (Projects, Variables, the Integrations pages, the dashboard 404, the Deploy tab history) now sit in the same full-width dashed rounded box as the Deploy tab's "No deployments yet", with less vertical padding on a phone; the inbox popover and the full-screen 404 stay unframed. The Registry page uses the same empty state while the local registry is not enabled (stacked image layers, what it is for, the push address, and **Enable registry** with the existing storage choice dialog; members get no button) and on the External tab while no registry is added (**Add registry** opens the existing dialog). Empty-state buttons use the regular button height, like Projects. Every dashed border in the app (these boxes, the plain empty states, the Add variable button in the env editor, variable set placeholders, the Docker disk details and the error page) now uses one stronger dashed colour, a shared `--border-dashed` token (muted text colour at 45% in light, 50% in dark), so the dashes read clearly in both themes. English and Indonesian.
- **"Used by" on a variable set is clearer.** The set header adds which environments are linked (`1 application · no stacks · Linked in staging`), each environment tab shows a link icon with its count when something links it, and an environment nobody links says so by name and lists the linked ones ("No application or stack you can see links development. Linked environments: staging (1 application).").
- **Reverse proxy page is tidier.** One **Proxy on** choice (aoox host or a remote server) sits at the top right of the page and drives every card, instead of separate selects in DNS-01 and Dynamic configuration; the Traefik card follows it too (a remote server's status is read on page load, and an unreachable server shows an alert). The Traefik card lists HTTP/HTTPS port, Let's Encrypt and file provider as label/value rows; a proxy that is not installed shows an illustrated empty state with **Enable proxy** (or a link to Remote servers). **Remove proxy** moved into a **Danger zone** at the bottom and now asks for confirmation. DNS-01 shows the missing ACME email as an amber alert, links "No DNS connection yet" to Integrations → DNS providers and keeps the token note as a footnote. Dynamic configuration has a one-line description with a **Learn more** link to the docs, From preset / New file / Apply again in the header, a short caution and an illustrated empty state. English and Indonesian.

## [0.1.0-alpha.11] - 2026-10-15

### Added

- **Notes on variables** (needs the matching aoox-api). The `#` lines directly above a variable are its note. On a variable set environment, rows that have a note show a note icon before the masked value; hover, click, tap or Enter on the icon shows the note, without revealing values (viewers see notes too, so the editor reminds you not to put secrets in them). In **Reveal and edit**, Rows view shows each note under its variable and the note button adds or edits one; Text view shows them as `#` lines.
- **Leftover containers on the Docker page** (needs the matching aoox-api). The disk strip's Details dialog lists containers left over from projects or apps deleted on older versions (name, kind, state) with a remove button per row for the owner, a one-line explanation, and an **Also remove leftover containers** switch next to the orphan-volume one (off by default; the confirmation names how many are removed). Shown only when there are some.
- **Domain tab warning when another container already routes the host** (needs the matching aoox-api). The domain row names the container and says requests are split between it and this app; when it is a leftover it links to the Docker page. Nothing is blocked.

### Fixed

- **Deleting a project removes its containers** (needs the matching aoox-api). The delete dialog says that applications, databases and compose stacks are removed and their domains stop working, has an **Also delete data** checkbox (unchecked by default: volumes are kept and appear as orphaned under Infrastructure > Docker; checked: volumes are deleted too), and shows the API's error in the dialog instead of an error page when something cannot be removed.
- Editing environment variables in **Rows** view and saving no longer deletes comments. Notes, standalone comments (such as section headers), lines Rows view cannot parse, and blank-line grouping are kept when switching between Rows and Text and when saving. This applies to variable set environments and to the env of applications and stacks.

### UI UX Improvement

- The application and database headers label each fact: `Image: nginx:latest · Container: aoox-app-… [copy] · Port: 8080` (git apps show `Source: <repo>#<branch>` first). The image comes first so it is easy to find, and an image reference without a tag is shown with the `:latest` Docker will use. Facts wrap as a unit on small screens.
- The application header shows the full container name (`aoox-app-<name>`) and the database header shows `aoox-db-<slug>`, each with a small copy button and a tooltip with the address other apps on the same network can use (including the container port). Remote-server and swarm-service apps get their own wording. Viewers see it too.
- The delete project dialog is wider, explains what is removed, and has the **Also delete data** option as a bordered checkbox row; errors show inside the dialog.
- Rows view of the env editor: standalone comments are their own muted rows, notes sit under their variable, and on a phone the note and remove buttons share the line with the variable name so they no longer wrap onto a line of their own.
- The dashboard favicon now uses the round icon of aoox.dev, so both sites show the same mark.
- The leftover-container list in the Docker disk dialog and the domain conflict warning (amber, with an icon, wrapped to a narrow column so the table does not widen) follow the existing dialog and table styles, in light and dark, English and Indonesian, down to 375 px.
- **New database page redesigned.** The engine is chosen from six cards (logo, name, one-line description) in a 3 × 2 grid on the left, with a check mark and a primary border on the selected one; Name, Variant, Version and Host port sit on the right with Create and Cancel under them. The cards are a keyboard radio group (one tab stop, arrow keys and Home/End move and select, visible focus ring). The PostgreSQL variant is a row of chips (Plain, pgvector, PostGIS, TimescaleDB) with the description under it, shown only for PostgreSQL. The Version field stays empty by default; its placeholder and a hint under it show the image and tag the API uses for the chosen engine and variant (for example `pgvector/pgvector:pg16`), and a tag you typed is kept when you switch engines. At 375 px the cards are 2 × 3 above the fields and the buttons are full width. What is submitted, validation, errors and the pending state are unchanged.
- **Database Overview tab tidied up.** Order from the top: metrics, then **Connection** (a titled card with Show password in its header and the database picker inside it), **Admin UI**, then **Resource limits** and **Resource alerts** side by side with equal height (stacked on narrow screens; the limit fields now span the column and show the current limit), and a **Danger zone** at the bottom with **Delete database** (same dialog, keep or delete the data). Viewers see the same information as before and no Danger zone. The resource alerts card puts its fields in two columns whenever the card is narrow, so the application Monitor tab looks as before.

## [0.1.0-alpha.10] - 2026-10-13

### Breaking changes

- **Requires aoox-api 0.1.0-alpha.10.** Project environments no longer exist: the Environments section of the project page and the environment select on applications and stacks are replaced by **Variables** (variable sets) and per-application/stack **Variable sets** links. Update the panel API and dashboard together, and the CLI as well.
- API tokens are limited with `variableScopes` entries instead of environment names.
- Protected environments can only be revealed and edited by instance owners and admins.

### Added

- **Variables: shared variable sets.** A new **Variables** item in the sidebar (Platform group) lists the variable sets you can see: name, slug, description, which projects they are shared with, their environments with variable counts, how many applications and stacks use them, and your access. Instance owners and admins create sets with **New set** (name, optional slug, description, shared with all projects or with selected ones; a new set starts with development, staging and production).
- **Set page** (`/variables/<id>`): one tab per environment with the editor that used to live on the project page: reveal and edit (audited), secret flags, version history with **Show values** per version and restore, and compare/promote between environments of the set. Each environment lists the applications and stacks that link it (with their project and link position). Instance owners and admins also get the Details card (name, description; the slug is fixed), the **Sharing** card (all projects or selected ones; the API's message naming the linked applications is shown when a project would lose access), add/delete environment (a new one can be marked protected) and a Danger zone row to delete the set permanently.
- **Variable set links on applications and stacks.** The application's Environment tab and the stack's Settings tab have a **Variable sets** card: an ordered list of set environments (add from the sets shared with the project, move up/down, unlink, Save). Each link shows its variable names; names overridden by a later link or by the own env are struck through with a one-line hint, and one line explains the merge order. Linking or unlinking a protected environment is offered to project admins only (the API's 403/400 messages are shown as well).
- The create forms for applications and compose stacks have an optional **Variable sets** picker (the same ordered list); the template deploy dialog has one optional set environment select for the chosen project. They send `variableSetLinks`.
- **Project page: "Variable sets" card** in the right column: the sets shared with the project, their environments and which of its applications and stacks link each one, with a link to the set page.
- **API tokens: limit to variable environments.** The token form takes scope entries `set-slug/environment`, `set-slug/*` or `*/environment` (checked like the API, at most 20); the token list shows a `vars: …` badge.
- Audit log wording (English and Indonesian) for every variable set route and for changing the links of an application or stack.

### Changed

- References in help texts now read `${{vars.KEY}}` (was `${{project.KEY}}`).

### Removed

- **Project environments.** The Environments section of the project page, the Project environment select of applications and stacks (create forms and Settings), the old `environments` token restriction and the audit log wording of the removed `/projects/:id/environments` routes. Their data lives in variable sets now (see aoox-api).

### UI UX Improvement

- **Docker disk moved into the Docker page.** With the host selected, a compact strip under the title shows Docker usage and what can be freed, with **Details** (breakdown, orphan volumes, cleanup options, last report) and **Clean now** (owner, now with a confirmation); the separate Infrastructure page and its sidebar item are gone, and `/infra/disk` redirects to `/infra/docker`.
- **Instance backup page.** The card now explains that it backs up the aoox panel itself (an "Included / Not included" block and a warning to keep `ENCRYPTION_KEY`/`JWT_SECRET` and use the same version), "Restore from file" and "Back up now" sit right-aligned at the bottom, and the schedule moved into its own **Schedule** card in a right column (stacked on small screens).
- **aoox update card.** The "Check for updates" and "Apply update" buttons now sit right-aligned under the image list (Apply update rightmost), with the check error line right-aligned beneath them.
- **Deploy stepper icons on one line.** The step icons now align with the first line of their label, so "Done" (which has no duration under it) sits level with the other steps.
- **Panel domain card.** "Save & apply" sits right-aligned, and the currently installed addresses are shown in a bordered block with one labelled row each for the dashboard and API URL (monospace links that truncate instead of running together on small screens).
- **Variables list and set page.** Set cards in a responsive grid (name, mono slug, sharing line with a globe or folder icon, environment badges with a lock for protected ones, usage and your role in the footer) and an illustrated empty state; the set page follows the project page layout (environments on the left, Details, Sharing and Danger zone on the right).
- **Saving over a newer edit is easier to recover from.** When an environment changed since you revealed it, the error box in the editor has a **Load latest** button that loads the current text instead of asking you to cancel and reveal again.
- **Link editor rows.** Numbered rows with icon-only move up/down and unlink buttons (with labels for screen readers), variable names as mono chips, and the add select grouped by set with the key count per environment.
- **API token card.** Creating a token moved into a **Create token** dialog (grouped fields with one-line hints, scrolling body with the buttons always visible, the one-time token shown as a second step); the card is now a clean list, and revoking asks for confirmation.

## [0.1.0-alpha.9] - 2026-10-13

### Added

- **API tokens can be limited to environments.** The token form has a "Limit to environments (optional)" row: chips for development, staging and production, plus a field to add another name; the token list shows an `env: …` badge with the names. With a restriction the token can only reveal or change the variables of those environments (the API answers 403 for others); a read-only token may still read variables.
- **The environment editor saves against the version it read.** Reveal now keeps the `updatedAt` it received and the save sends it back, so a save over someone else's newer edit (the CLI, another tab) is refused with the API's message instead of overwriting it.
- Project export "With database passwords" now also includes the environment variables (they are no longer always exported).
- Audit log entries for adding, editing, revealing and deleting environments.

- **Warning when the image listens on another port.** If the image declares `EXPOSE` ports and the Container port is none of them, the Settings tab (above the port field) and the Domains tab (above the table) show an amber alert explaining the likely "Bad Gateway". Developers and owners get a one-click "Use port N" button when the image exposes exactly one port; viewers only see the warning.

### UI UX Improvement

- **One overview card on the dashboard.** The three tinted project cards and the separate Host card are now a single Overview card: the host summary in the header with a status dot, one row of cells split by hairlines (projects with active/inactive counts, aoox containers, memory, CPU; 4 across, 2×2 or stacked by the card's width) and the Docker disk meter as its footer, in solid steps that read in light mode too. Members, and owners/admins when Docker cannot be reached, see total, active and inactive projects as three cells (with a "Host data unavailable" note for owners/admins) instead of an empty Host area.
- **Project settings column scrolls with the page.** The Settings, Members and Danger zone column on the project page was sticky and slid under the top bar when scrolling; it now scrolls normally.
- **Environment tab: note in an alert, delete as a Danger zone row.** The "changes apply on the next deploy" note is now an info alert, and Delete moved from the action row to a red "Delete this environment" row at the bottom of the tab (shared `DangerZoneItem`, also used by the Danger zone cards), so the action row only has the note, History and Reveal and edit.

- **Environment card actions and editor.** Under the variable list the note, History and Reveal and edit are right-aligned with Reveal and edit rightmost (the note wraps above the buttons on a phone); in the editor, Add variable is a full-width dashed button (also in the application and stack env editors), and the two explanatory lines sit in one info alert.
- **Theme switch in the user menu.** The menu at the foot of the sidebar has a Theme submenu (Light, Dark, System) below Language.
- **Environment history.** Each environment has a **History** button: a list of every change with who made it (dashboard or API token), when, and which variable names were added, changed or removed. **Restore this version** (behind a confirm step) writes the old content as a new version, so nothing is lost; it follows the editing rule (a protected environment needs a project admin).
- **Compare and promote environments.** A **Compare** button next to Add environment compares two environments variable by variable (names only) and lets you select variables to copy from one into the other, with a confirm step that names the variables and the target.
- **Secret switch per variable.** The environment editor has a Secret switch on every row; secret variables are always masked in deployment logs, and the list shows a Secret badge.
- **History, Compare and Secret controls are laid out for narrow screens.** The environment card header wraps Compare and Add environment under the description on a phone; the history and compare dialogs scroll their lists inside the dialog; with the Secret switch the editor rows put the key on its own line below 640 px and keep value, switch and delete on the next one.

- **The Environment select of applications and stacks follows the protection rule.** For anyone who is not a project admin the protected environments (with the lock) are disabled, new resources start in `development` instead of `production`, and an application or stack already linked to a protected environment cannot be moved away from it (only its own option stays selectable); a one-line note explains why. Admins see no change.
- **Token rows wrap on narrow screens.** The name no longer collapses to one letter when a token has several badges (read-only, projects, environments): the badges move to a second line.
- **Tab strips show the active tab on narrow screens.** A strip that opens on a tab near its end (the project's `production` environment) scrolls it into view on load instead of leaving it cut off at the edge.

- **Project environments.** The project page has an **Environments** section (replacing the "Shared environment" field of the Settings card) with one tab per environment (development, staging, production, and any you add). Each tab lists the variable names with masked values; **Reveal and edit** opens the values in the usual rows/text editor and is recorded in the audit log. `production` shows a **Protected** badge: only project admins can reveal or edit it (developers see a short explanation, viewers see names and counts only). Developers can add environments, project admins can delete them (not production, and not one that is still used; the dialog names the applications). Applications and compose stacks have a **Project environment** select (production for project admins, an unprotected environment for others) in Settings and in the create forms; switching to an environment that lacks a `${{project.KEY}}` the app uses is refused with the API's message. Changes apply on the next deploy.
- **Exposed-port alert.** Compact amber alert (`exposed-port-alert.tsx`) shared by the Settings and Domains tabs, in English and Indonesian.
- **Ready-made image form in one column.** Credentials now sit under the Image field and its "Choose from registry" button instead of beside them, followed by Auto update.
- **Update overlay.** While an update is applied, a full-screen overlay shows the versions (from → to), three steps (downloading, restarting, panel back), an elapsed timer, and a note that the panel is unavailable for about a minute while deployed applications keep running. An unreachable panel is shown as "Waiting for the panel to come back…", after 2 minutes there is a Reload now button and the `aoox update panel` hint, and after 5 minutes a failure state with the container log commands. After the reload a toast says "aoox updated to vX" with a link to the changelog.

### Fixed

- **Update aoox no longer freezes after "Apply update".** The page used to poll through a server action, which stops existing once the web container is replaced by the new version, so it kept "waiting" until the 5-minute timeout. It now polls the public `/.well-known/aoox.json` and the API's `GET /` with plain requests and reloads by itself as soon as both report the new version.

- **The update overlay works from any dashboard address.** The API version is now asked through the same-origin route `/api/panel-version` (the web server calls the API's `GET /` internally) instead of from the browser, which the API's CORS refused when the dashboard was opened from an address other than `WEB_ORIGIN`, such as the server IP after a panel domain is set; the overlay then ended in "not back after 5 minutes" although the update had worked.
- **New application with a Domain: field errors show under their field.** With the Domain access option, a missing name or git URL used to appear as one message under the Hostname field; they now show under Name and Git repository like the other access options, with a "Check the form fields" toast.
- **Unknown dashboard addresses show the illustrated not-found page** instead of the bare default 404; signed-in visitors see it inside the dashboard (breadcrumb "Page not found"), and anything outside the dashboard falls back to the same page full-screen.

## [0.1.0-alpha.8] - 2026-10-12

### Added

- **Edit your name and email.** The Account card shows your name and email with an Edit profile dialog; the current password field appears only when the email changes. Owners get an edit (pencil) action on each non-owner row of the Team card. Both refresh the session so the sidebar shows the new name immediately.

- **CLI sign-in help.** The dialog that shows a new API token now also shows a copy-ready `aoox login --url <dashboard address> --token <token>` line with a copy button, and a hint to install or update the CLI (`aoox update`, or `npm i -g @hideandseeklab/aoox` for a first install). The dashboard also serves a small public discovery document at `/.well-known/aoox.json` (`apiUrl`, `webUrl`, `version`; nothing secret) so the CLI only needs the dashboard address and finds the API itself.

### Fixed

- Detail pages no longer trigger 404 prefetches of `/applications`, `/databases` and `/compose`: the breadcrumb shown before a page publishes its own crumbs no longer links to these folders, which have no page.

### UI UX Improvement

- **Integrations have their own sidebar group.** Git credentials, Notifications, Backup destinations, Secret manager, DNS providers and SSL certificates moved out of the Settings → Integrations tab into a new **Integrations** group above Settings, one page each (`/integrations/git`, `/notifications`, `/backup-destinations`, `/secrets`, `/dns`, `/certificates`) with a title, description and breadcrumb, and they are listed in the command palette. Same access as before: every member can see Git credentials, the rest is owner/admin only. Settings keeps Account and Team, and `/settings?tab=integrations` redirects to `/integrations/git`. Help texts that pointed to Settings now name the new location.
- **Settings → Account tidier.** The API token form's Read-only switch row is 28 px like the fields beside it, so it lines up with them, and the two-factor section is separated from the password form by a divider with its Enable/Disable button aligned right.
- **Template logos keep their colours in dark mode.** Only the near-black marks (Directus, Ghost, Umami, Vaultwarden) are inverted; coloured logos such as WordPress, Grafana or Gitea are no longer turned into their negative.
- **Template card buttons on the right.** The footer buttons are right-aligned with Deploy last (website, docs, Deploy), and each has a tooltip saying what it does; a disabled Deploy explains that a project is needed first.
- **Smaller terminal text.** The host Terminal and the application Console use 12 px text like the log viewer (was 13 px) with a tighter line height, so the text and the block cursor are in proportion with the rest of the page.
- **Delete moved to a Danger zone.** On the application page the Delete button left the header for a red-tinted **Danger zone** card at the bottom of the Settings tab; on the project page it moved to a Danger zone under the Members card (admins only, as before). Both use the new shared `DangerZone` component.
- **Terminal access menu.** The Infrastructure entry for the terminal's SSH settings is now called **Terminal access** (Indonesian: Akses terminal), so the sidebar no longer shows two items named "Terminal".
- **Project page uses the resource header card.** The project title sits in the same header card as applications, databases and stacks (back button, icon tile, a line with the number of applications, stacks and databases and the creation date, Export on the right). The page no longer scrolls sideways at 375 px when a stack shows a long repository address.
- The S3 hint in the "Enable local registry" dialog and the localhost note in the "Registry ready" dialog are shown as info alerts.

- **Header card on application, database and compose pages.** The title, status badges, a line of short facts (source, container or slug, host port) and the Deploy, Stop/Start and Delete buttons now sit in one rounded card above the tab strip, replacing the separate title row and the status line that used to sit under the tabs. Viewers see a Read only badge instead of the buttons, as before.
- **Section headers.** The Deploy, Domains, Mounts, Jobs and compose History tabs open with a title, a count and a short hint; the environment Save button moved up next to its title.
- **Tables and "+ Add" dialogs on list tabs.** Domains, Mounts, Jobs, the volume and database backup lists and the compose History are now tables (small uppercase column titles, hairline row dividers, monospace for hosts, paths, cron and sizes, status badges, and icon-only actions with a tooltip in the last column). The add forms for domains, mounts and jobs moved into a dialog opened by a **+ Add** button at the right of the section header; errors show inside the dialog, which closes on success. File mounts open their contents in a dialog (editable for developers, read-only for viewers) instead of an inline editor. On a phone the table scrolls sideways inside its own box instead of the page. Viewers see no Add button or write actions.

- **One tab style with icons.** Every tab strip (application, database, compose stack, registry, settings, Docker, and the small Access switches in forms) now has an icon next to each label, no background, and a 2px accent underline under the active tab that sits on a full-width bottom border.
- **Select menus open beside their field.** Every select dropdown opens below its trigger (or above it when there is no room) and is as wide as the field, instead of covering the field. `npm run check:ui` enforces `position="popper"` on every `SelectContent`.
- **Docker Swarm page breathes.** The card is split into "Nodes" and "Add a node" sections with headings and more space between them, node rows have more padding, the join commands sit in roomier rows, and the leave action sits on its own footer line. The Worker and Manager copy buttons have the same width and their labels are translated, and the add-node hint now says that applications can run on other nodes (applications with mounts stay on the host; built images need a registry every node can reach).

## [0.1.0-alpha.7] - 2026-10-12

### Added

- **Resource alerts card.** The application Monitor tab (below the HTTP monitor) and the database Overview tab have a "Resource alerts" card with a switch, a threshold (percent) and a duration (minutes) for CPU and for memory, the current state (normal, checking, alerting) and the last reading. Developers and up edit (switches save at once, the selects with Save); viewers see it read-only. The new "CPU or memory alert" event can be switched on per notification channel, and the bell shows these alerts in the active language. Texts live in the new `alerts` message namespace. Needs the matching API (`GET`/`PUT /applications/:id/alerts`, `/databases/:id/alerts`).
- **Multi-language support (English and Bahasa Indonesia).** The whole dashboard now speaks two languages (`next-intl`, no URL prefix): every screen, dialog, toast and form message is translated, including projects, applications, stacks, databases, the dashboard, Settings, Infrastructure, Docker, Registry, Terminal, Templates and the sign-in, setup and invite pages. The language lives in a cookie (English by default, also when the cookie is missing or unknown), `<html lang>` follows it, and it is chosen from the user menu. Dates, times, relative times and numbers follow the active language instead of a hardcoded Indonesian format. Text that comes from the API (error messages, notification and audit-log event titles, template catalog texts) is shown as received. Messages live in `messages/<language>/<area>.json` and `npm run check:i18n` fails when the two languages differ (it also parses every message as ICU and compares the arguments, ignoring words inside select/plural branches).
- **Deploy stepper.** The Deploy tab shows the steps of the selected deployment (Queued → Build → Push → Start → Done; image sources Queued → Pull → Start; rollbacks and config changes Queued → Start; Push is skipped on remote servers) with the time each step took. It follows a running deployment live, and a failure marks the step that failed. Old deployments without step times show no durations.
- **Notification bell.** A bell in the top bar shows the number of unread notifications (refreshed every 30 s while the tab is visible and on navigation). The menu lists recent events with a level icon, relative time and a link to the resource, and "Mark all as read".
- **Notifications follow the language.** Inbox titles and summaries are now composed in the active language from the structured facts the API sends (`params`), for every event type: deployments, backups, jobs, container, stack, server and HTTP down/recovered, disk, certificates, DNS and application errors. Events recorded before that, and event types the web does not know yet, keep the English text from the API; system error messages stay as received. Notifications sent to Telegram, Slack, email and webhooks are unchanged.
- **Getting-started checklist** on the dashboard for the owner: registry, proxy, panel domain (optional), first project and first running resource, each with a button to the right page; it disappears when the required steps are done, or with "Hide".

- **Docker page (Docker, in the Platform group of the sidebar).** Pick the host or a remote server, then browse containers, images, volumes and networks (search box on each,
  the choice lives in the URL). Containers aoox owns (panel, proxy, registry, applications, databases, stacks) carry a badge and a link to their own page and
  get no stop/restart/remove here; other containers can show their log tail and be started, stopped, restarted or removed (owner, with a confirmation and
  an optional "force" for running ones). Images no container uses can be removed (the owner) unless they are still needed for rollback, by an application or preview, or belong to aoox's local registry (badged "protected"); dangling ones are cleaned up in one click after a confirmation that says it covers every dangling image on that server, with an estimated count and size; volumes and networks are
  read-only with size, users and an "orphan" marker. Audit log entries read in Indonesian.
- **"Authorize automatically" for the terminal's SSH key.** The owner can let the panel add its SSH key to the host user's `~/.ssh/authorized_keys` instead of running the manual command: a button in Infrastructure, Terminal (above the command, which stays as the fallback) and in the connection error notice on the Terminal page, behind a confirmation dialog that names the user. On success with a verified login the toast says "Terminal ready" and the terminal reconnects; otherwise the API's message is shown and the manual command stays visible. The audit log reads "Authorize terminal SSH key" for it. Needs the matching API (`POST /terminal/authorize`, `canAutoAuthorize` in the terminal status).

- **Proxy dynamic configuration (Infrastructure > Reverse proxy).** A "Dynamic configuration" card lists the Traefik config files of the host or a
  remote server (`?server=`): enable/disable, a YAML editor that shows Traefik's rejection verbatim (the previous version is restored), delete with
  a confirmation, "From preset" (basic auth, security headers, rate limit, IP allowlist, www redirect) and "Apply again". The owner writes, admins
  read. A proxy from an older aoox asks for confirmation before it is recreated once. Audit log entries read in Indonesian.
- **Domain tab: middlewares.** Each domain shows its Traefik middlewares and, for developers and up, an "Manage" dialog to pick them (the order they are
  switched on is the order they run).

### Fixed

- **"Cannot reach the server" after a save that worked.** Saving "SSH Terminal" (and the other sections) in Infrastructure, Environment showed that toast although the change was applied: the API answers `202 Accepted` with an empty body, and the web's API helper tried to parse the empty body as JSON. The helper now treats an empty successful response as "no data" (a non-empty body that is not valid JSON still fails, and error responses are unchanged). The same applied to "Apply update", which only worked because the page treats a network error as "the panel is restarting".
- **Compose environment hint lost its database list.** On a stack whose project has databases, the hint under the environment editor used a plain `{databases}` placeholder for what is a rich element, so React logged "Functions are not valid as a React child" and the list of `${{database.<slug>.url}}` references was missing. The message now uses a `<databases></databases>` tag, like the application environment hint.
- **Log connection error showed a raw key.** When the logs socket could not connect, the message looked up `applications.logs.connectFailed`, which does not exist (the text lives under `deploy.logs`), so the dev overlay reported a missing message and the user saw the key instead of the sentence.
- **Last hardcoded Indonesian texts.** The log connection error, the backup and export download errors, and the chart's empty-state label now follow the selected language.

### UI UX Improvement

- **DNS provider connections (Settings, Integrations).** A "DNS provider" card adds, tests and deletes Cloudflare API tokens (write-only; a test shows the zones the token can see).
- **DNS record and certificate mode per domain (application Domains tab).** The add-domain form and each domain row can attach a DNS connection (with the proxied and overwrite options), show the last sync result with a sync button, and pick the certificate mode (automatic, DNS-01 per host, DNS-01 wildcard) when the proxy has DNS-01. A DNS problem shows as a warning; the domain is still added.
- **DNS-01 certificates card (Infrastructure, Reverse proxy).** Enables or disables DNS-01 for the aoox host or a remote server proxy, asks before recreating a running proxy and lists what depends on it. The Webhook tab previews card has a switch for one wildcard certificate for previews. English and Bahasa Indonesia in the new `dns` namespace.

- **Maintenance mode in Settings.** A new "Maintenance mode" card at the top of an application's Settings tab: an Enabled switch (publishes at once) and a plain-text page message (up to 280 characters, saved with its own button, empty = the default text). Viewers see the state and the text without the controls. The application header shows a "Maintenance" badge while it is on. Copy in English and Indonesian.

- **Domains tab is read-only for viewers.** Project viewers no longer see the add-domain form (with its DNS and HTTPS hints) or the delete button on each domain; the API already refused both with 403. The DNS check button stays. The Indonesian DNS error badge now reads "DNS gagal". The same goes for the page headers: viewers no longer see Deploy and Stop/Start on an application, or Stop/Start and "Delete database" on a database; the database header shows the same "Read only" badge as the application header. Compose stacks follow suit: viewers see a "Read only" badge instead of Deploy, Stop/Start and Delete.
- **Every project page is read-only for viewers.** Viewers no longer see controls that can only fail with 403: rollback and "Check image update" on the deploy panel, mounts (add, remove, edit file), volume backups (back up, restore, delete, schedule), jobs (new job form, run, delete, active switch), webhook rotate/regenerate, database backups and resource limits, the data browser query box (shown disabled with a note, since the API rejects queries from viewers), compose mounts, access, resource limits and webhook, and project settings. Settings forms (application, compose stack, project) show their values in a disabled form without the Save button. Developers see exactly what they saw before.

- **Resource alerts card lines up with the HTTP monitor.** Its threshold and duration selects use the same four-column grid as the HTTP monitor card above it (two columns at 375 px), and they show their value in the first server render instead of appearing empty until the page hydrates.

- **Indonesian covers the whole dashboard.** The template catalog (descriptions, variable labels and hints, service labels; product names stay as they are), the proxy config presets and the remaining labels that were still English in both languages (for example New project, New application, active, Resource usage, Restore, Settings and status words) now have Bahasa Indonesia translations. Template and preset texts come from the API by their stable id, so a template or preset added later still shows the API text in English until it is translated.

- **Language picker.** The user menu at the foot of the sidebar has a "Language" submenu (English / Bahasa Indonesia); choosing one switches the interface at once and is remembered in this browser.
- **Deploy progress, notifications and first steps are visible.** A deploy now shows a stepper with per-step durations instead of one status word, the top bar has a notification bell with an unread badge (the menu stays inside a 375 px screen), and a new owner sees a short progress checklist on the dashboard. The animated spinner on the active step only runs when the system does not ask for reduced motion.
- **One status language, resource logos and empty states.** Lists and cards show status as a small dot plus the status text (lime = running, amber = in transition and pulsing, red = failed, grey = anything else) in the project's cards and the application, database and stack cards; the Docker containers tab uses the same dot. The detail pages keep their status badges. Database engines show their logo (PostgreSQL, MySQL, MariaDB, Redis, MongoDB; pgvector, PostGIS and TimescaleDB are PostgreSQL; Valkey a generic database glyph) and applications show where they come from (GitHub, GitLab, Bitbucket or plain git, Docker Hub, GitHub for ghcr.io, a generic package for other registries) on the cards and in the page titles; the glyphs are drawn in the text colour. Empty lists (projects, applications, stacks, databases, domains, jobs, mounts, API tokens, backups, notifications, servers, certificates, registries, audit log, the Docker tabs and others) share one look: an icon, one sentence and, when you can act on it, one button. Numbers that update or sit in columns use tabular figures. Tab changes and list rows get a light 150–200 ms transition, only when the system does not ask for reduced motion.
- **Log viewer.** Deployment logs (live and history), the live container log, stack action logs, job output, preview logs and the Docker log dialog share one viewer: ANSI colours (other escape sequences are dropped and nothing is ever rendered as HTML), line numbers, search with highlights and next/previous (Enter / Shift+Enter), "Follow" (follows the newest line and lets go as soon as you scroll up), wrap toggle and copy all. Only the last 2000 lines are drawn until you ask for older ones, so long logs stay smooth. It is dark in both themes, like the logs already were.
- **Command palette (Ctrl+K / Cmd+K).** A "Search…" button in the top bar (icon only on phones) and the shortcut open a quick-jump dialog: every page the sidebar shows to you (same list and role rules, now defined once in `nav-items.ts`), your projects with their applications, databases and stacks (status dot, engine logo, project name as secondary text; read once, the first time it opens, and limited to what you may see), and theme switches (light, dark, system). Type to filter, ↑/↓ to move, Enter to open, Esc to close; focus goes back to where it was. The shortcut stays out of the way inside text areas, the terminal/console and other editors. It never changes anything on the server.
- **Metric charts.** The charts under the metric tiles (application, database, stack, project), the host CPU/RAM/storage charts on the dashboard and the HTTP monitor's latency chart are smooth area charts with a faint fade from the accent colour, a tooltip with value and time while hovering or touching, and a minimal axis (the top of the scale and the first and last time).
- **Removing an image says what goes with it.** The confirmation in the Docker page's Image tab now explains that removal is per image ID, so every tag of that image disappears from the server, and lists all of its tags (monospace, one per line, scrolling after about eight); an image without a tag shows its short ID and says so. The data was already in the image list, so the API is unchanged; protection, actions and the other dialogs are untouched.
- **Docker page layout.** "Docker" moved from the Infrastructure group to the Platform group of the sidebar (between Registry and Terminal, shown to owners and admins only like the Terminal item; the address is still `/infra/docker`, the breadcrumb now reads Dashboard, Docker, and "Docker disk" and "Docker Swarm" stay under Infrastructure). The picker is labelled "Server" with "Host (aoox machine)" as its first choice. In the container table the state became a small round marker in its own first column (lime while running, muted otherwise, with the real state as its tooltip and for screen readers), "Status" holds only Docker's status text, and a new "Managed by aoox" column names what aoox container it is (aoox panel, Proxy, Registry, Application, Database, Database admin, Stack, Build, Job, Backup) with a tooltip saying it is managed from its own page; the images table got the same column for its "aoox image" and "protected" markers. The state dot sits exactly in the middle of its own column (16 px to the table edge and 16 px to the container name, also at phone width). The toolbar is one row: Server picker, the tabs, and the search box at the right edge (it drops onto its own full-width row on a narrow screen); the search text starts empty on each tab. Contents, actions and the guards behind them are unchanged.
- **Terminal SSH help text.** When the terminal cannot reach the host, the error notice now adds a short explanation of "SSH authentication failed": the authorization command has to run on the host as the same user as the User field in Environment, and root login is often refused by sshd on cloud VPS, so on Ubuntu set User to your login user (usually `ubuntu`). The User field in Infrastructure, Environment has a one-line note saying the same. Text only; no protocol or behaviour change.

- **Settings cards follow the content width.** In Settings, the Account and Integrations tabs lay their cards out in two columns only when the content area is wide enough (it used to depend on the screen width, which squeezed both cards to about 350 px between 1024 and 1280 px), and a card left alone on the last row, such as Sertifikat SSL, or the only card a member sees under Integrations, now spans the full width instead of leaving half the row empty. Contents, roles and the tab and sidebar navigation are unchanged.

- **Application and compose detail pages: status line under the tabs.** The status badges (state, server, swarm service for applications; state and `compose` for stacks) and the source line moved from the page header to a status line right under the tab list, so they stay visible on every tab. The Deploy and Stop/Start buttons moved there too (the application's "Delete" or "Read only" badge and the stack's Delete with its confirmation dialog as well), with their error message beside them; Deploy still opens the new deployment's log in the Deploy tab. "Check image update" and "Container logs (live)" stay in the Deploy tab. The stack page now keeps its live state in one place (`ComposeLiveProvider`), so the badge and buttons in the status line change as soon as a deploy, stop or start finishes. Nothing was added or removed; checked by comparing every text and control before and after for an owner and a project viewer.

- **Icons in the statistic cards.** The dashboard cards (projects, active, inactive, and the Host boxes) and the CPU/Memori/Jaringan tiles on the application, database, compose and project pages now show a small icon chip before the label (an optional `icon` of the shared `StatCard`, using the existing text colours).

- **Database detail page: status line and one wide connection card.** The status badge and the "engine version · slug" line moved from the page header to a status line right under the tabs (so they stay visible on every tab), with the Start/Stop button (and its error message) on the right of that line instead of the Overview toolbar. "Internal connection" and "External connection" are now two columns of one full-width card (stacked at 375 px) built from the shared `DetailList`, which replaced the private `Row`; every row, value, mask, copy button and note is the same. "Show password" and "Delete database" stay where they were. The dashboard needed no further change after the shared statistic card. Checked by comparing all text and controls before and after for an owner and for a project viewer.

- **Sidebar logo removed.** The header of the sidebar shows only the "aoox" name and the version line, left-aligned with the menu icons in the same 48 px button; the logo tile is gone (this supersedes the full-bleed logo in 0.1.0-alpha.6) and the `BrandLogo` component was deleted. The site favicon is unchanged. In the collapsed icon rail the header is hidden, since there is no mark to fit the 32 px rail; the sidebar toggle stays in the top bar.

- **One statistic block, one activity list.** The three look-alike statistic blocks (dashboard KPI cards, the boxes inside the Host card, and the CPU/Memori/Jaringan tiles on the application, database, compose and project pages) are now one `StatCard` component with three sizes, and the two copies of the sparkline became one `StatSparkline`; the Recent activity rows became `ActivityList`. The rendered result is unchanged, checked by comparing the page markup before and after. New `DetailList` (label/value rows) and `StatusStrip` (status line with actions) are added for the detail pages and are not used by any page yet.

- **Sidebar: user menu at the bottom, active marker on the start edge.** The signed-in user's menu moved from the top bar to the foot of the sidebar with exactly the same contents (name, email, Profile, Sign out). In icon mode it shows just the avatar (the name is the tooltip) and opens beside the rail; in the mobile drawer and expanded sidebar it opens above the button. The top bar keeps the sidebar toggle and the breadcrumb. The active menu item gets a 2 px marker on its start edge in the existing sidebar accent colour (a pseudo-element in `globals.css`, so the focus ring is untouched). The "Update available" button stays above the user menu and only shows for the owner as before; menu items hidden for some roles stay hidden. No routes, labels or information changed.

## [0.1.0-alpha.6] - 2026-10-05

### Added

- **Custom SSL certificates for application domains.** Settings → Integrations has a "SSL certificates" card (owner/admin): upload a certificate (PEM, with its chain) and its private key by pasting or picking the files, see each certificate's names, issuer, expiry (green, amber under 14 days, red when expired) and how many domains use it, replace its content with "Update" (e.g. after a renewal) or delete it (refused while a domain uses it). The private key is write-only: it is sent once, never shown again and wiped from the form afterwards. In an application's Domain tab every https domain shows its certificate and (developer and up) can switch between "Automatic (Let's Encrypt)" and an uploaded certificate that covers the host; the add-domain form has the same choice, and a certificate that is close to or past its expiry is flagged. Needs the matching API (`/certificates`, `PATCH /applications/:id/domains/:domainId`).

- **Recent activity on the dashboard (owner/admin).** A new "Recent activity" card at the bottom of the dashboard lists the 10 latest audit-log entries: time, who, a readable action ("Deploy application", "Delete database"; the raw route when an action has no label), a soft green/amber/red status and how it was done (session, API token, webhook). It refreshes every 30 seconds while the tab is visible, shows an empty state, and shows a small error inside the card if loading fails. "View all" opens the Audit log. Other roles do not get the card at all. Request bodies and params are never shown here; the action labels are shared with the Audit log page code (`audit-log.format.ts`).

- **Admin UI card on the database page** (Overview tab): install a web admin tool for the database (the list comes from the API and depends on the engine) as its own container. The install dialog picks the tool (each shows whether it signs in with the database login or a generated password) and the access, either a domain (hostname, HTTPS switch) or an IP and host port, validated before sending. The installed card shows the tool, a status badge (creating refreshes every 3 s until it settles, errors show the message), the URL opening in a new tab, "Show credentials" which fetches the generated login on demand (tools using the database login point to the Credentials card instead), and "Remove Admin UI" with a confirmation. Developers and up manage it; viewers only see status and URL. Install is disabled while the database is not running. New `database-companion.tsx` and `src/features/database-companion/`.

- **New one-click template: Excalidraw** (the 15th). The Templates page lists it automatically from the API catalog, with its logo and a "Whiteboard" service you can give a domain. It is a static client with no database or variables, so the deploy dialog only asks for the project, name and domain; live collaboration is not included.

### Fixed

- **Audit log texts for certificates.** The dashboard's Recent activity and the Audit log show "Upload SSL certificate", "Update SSL certificate", "Delete SSL certificate" and "Change domain certificate" instead of the raw routes; every route the API records now has a readable text (checked against all POST/PUT/PATCH/DELETE routes).
- **Admin UI card hint.** For Adminer and phpMyAdmin it told you to sign in with the credentials "from the Credentials card", which does not exist; it now points to the Internal connection card and its Show password button.

### UI UX Improvement

- The application Environment tab's "Environment" and "Secret source" cards span the full content width (they were capped at 672 px); descriptions keep a readable line length, the secret-source fields sit in one row on wide screens and stack at 375 px. The Settings, Domain and Webhook tabs are full width too: on a wide screen the settings form lays its cards out in two columns (source and image/repo details on the left, network and resources on the right) and stays one column at 375 px and on the narrow create page; the add-domain form keeps a readable width.

- The Admin UI card uses the usual card, dialog and field sizes (12 px text, 28 px controls) and stacks cleanly at 375 px; the tool and access choices are full-width selectable cards.

- **Sidebar logo is full-bleed.** The mark was a small dark `$` tile inside a ringed box (a white hairline in dark mode), so it looked off-centre and too small next to the "aoox" and version text. `BrandLogo` now crops the same artwork to the glyph's own margins (the `$` is centred on the 64 grid; the favicon keeps its wider margin for the circle crop), fills the whole 32 px square, has no ring or padding, and uses `rounded-lg` (follows `--radius`). The logo is only used in the sidebar header, in expanded and icon mode. The header button drops its padding so the mark now spans the full 48 px button height (it was a 32 px tile that blended into the dark sidebar and read as a bare `$` at the edge); in icon mode it stays 32 px.

- **Normal text is small everywhere, set once.** Card details, lists, rows, helper and error text had drifted to `text-sm`/16 px next to the 12 px fields and buttons (most visible in the Registry lokal card, the image list, Settings → Infrastructure and the application/database/compose pages). The scale is now defined in the theme (`globals.css`, rem untouched): `text-base` and `text-xs` are 12 px, `text-sm` is 13 px and means section/card/dialog titles (with `font-medium`), page titles stay `text-lg`, stat numbers `text-2xl`. `<body>` uses `text-base`, so unstyled text no longer falls back to 16 px; about 160 stray `text-sm` on body text were set to `text-xs`; inputs and textareas are 12 px like the rest (no more 14 px below `md`). On touch screens (`pointer: coarse`) input, textarea and select stay at 16 px so iOS does not zoom the page when a field is focused; with a mouse they are 12 px. The image list rows are less tall. `npm run check:ui` also flags `text-sm`/`text-base` on non-title text so it does not creep back. The `src/components/ui` files are exactly what shadcn ships: the panel's adjustments (12 px fields and avatar text, the select-trigger margin fix, 16 px touch fields) live in `globals.css` keyed on shadcn's `data-slot` attributes, and the scrolling tab strip is a `ScrollableTabsList` wrapper in `components/custom` instead of an edit to the tabs component.

- **Adding and dropping databases moved to Overview.** The "Add database" form and the drop button for extra databases left the Data tab and now sit next to "Connection for database" in the database's Overview tab (owner/admin only, SQL and MongoDB servers that are running): a "Add database" button opens a dialog for the name, and the trash button beside the selector opens a confirmation dialog before dropping the selected non-primary database. The Data tab keeps its database selector.

- **Every delete/destructive confirmation is one dialog now.** The browser `confirm()` pop-ups are gone: deleting a job, a stack, an account, a table row, a server proxy, leaving the swarm, dropping a database, disabling someone's 2FA and running an uploaded SQL file all use the same `ConfirmDialog` (title, what exactly is lost, Batal and a red action; the SQL import one is neutral and names the file and database). Detaching a mount asks with two clear choices, "Detach mount only (keep data)" and "Detach and delete volume (data lost)". An API error shows inside the dialog and keeps it open, and it cannot be closed while the action runs.

## [0.1.0-alpha.5] - 2026-10-02

### Added

- **Monitor tab on the application page** (developers and up edit, viewers read): switch, path, interval, timeout, healthy status codes, failures before an alert, internal-address switch; the target actually used (read-only, with where it comes from and the "checked from the panel machine" caveat); status badge, last result, 24 h/7 d uptime, average and p95 latency, a 24 h latency chart with failed buckets marked, recent down incidents, and "Check now". New `application-monitor.tsx` (no fields added to the application form).
- **Remote servers show their status**: the server list has an up/down/not-checked badge, when it was checked, since when it is down, the error, and how many containers are monitored, read from the last check (no live call when the page opens). Applications on a remote server now show CPU/memory/network in the Deploy tab and the project's resource card. Two new notification toggles, "remote server unreachable" and "HTTP monitor failed" (on by default, see the API changelog).

- **Root directory field** in the application form (create and edit, Git section) for monorepos: the folder to build (for example `apps/web`; empty = repository root), validated with
  the same rules as the API, shown in the application header as `url#branch:folder`. A switch next to it turns on "deploy only when files in this folder change" for webhook pushes.
  Dockerfile path and static output folder are relative to that folder, and the hint says so.

- **Instance cards on the project page show where to open them.** Application cards list the domain(s) as `https://`/`http://` links (per the domain's HTTPS flag, with the
  proxy's port when it is not 80/443), or `host:port` when there is only a host port; stack cards list their service domains and host ports (`service · address`, one per
  line); database cards show the published `host:port` as a copy button (toast), or "internal". Links open in a new tab (`rel="noopener noreferrer"`, `aria-label` "Open … in a new tab")
  and only while the instance is `running` (otherwise the same addresses as dim text); more than two addresses collapse into "+N". `host:port` uses the host the
  panel was opened on (`useBrowserHost`), like the compose Deploy tab. Remote-server apps with only a host port show `:port (server remote)` without a link. Needs the
  `domains` field on the applications list in aoox-api. New `project-instance-card.tsx` / `instance-access.ts`.

- **Seven new templates in the catalog** (Vaultwarden, Umami, Grafana, Metabase, Directus, Mattermost, Nextcloud) come straight from the API's template list: cards, search and the deploy
  dialog with its variable fields needed no change. Checked in the browser with 13 cards (all logos load, Directus dialog with six variables fits the viewport).

- **Odoo Community appears in the template catalog** from the API list: card (logo, description, tags), search and the deploy dialog with its variable hint needed no change. The
  generated master password can be read from the stack page (Settings, environment, "Show values"), so no new UI was needed. Checked in the browser: 14 cards, Odoo logo loads, dialog
  shows the master-password hint.

- **Secret source for applications (Infisical).** Settings → Integrations has a "Secret manager" card (owner/admin): connections (name, optional URL, client ID; the client secret is write-only), add, delete and "Test connection". The application's Environment tab has a "Secret source" section: pick a connection, project ID, environment and path (default `/`), a "Sync all secrets to the container" switch, "Save" and "View keys" (key names only, never values), plus the rules in plain words (values are read when the container is created, `${{secret.KEY}}` in env, the application's env wins on a clash, PR previews do not inherit, an unreachable secret manager fails the deployment and leaves the old container running). Without a connection it points to Settings → Integrations (a link for owner/admin, text for others). Viewers read only. Needs the matching API (`/secret-connections`, `/applications/:id/secret-source`).

### Changed

- Project metadata for discoverability (no behavior change): `package.json` gets `description`, `keywords`, `homepage` (https://aoox.dev), `repository` and `bugs`; the
  README links to the website, docs and changelog and to the other repos; the runner image carries OCI labels
  (`title`, `description`, `url`, `documentation`, `source`, `licenses`, `vendor`; no `version`/`revision`), validated on their own
  because a full local `docker build` is blocked here by TLS interception.

### Fixed

- **`/favicon.ico` returned 404** (crawlers and older browsers request it on their own). `public/favicon.ico` (16/32/48 px,
  made from the same tile as `src/app/icon.svg`) is served now, and the root layout declares both icons
  (`<link rel="icon">` for the ICO with `sizes="48x48"`, then the SVG): a `metadata.icons` entry replaces the link the
  `app/icon.svg` convention adds by itself, so the SVG has to be listed explicitly next to it.

### UI UX Improvement

- Three small UI fixes. **Data tab (database):** the "new database" input + button now sit above the database select (input, then
  select, then Tabel), aligned with the select; behavior (validation, toast, owner/admin only, hidden for Redis/Valkey) is unchanged.
  **Headers:** the monospace subtitle under the database, application and compose titles is `text-sm` like the project header's
  subtitle (it was `text-xs`); the identifiers stay monospace. **Project page:** "Resource usage" is just the three CPU / Memori /
  Jaringan tiles under the section heading — the wrapping card is gone (no card inside a card); polling, sparklines and the empty
  state are unchanged. `MetricsPanel` (application/database pages) is untouched.

- **Medium border radius across the panel**: `--radius` goes from `0` (everything square) to `0.5rem`; the existing scale
  (sm 4.8 / md 6.4 / lg 8 / xl 11 px) is unchanged. Cards, buttons, inputs, tabs, dialogs, selects/popovers, tooltips, alerts,
  log/terminal/console panes (already `rounded-md` + `overflow-hidden`), skeletons and toasts pick it up through the variables.
  The one forced override, `[data-slot="badge"] { border-radius: 0 }` in `globals.css`, is removed, so badges are the standard
  pills again. Deliberately left square: the brand logo tile, the navigation progress bar (a thin line), and the mobile sidebar
  sheet, which is flush with the screen edge. Checked on sign-in, dashboard, projects, project/app/database/compose detail,
  registry, templates, terminal, environment, settings and audit log, light and dark, and at 375 px.

- **`→` in the panel's text became icons.** Arrows on links and buttons ("View audit log", "Older") are a small
  `ArrowRight` that nudges right on hover; arrows between the steps of a path or flow inside a sentence ("Settings → Audit log",
  "Infrastructure → Reverse proxy", "GitHub: Settings → Webhooks → Add webhook", "284 s → 54 s") are a small chevron on the text
  baseline. Both come from one module, `components/custom/arrows.tsx` (`LinkArrow`, `PathArrow`), instead of repeated markup.
  `PathArrow` carries a visually hidden "→" (and its own spaces, in a `relative` wrapper so the absolutely positioned text cannot widen scrolling table cells), so screen readers and copy-paste still get "Settings → Audit
  log" (checked: a selection copied from the rendered page reads `Settings → Webhooks`). Hints that were plain strings but are
  only ever rendered as JSX text (Discord webhook hint, GitLab deploy-token hint, the terminal error-link labels, the proxy
  notices in the compose/template forms) became JSX so they can hold the icon. Left as `→` on purpose: code comments and
  docblocks — there are no `→` left in rendered text, toasts or error strings.

- **Horizontal scrollbar on `/terminal` (and any page with fixed-width content, e.g. the application Console tab).** The
  dashboard's `<main>` is a flex item next to the sidebar and, as a flex item, never shrinks below its content's
  minimum width; the xterm terminal is a fixed number of pixels wide, so the moment any scrollbar took a few pixels
  (a 1 px overflow is enough — the page is exactly one viewport tall, so a horizontal bar makes it overflow vertically,
  the vertical bar then takes 15 px of width, and `<main>` cannot follow), `<main>` stayed too wide and the page scrolled
  sideways. The dashboard layout now gives `SidebarInset` `min-w-0`. Verified with fixed-width content at 1280, 1024,
  768 and 375 px: before, `scrollWidth` exceeded `clientWidth` at every width above the mobile breakpoint; now it never does.

- **Headers of the application, database, compose and project pages no longer overflow on a phone** (the application
  page's "Delete" button was cut off at 375 px): the title row wraps (`flex-wrap`), the block next to the back arrow can
  shrink (`min-w-0`), badges wrap, and the monospace line under the title (image / git URL / slug) breaks anywhere instead
  of forcing the page wider; the project page's action buttons wrap too.

- **Tab strips scroll on their own when they are wider than the screen.** `TabsList` is `w-fit`, so the application page's
  ten tabs made the whole page 503 px wide on a 375 px phone; it now sits in a horizontally scrolling wrapper (scrollbar
  hidden, the cut-off tab at the edge shows there is more). Applies to every tab strip in the panel.
- **Project page instance cards: spacing and structure.** Looser spacing (20 px padding, 8 px title→subtitle, 12 px to the access row; 16 px between cards as on `/projects`), and a long
  name now truncates with an ellipsis instead of pushing the status badge out of the card (the header row is a grid item and needed `min-w-0`). The card is no longer one big `<a>`
  (links inside links are invalid): the name is the link to the detail page and stretches over the card, the access links sit above it, so they never open the detail page while a click
  anywhere else still does; keyboard focus shows a ring on the card.

- **"Create table" dialog (database Data tab) lines up.** The column header and every column row now share one grid template
  (Column, Type, Length, Null, PK, Default, delete), so the headings sit exactly over their fields and every row has the same
  widths; Null/PK toggles are centered under their headings and the delete buttons line up. Every field (table name, column name,
  Tipe, Panjang, Default) uses the default control height (28 px, no more mixed h-8 inputs and h-6 selects), the toggles and the
  delete button are vertically centered on it, and a disabled Panjang just dims instead of changing size. The dialog is wider
  (`sm:max-w-3xl`) so "bigserial (auto increment)" is not cut off. On a phone (< 640 px) each column becomes a small card with a
  label above every field instead of a cramped row, and the dialog scrolls inside the screen (`max-h` + `overflow-y-auto`) so the
  buttons stay reachable with many columns. The generated SQL, validation and PK/Null behavior are untouched (a real table was
  created through the dialog to check). Same pass: the add-member form on the project page (`project-members.tsx`) had an
  `h-8` input and select next to a short `sm` button; they are now the same height as the default controls.
- **Fields and buttons on one row are the same height now.** Root causes: (1) a few fields carried a height override (`<Input className="h-8">` = 32 px, `h-7`) next to a `Button size="sm"` (24 px) or a default button (28 px), so the input towered over the button; (2) `Button size="sm"`/`icon-sm` sitting beside default-size fields; (3) a real bug in `SelectTrigger`: inside a `<form>` Radix appends a hidden native `<select>` as the last child, so under Tailwind v4's `space-y-*` (margin-bottom on every non-last child) the trigger got a 4 px bottom margin and a button on an `items-end` row sat 4 px below the select — the trigger now has `mb-0`. Measured in the browser (`getBoundingClientRect` of every field/button pair on the same row, all pages, their tabs, the swarm card in both states): 13 mismatched pairs before, 0 after. Fixed: Docker Swarm (Init swarm row; node label editor), Server remote proxy form, Backup instance schedule form, Audit log filter, the Jobs form on application/database/compose pages and the database Backup schedule (select + button), volume backup select + button, environment editor and project member delete buttons (`icon-sm` → `icon`), and the new-database input in the data browser. Left alone on purpose: toolbars where everything is small (Terminal/Console task select + "Reconnect", members list role select, `SelectTrigger size="sm"` + `icon-sm` buttons) — they are uniform. `npm run check:ui` (`scripts/check-field-heights.mjs`, no new dependency, manual, not part of the build) flags field height overrides and rows that mix control heights; the convention is in `AGENTS.md`.

- **Template catalog cards have one height.** With 13 templates the rows took different heights depending on the description length (196 px vs 216 px); the grid now uses equal rows.

- **Environment is its own tab on the application page** (after Mount): the env editor, a short explanation (applies on the next deploy, `${{project.KEY}}` and the project's `${{database.<slug>.url}}` references) and its own Save button, which saves only the env (`PATCH` with `{ env }`). The field is gone from the Settings form, so the two can no longer overwrite each other: saving Settings no longer sends the env at all (it used to send whatever the form held). Creating an application still has the env field. Viewers see the env read-only (values masked, nothing to add or remove).

- **The New application form is split into cards** (the same form serves Settings, where what can be edited is unchanged). "Source" is two selectable cards (repo git / ready image) with an icon and one line each, a clear selected state and keyboard arrows, replacing the dropdown. Then a source-detail card (Repository git, or Image), "Network & access" (container port, access, health check), the create-only "Environment" card, and "Resources & advanced" (server, swarm, CPU/memory, deployment history, previews, build args). Choosing an image now shows only the image, registry credential and auto-update fields: "Git credentials" no longer stays visible next to them.

## [0.1.0-alpha.4] - 2026-09-29

### Added

- **"Update available" button at the bottom of the sidebar** (owner only, from `/auth/me`): a real link
  to Settings → Update aoox with an icon, a lime dot and the new version (`v0.1.0-alpha.4`); it becomes
  "Updating…" with a spinner while an update is being applied, and disappears by itself
  once the panel is back on the new version (the update card already reloads the page). In icon mode it
  is just the icon with a tooltip; it works in the mobile sheet and in light and dark themes. Other
  roles never receive the field and never see the button. The Update aoox card now also states the
  newest published version and when it was last checked (same signal as the sidebar), and explains
  when no badge is shown (image pinned to another tag, tag unknown, registry unreachable).
- **Sidebar header**: the logo is now the aoox favicon mark (`app/icon.svg` — dark tile, lime `$`), drawn
  by a single `BrandLogo` component with a hairline ring so the tile stays visible on the dark theme,
  replacing the old lime fish tile. The static "self-hosted PaaS" subtitle became the running version
  (e.g. `v0.1.0-alpha.4`, small mono, muted; "—" while unavailable), visible to every role and hidden in
  icon mode like the subtitle before it. The version is the API's, taken from `/auth/me` on the request
  the layout already makes; when the web image's own version differs (a partial update) a tooltip shows
  both. The sign-in page is unauthenticated and shows neither.
- **Page-navigation progress bar**: a thin lime (`--primary`) bar at the top of the screen while a page change is in
  flight — sidebar/card/tab clicks, `router.push/replace` (create app/database/compose, import, settings tabs) and browser
  back/forward. It appears only if the navigation takes longer than ~150 ms (no flicker on fast ones), stays until the new page's
  content — not just its skeleton — has arrived, and has a 15 s safety cap so a cancelled/failed navigation can't leave it
  hanging. `router.refresh()` (projects auto-refresh, deploy panel, live metrics…) never shows it: a refresh keeps the same
  URL. Decorative (`aria-hidden`; Next already announces route changes) and a static line under `prefers-reduced-motion`.
  Hand-written (~150 lines, no dependency) instead of `nextjs-toploader`: programmatic `router.push` only touches the History
  API once the page is ready, so any library needs a router wrapper anyway (`@/lib/use-router`, used where the code calls
  `push`/`replace`), and a small component gives exact control over refresh-vs-navigation and the "still on a skeleton" case.
  Client JS grew by roughly 12 KiB gzip in the measured build (about 4 KiB of that is this code; the rest is chunking noise).
- Route skeletons (`loading.tsx`) for `/projects`, project detail, and application/database/compose detail, sharing
  `components/custom/page-skeletons.tsx` (header + cards, or header + tab strip + panels) next to the existing generic dashboard
  one, so the sidebar and navbar stay put while the page loads. Skeleton roots carry `data-route-loading`, which is how the
  progress bar knows the content hasn't arrived yet.

### Changed

- Create form: choosing **Cara build → Situs statis** pre-fills **Port container** with 80 (nginx serves static
  sites on 80; the old default 3000 deployed "successfully" but the page never opened). Switching to another build
  type restores 3000, but only while the port is still an auto-filled value — a port the user typed is never
  overwritten. A hint ("Static sites are served by nginx on port 80.") shows under the field in create mode, and in edit
  mode when a static app's saved port isn't 80; editing never changes a saved port. Deliberately a hint, not
  validation — the API still accepts any port for static sites.

### Fixed

- Settings tab of an application: the card said every change applies on the next deploy, which is no
  longer true for Port host, domains and resource limits (applied directly, see the API changelog).
  The text now says so, the Port host field explains how the change will reach the app (container
  recreated now with a brief downtime / queued config deployment for a swarm service / applied when the
  stopped app is started / first deploy), and saving shows a single toast (loading, then success or
  error), e.g. "Host port applied, container recreated.", instead of only the inline "Saved.".
- Terminal on older installs: with `TERMINAL_SSH_USER` missing from `.env.dist` (installs made
  before the installer wrote it) the terminal used to fail with `TERMINAL_SSH_USER is not set`; the
  API now defaults to `root`, the Terminal settings card labels it "user default", and Settings →
  Infrastructure → Environment shows `root (default)` as the placeholder plus a note while the field is
  empty. When the terminal cannot connect to its target (wrong host/port, key problem, auth failure),
  the page now shows an alert linking to **Infrastructure → Environment** (host) or **Server remote**
  (remote server) instead of only the raw error text; for admins, who cannot open the owner-only
  Environment page, it names the page instead of linking.
- "Apply update" on Settings → Update aoox: a user upgrading a real VPS reported a red "Cannot
  reach the server" error right after clicking it, and the card just kept showing the old
  version forever with no indication of what was happening — even though the update itself had
  applied successfully. The error was expected (the `api`/`web` containers were mid-restart) but
  looked like a failure, and there was previously no polling at all: the card was a single static
  "reload the page yourself, eventually" message.
  - Clicking "Apply update" now opens a confirmation dialog first (panel will restart, ~1–3
    minutes, the page reloads itself when it's back), then the card switches to an "applying" view
    (step list, buttons disabled, no more Check/Apply) instead of the old always-visible buttons.
  - A connection failure while in that mode — a fetch failure, or the server action's own RPC
    rejecting because the web container it runs in was itself being replaced mid-request (Next
    surfaces that as a thrown rejection at the call site rather than routing it through the action's
    normal `try`/`catch`, so the call site now wraps it too) — is swallowed and retried, never shown
    as a red error. `applyInstanceUpdateAction` now distinguishes a real `ApiError` rejection (e.g.
    `INSTALL_DIR` not set — a genuine failure, shown as an error, does _not_ enter applying mode) from
    "couldn't connect" (treated as "probably restarting, proceed").
  - A new `pingInstanceUpdateAction` polls a cheap API endpoint (`GET /instance/update/progress` — no
    registry calls, unlike the existing status endpoint) every few seconds, backing off from 3s up to
    a 10s cap, until it reports the panel is back on a new version — then a full
    `window.location.reload()`, since the old page's JS bundle no longer matches the new build.
  - A 5-minute timeout without a version change shows a clear message plus manual recovery steps
    (`docker ps -a`, `docker logs`, the manual `docker compose … up -d` command) instead of polling
    forever.
  - Reloading the page mid-update still shows the "applying" view and resumes polling instead of
    reverting to the normal buttons: the card's initial state comes from `status.applying`/
    `status.applyStartedAt`, both returned by `GET /instance/update` and backed by new persistent
    state on the API side (see its changelog) — this also means the elapsed-time-until-timeout is
    counted from when the update actually started, not from the reload.
  - The "done" check now requires **two** consecutive polls reporting `applying: false`, a couple
    seconds apart, before reloading — one successful poll only proves the `api` container answered
    with a new version, not that the `web` container (the one actually serving this poll, as a server
    action) has cycled to the new build too; it can still be the old one on its way out for a moment
    if it happens to restart slightly after `api` does. A poll that comes back reachable-but-still-
    applying resets that confirmation, so an earlier premature "done" from a stale response can't
    carry through to a later stale-again reading.

## [0.1.0-alpha.3] - 2026-09-28

### Added

- Registry page: new **"Delete image"** button on each repository row (icon button next to the tag
  count) that deletes the whole repository — every tag, its storage folder, and a garbage-collect
  pass on the API side — not just one tag. The confirm dialog fetches and shows which applications'
  current/running image looks like it points at this repo before letting the delete proceed (the API
  409s without confirmation otherwise); `ApiError` now carries the parsed error body's `details` so
  the action can read that `usage` array instead of only the message string. Uses `sonner` toasts
  (loading → success/error) rather than the plain inline error `delete-tag` uses, since this is a
  bigger, slower, less reversible action. The repository list also updates locally (no full refetch)
  when a repo is removed. The stale "No tags (the manifests were deleted), run garbage
  collect)" hint — which didn't actually make the 0-tag repo disappear, since garbage-collect only
  reclaims blobs, never the repository's own folder — now points at this new button instead.
- New **Console** tab on the application page (`application-tabs.tsx`, next to Webhook): an interactive
  `docker exec -it` into the app's own container, backed by the API's new `/console` Socket.IO gateway.
  `console-view.tsx` reuses the same xterm.js setup as `/terminal` (font handling, refit-on-resize,
  origin-mismatch `<Alert>`) minus the server picker (the container is already fixed) plus an optional
  task picker for a swarm-service app with more than one running task on this node, sourced straight
  from `app.service.tasks` (already returned by `get-application`, filtered to `local && running`).
  Hidden entirely for a project viewer (the API rejects it with 403 too; hiding the tab just avoids
  showing something guaranteed to fail). Verified in a real browser against a real container: typed
  commands echo back correctly, prompt reflects the container id.
- Settings → Notifications: new **"errors in application log"** toggle (off by default, like "deploy
  dimulai") for the API's new `on_app_error` event, which scans running apps' container logs for
  common error shapes and notifies once per app per check.
- Application form (Settings, edit only): new **"Ignore errors in logs"** switch (`ignoreErrorLogs`)
  to opt an app out of that log scan entirely, for apps whose normal output just looks like errors.
- Creating an application, database, compose stack (git or one-click template), or importing a
  project now shows a `toast.loading()` the moment you submit, updated in place to success/error
  (not stacked) once the result is known, plus a spinner + "Creating…" on the submit button and a
  locked dialog (no close/cancel) while the request is in flight. The plain application/database/
  compose-from-git create actions no longer call a server-side `redirect()` on success — that would
  abort before the toast could ever resolve to success, leaving it stuck on "loading" forever after
  navigating away. They now return the created row's id and the dialog navigates itself, right after
  updating the toast. Database/stack success messages are explicit that provisioning/deploy keeps
  running in the background (their detail pages already poll while `creating`/`deploying`).
- Create-database dialog: new engine option **Valkey**, and for **PostgreSQL** a new **Varian**
  picker (pgvector, PostGIS, TimescaleDB — each with a one-line description and its own default
  image tag replacing the placeholder). Every place that special-cased Redis (data browser key/value
  view, hidden "create table"/schemas UI, "backup all databases" toggle) now also covers Valkey,
  since it's a key-value engine with no named tables either.
- Create-database dialog: new engine option **MongoDB** (no Variant field — Mongo has no variants).
  Data browser (`database-data-browser.tsx`) gets a third mode alongside SQL and Redis/Valkey
  (`isMongo`): the collection list ("Collections"), rows grid, column sorting, and CSV export all work,
  since the backend already supports them for Mongo; the Structure tab, "create table" dialog, row
  edit/delete, and SQL export/import are hidden (not supported by the API yet — it rejects them with
  400). Query box shows a `users.find({})` placeholder and read-only-find-only copy. Fixed a real bug
  found while wiring this up: `managed-database.schema.ts`'s `z.enum([...])` engine list doesn't
  participate in the `Record<DatabaseEngine, ...>` exhaustiveness check that caught every other spot
  needing an update — it was still missing `valkey`/`mongodb`, so submitting the create-database form
  for either engine would have failed client-side Zod validation before the request ever reached the
  API. Found by grepping every `DatabaseEngine`/`valkey` reference in the repo per the same
  methodology used for the Valkey change above, not by `tsc`.
- **Resource usage per project**: project cards on `/projects` now show a compact "CPU 12% · RAM 340 MB ·
  ↓2.1 MB/s ↑0.4 MB/s" line (`project-card.tsx`, hidden entirely when nothing in the project is
  running) from the new `resourceUsage` field the API's `GET /projects` already returns. The project
  detail page gets a new "Resource usage" card above the Application/Compose stack/Database sections
  (`ProjectResourcePanel`, `project-resource-panel.tsx`) — the same CPU/Memori/Jaringan tile-plus-
  sparkline layout as the application/database `MetricsPanel`, minus the range picker (the API's
  `GET /projects/:id/resource-usage` is live-only, no stored history), polling every 15s to match the
  sampler. `ProjectsAutoRefresh` (the existing 4s poller that clears "deploying…" badges) now also
  triggers — at a calmer 10s — whenever any project has something running, so the list page's numbers
  keep updating without adding a second poller to the same page; still fully idle when every project is
  stopped.

### Changed

- "New application", "Compose stack", and "New database" on the project page are no longer dialogs —
  each is now its own full-width page (`/projects/[id]/applications/new`, `/projects/[id]/compose/new`,
  `/projects/[id]/databases/new`) with a breadcrumb/back link to the project and a "Cancel" button next
  to submit, since the application form in particular (Source, Access, Swarm, build args, …) was too
  packed for a dialog's width. The buttons on the project page are now plain links instead of dialog
  triggers; `create-application-dialog.tsx`, `create-compose-dialog.tsx`, and `create-database-dialog.tsx`
  are deleted. `application-form.tsx`/`compose-form.tsx` gained an optional `cancelHref` prop (renders
  the "Cancel" link, create pages only) and are otherwise unchanged; the application page's
  create-with-domain/toast glue moved into a new `create-application-page-form.tsx` wrapper, and the
  create-database form itself was extracted out of its old dialog into a new reusable
  `database-form.tsx` (there's still no database edit form — engine/variant can't be changed after
  creation). All the toast/spinner/redirect-avoidance behavior from the dialogs carries over
  unchanged — sonner's toast store is global, not tied to the dialog's lifetime, so navigating
  to/from these pages never orphans a "loading" toast. `deploy-template-dialog.tsx` is unaffected
  and stays a dialog (opened from the template catalog, not the project page).
- UI font switched from Geist to **Inter** for both body text and headings (`layout.tsx`'s
  `--font-sans`, and `globals.css`'s `--font-heading` now points at it too). The `<html>` element
  was also forcing `font-mono` app-wide — removed, so `font-sans` actually applies instead of every
  page rendering in JetBrains Mono. Technical text (code/pre, image refs, hashes, paths, commit SHAs,
  logs, technical form fields) keeps its explicit `font-mono` class unchanged; the web terminal keeps
  Fira Code via `--font-terminal`, untouched.
- Headings now carry tight letter-spacing (helipod.io-style), scaled to size: `h1`/`h2` (page
  titles like `InfraPage`, dashboard "Total projects" card, dialog headers) at `-0.03em`, `h3`/
  `CardTitle`/`DialogTitle`/`SheetTitle`/`AlertTitle` at `-0.015em`, and a `tracking-tighter`
  (`-0.05em`) "display" tier for the very large stat numbers on the dashboard home page. Rules
  live centrally in `globals.css` (element/`data-slot` selectors, low specificity on purpose so a
  `tracking-*` utility on one element can still override), not spread across components. Body
  text, buttons, labels, inputs, badges, and tables are untouched, and any `.font-mono` element
  is explicitly reset to normal tracking even if it matches one of the heading selectors above.

### Fixed

- Creating an application (any source/engine) was completely broken — every submission 400'd with
  `property ignoreErrorLogs should not exist`. `createApplicationAction`/`createApplicationForAccessAction`
  always sent the full parsed form (including `ignoreErrorLogs`, defaulted `false` by the zod schema
  shared with the edit form) straight to `POST /applications`, but `CreateApplicationDto` never declared
  that field (it's edit-only — see `update-application.dto.ts`) and the API's global `forbidNonWhitelisted`
  `ValidationPipe` rejects unknown properties. Caught while manually verifying the new "New application"
  page above, not by `tsc`/lint/tests (the type is structurally valid, just semantically wrong for the
  create endpoint) — both actions now strip `ignoreErrorLogs` from the request body via a shared
  `omitIgnoreErrorLogs()` helper before posting.
- Settings → Integrations → Notifications: the **"domain DNS problem"** toggle (`onDnsIssue`) never
  actually reached the API — `notifications-card.tsx`'s switch and `Notification` entity type already
  had it, but `notification.actions.ts`'s zod schema and form-reading code didn't, so it was silently
  dropped from every create request and the channel always ended up with whatever the API defaulted to
  (`true`), no matter what the toggle showed in the dialog. Found while auditing every `on_*` toggle
  against its web/docs coverage for the same task that added the missing DTO field on the API side.
  Added `onDnsIssue` to the `base` zod schema and the `formData.get(...)` block, matching every other
  toggle's pattern.

## [0.1.0-alpha.2] - 2026-09-27

### Added

- Panel domain card now shows a warning with manual troubleshooting steps (DNS, firewall, waiting
  for the ACME certificate) when saving the domain auto-provisioned the reverse proxy — found
  testing on a real VPS where the proxy wasn't running yet and the domain was silently unreachable
  with no indication why.
- Toast notifications (`sonner`) for copy actions, starting with the registry credentials dialog.
- `copyToClipboard()` helper (`src/lib/clipboard.ts`) that falls back to `document.execCommand("copy")`
  when `navigator.clipboard` isn't available — it only exists in secure contexts (HTTPS or
  localhost), so copy buttons silently did nothing on a panel opened over plain HTTP by IP (the
  default before a custom domain is set). Now wired into every copy-to-clipboard button across the
  dashboard (account, API tokens, database connection strings, member invite links, server/terminal
  command boxes, swarm join tokens, webhook URL/secret), each with a toast on success or failure.
- Settings → Infrastructure → **Environment** (owner only): edit a whitelisted subset of the panel's
  own env vars (SSH-to-host settings for the web terminal, `PUBLIC_IP`, `REGISTRY_PUBLIC_HOST`)
  without SSH — mirrors the Domain panel card. Saving briefly restarts the api container.
- Application form: "Choose from registry" button next to the Image field (Source: Image) opens a
  picker (registry → repository → tag) instead of having to remember and retype the ref you just
  `docker push`ed. Reuses the same repository/tag endpoints as the Registry page's own browser.
- Terminal page and the application deploy panel's realtime log now detect when they were opened
  from a different origin than the panel's configured `WEB_ORIGIN` (e.g. by IP after a custom
  domain was set) and show a clear explanation instead of a raw "origin not allowed" error, with a
  button to open the same page on the correct domain — and skip wasting a log ticket on a
  connection the gateway will reject anyway.
- New application dialog: an "Access" step (IP & port / Domain / Later) between the deploy
  source fields and the submit button, so an app doesn't silently end up with neither a host port
  nor a domain (found on a real VPS: app deployed fine but wasn't reachable — both options only
  existed in edit-only tabs discovered after the fact). "IP & port" reuses the existing `hostPort`
  field; "Domain" creates the app first (no host port), then calls `add-domain` and lands on the
  app page — `createApplicationForAccessAction` exists alongside the redirecting
  `createApplicationAction` specifically for this, since a `redirect()` inside the action would
  abort before the add-domain call. A generic create/update error that mentions "port" is now shown
  next to the host port field instead of only the bottom banner (best-effort until the API returns
  a structured port-conflict error). `addDomainAction` now surfaces `proxyAutoProvisioned` (the API's
  `POST /applications/:id/domains` auto-starts the reverse proxy if it wasn't running, mirroring
  panel-domain) — the deploy panel shows the same troubleshooting warning (DNS, firewall, ACME wait)
  after creating-with-domain, and the Domain tab (`application-domains.tsx`) shows it inline after
  adding any domain from there too.
- Application deploy panel: a callout ("This application has no access address") appears after a
  successful deploy when the app still has no host port and no domain, with buttons that jump
  straight to the Settings or Domain tab. This required converting the application detail page's
  outer `Tabs` from uncontrolled to a controlled client component (`application-tabs.tsx`) so a
  button click elsewhere in the tree can switch tabs.
- Project cards now show an amber "deploying…" badge next to any application/database/compose instance
  that has a deployment/provision in flight (new `deploying` flag from `GET /projects`) — previously
  a webhook-triggered redeploy gave no indication anywhere outside the application page itself that
  anything was happening. The `/projects` page polls itself (`router.refresh()` every 4s via the new
  `ProjectsAutoRefresh` client component) only while at least one instance is deploying, and stops on
  its own once the badge clears.
- Settings → Notifications: new "deploy started" toggle (off by default, unlike the other event toggles)
  for the API's new `on_deployment_started` event.
- Application deploy panel now shows what actually queued each deployment — a webhook icon + short
  commit SHA in the history list (tooltip has the full commit message and pusher), and the same
  label under the selected deployment's log — instead of a webhook-triggered redeploy looking
  identical to clicking Deploy. Listens for the API's new `deployment:created` Socket.IO event
  (broadcast to every socket ticketed for the application, not just one subscribed to a specific
  deployment) to select the new deployment, refresh, and show a toast the moment any deploy is
  queued from anywhere — webhook, auto-update, or another user's manual click.

### Fixed

- Registry lokal card: the domain value now renders in the accent color when set, matching the
  "Running" status color elsewhere in the dashboard.
- The "Custom domain" input and its buttons in the registry card were different heights
  (`size="sm"` buttons at 24px next to a 28px input) — buttons now use the default size to match.
- Registry lokal card's "Alamat push" and "Login" line kept showing `localhost:5000` after setting
  a custom domain — they read `status.publicUrl` (always the pre-domain default) instead of
  `registry.url` (which the API already updates to the domain). Now uses `registry.url`, falling
  back to `publicUrl` only before the registry is provisioned. The one-time "Registry ready" dialog
  (shown right after provisioning, before a domain can exist) still shows `localhost:...` — that's
  correct there, since that's what actually works for `docker push` without extra config — but now
  adds a note that it only works run from the server itself, with a pointer to set a domain for
  access from elsewhere.

## [0.1.0-alpha.1] - 2026-09-26

### Added

- Settings → "Panel domain" (owner only): configure a custom domain for the dashboard/API from the
  running panel, without editing `docker-compose.domain.yml`/`.env.dist` over SSH.
- Registry → Local registry card: "Custom domain" field (owner/admin) to route the self-hosted
  registry through the built-in proxy with a real certificate.
- Registry provisioning dialog now lets you pick a storage backend (local disk or an existing S3
  destination) before creating the self-hosted registry.
- Settings → "aoox update" (owner only): check for and apply updates to the panel's own
  `api`/`web` images from the dashboard.
- CI (`.github/workflows/ci.yml`): typecheck + lint + build on every pull request and push to
  `main` — previously the only workflow ran on version tags (Docker publish), so a broken PR could
  merge unnoticed.

## [0.1.0-alpha.0] - 2026-09-25

### Added

- Initial public alpha release: the dashboard for aoox (Next.js 16, React 19, Tailwind CSS,
  shadcn/ui).
- Screens for every `aoox-api` feature: sign-in and two-factor auth, projects and members,
  applications (deploy, env, domains, mounts, jobs, logs), managed databases and the data browser,
  compose stacks and templates, registries, remote servers, Docker Swarm, monitoring dashboards,
  backups, notifications, and account/instance settings.
- A web terminal (shell on the host or inside the API container) over WebSocket.

[Unreleased]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.4...HEAD
[0.1.4]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.3...v0.1.4
[0.1.3]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.2...v0.1.3
[0.1.2]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.0-rc.1...v0.1.0
[0.1.0-rc.1]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.0-beta.2...v0.1.0-rc.1
[0.1.0-beta.2]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.0-beta.1...v0.1.0-beta.2
[0.1.0-beta.1]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.0-beta.0...v0.1.0-beta.1
[0.1.0-beta.0]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.0-alpha.13...v0.1.0-beta.0
[0.1.0-alpha.13]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.0-alpha.12...v0.1.0-alpha.13
[0.1.0-alpha.12]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.0-alpha.11...v0.1.0-alpha.12
[0.1.0-alpha.11]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.0-alpha.10...v0.1.0-alpha.11
[0.1.0-alpha.10]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.0-alpha.9...v0.1.0-alpha.10
[0.1.0-alpha.9]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.0-alpha.8...v0.1.0-alpha.9
[0.1.0-alpha.8]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.0-alpha.7...v0.1.0-alpha.8
[0.1.0-alpha.7]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.0-alpha.6...v0.1.0-alpha.7
[0.1.0-alpha.6]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.0-alpha.5...v0.1.0-alpha.6
[0.1.0-alpha.5]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.0-alpha.4...v0.1.0-alpha.5
[0.1.0-alpha.4]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.0-alpha.3...v0.1.0-alpha.4
[0.1.0-alpha.3]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.0-alpha.2...v0.1.0-alpha.3
[0.1.0-alpha.2]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.0-alpha.1...v0.1.0-alpha.2
[0.1.0-alpha.1]: https://github.com/hideandseeklab/aoox-web/compare/v0.1.0-alpha.0...v0.1.0-alpha.1
[0.1.0-alpha.0]: https://github.com/hideandseeklab/aoox-web/releases/tag/v0.1.0-alpha.0
