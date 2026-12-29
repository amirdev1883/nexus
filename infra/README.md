# Infrastructure boundary

Reserved for reviewed Docker Compose, image, web entry point and operations
configuration. Phase 0 does not start services or install timers.

The [deployment design](../docs/DEPLOYMENT.md) targets one Ubuntu laptop.
Publish application ports on loopback only. Keep private runtime files,
database storage, original uploads and backups outside the repository and
build context. Keep development, test, recovery and production isolated.

Future deployment changes must document service health checks, persistence
across container replacement, recovery after interruption, backup verification
and release compatibility. Check the [data policy](../docs/DATA_POLICY.md)
before changing any mount, migration, backup or initialization behavior.
