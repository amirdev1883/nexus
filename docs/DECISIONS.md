# Decisions

- Fetch the public event ref into a repository matching the digest length.
  Check the resulting revision against the event before executing source.
  The original checkout treated the 64-character pull revision as an unknown ref.
- Use stacked branches and manual owner merges. Never change access settings
  to work around publishing errors.

## Phase 1

Use a repeatable-read logical snapshot with immutable original files and encrypted manifest. Restore only to a new isolated root. Credentials stay out of portable exports.
