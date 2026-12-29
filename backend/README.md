# Backend boundary

Reserved for the Django and Django REST Framework modular monolith. No Django
project, dependency manifest or migrations exist in Phase 0.

Start with explicit owner initialization, sessions and preferences. Choose
the user model before the initial auth migration. Use PostgreSQL in development
and isolated integration tests so constraints and migrations match production.

Organize code by [module ownership](../docs/ARCHITECTURE.md). Keep domain
operations and transactional writes with the owning module, HTTP validation in
the API layer and external provider logic behind adapters. Add workers only
when a workflow needs them. Keep module-level tests beside the implementation.

Read the [database design](../docs/DATABASE.md), [API design](../docs/API.md)
and [data policy](../docs/DATA_POLICY.md) before introducing persistent state.
