# example
Update when: a decision is made → Decisions; deploy target changes → State.
Goal: sample project file; delete once you have real ones.
State: (2026-01-01) MVP deployed to staging; prod not yet.
Next:
- Pick a DB backup schedule (open; see Decisions)
- Add CI for main branch

## Decisions
- SQLite over Postgres — single user, no ops; rejected: managed Postgres (cost) (2026-01-01)
- superseded 2026-01-05: Render → Fly.io, cold starts too slow

## Gotchas
- Staging env vars are not copied from prod; set them by hand (2026-01-03)
