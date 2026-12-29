# Local deployment design

**Phase 0 has no runnable Compose stack, installation command, migration,
backup script or recovery utility.** This is the target operating model for
Phase 1. Add exact tested commands and failure recovery steps with the
implementation.

## Topology

One owner uses a browser on one Ubuntu laptop. Docker Compose will manage
the local application. Serve the built React frontend and Django API under
one origin through a web entry point. Keep PostgreSQL on the private Compose
network. Introduce a worker, scheduler and broker only when required.

- Bind every published application port explicitly to **127.0.0.1** by
  default, including development servers. Do not publish database, broker
  or worker ports. Verify actual listeners on the host.
- Keep public registration disabled. Require a separate local owner bootstrap
  and document owner recovery. Do not ship default passwords.
- Restrict allowed hosts and trusted origins to the intended local endpoint.
  Keep CSRF protections active. Disable production debug output. Verify
  cookie behavior with the chosen local scheme. Keep future HTTPS support
  possible without exposing a network service.
- No mobile setup, inbound remote access, public DNS, tunnels or VPS are
  required. Outbound AI traffic follows the [AI policy](AI_INTEGRATION.md).

## Environment contract

[.env.example](../.env.example) documents intended inputs only. No loader
reads them yet. The example is safe to commit. Real credentials and production
configuration must live outside the checkout, with restricted permissions.
Never put private values in client build variables.

| Setting | Planned behavior |
| --- | --- |
| NEXUS_ENV | Select an isolated development, test or production environment |
| NEXUS_BIND_HOST | Explicit loopback address for published application ports |
| NEXUS_TIMEZONE, NEXUS_DAILY_RESET_TIME | Initial IANA timezone and editable local HH:MM boundary. Apply at owner setup only |
| NEXUS_AI_SPENDING_ENABLED | Master spending gate. Explicit budgets and permissions are additional requirements |
| NEXUS_AI_EXTERNAL_SHARING_ENABLED | Separate disclosure gate. Still require scoped consent |
| NEXUS_DB_STORAGE, NEXUS_MEDIA_STORAGE | Dedicated persistent locations outside Git, distinct per environment |
| NEXUS_BACKUP_STORAGE | Separate private destination, plus an independent encrypted copy |
| DJANGO_SECRET_KEY, POSTGRES_PASSWORD | Empty placeholders. Provision secrets privately to the services that need them |

Keep separate Compose project names, credentials, databases, storage paths
and ports per environment. Never mount production storage into development
or CI. Verify identity and mounts before startup. Fail safely if established
production data is missing. Do not silently fall back to a new volume. Keep
database major upgrades separate from ordinary image updates.

## Release procedure to implement

1. Select the reviewed commit and reproducible images. A merge must never
   deploy the working tree automatically.
2. Verify private configuration, free space, storage identity, release and
   migration compatibility. Check the last successful recovery exercise.
3. Follow the [data policy](DATA_POLICY.md) for a coordinated backup and
   verification before significant changes. Apply reviewed migrations as an
   explicit operation. Do not initialize, reseed or clean data on startup.
4. Start the reviewed services. Check health, loopback binding, login,
   historical records and original files. Verify that recreating the
   containers leaves the same data available.
5. Confirm scheduled backups remain active, record the release and check
   failure indicators. On discrepancies stop writes and use the documented
   rollback decision in the data policy.

## Laptop availability

An independent local timer should schedule encrypted backups and report missed
runs after wake. Later application jobs can use one scheduler and retry-safe
workers. Browser closure must not affect jobs. A suspended or powered-off
laptop cannot execute jobs on time. Detect missed periods, avoid duplicate
results and cap catch-up work. Keep backup failure visible independently of
AI or worker availability.
