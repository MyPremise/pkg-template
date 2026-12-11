# Contributing

This repo is the shared upstream for PKG rules and tools. Each person's own PKG
(their real project memory) stays private and pulls rule/tool changes from here.

## Flow

- No direct pushes to `main`. Branch `<type>/<short-topic>` (e.g. `feat/group-lines`), open a PR.
- One approval from the other maintainer, then **squash merge**. The branch is deleted on merge.
- PR title = the squash commit message, in [Conventional Commits](https://www.conventionalcommits.org/) form, English.
  Types: `feat` `fix` `docs` `refactor` `chore` `ci` `revert`. Optional scopes: `rules` `hook` `sync` `readme` `repo`.
  A CI check enforces this.
- Tried a change in your own PKG first? Port it here as a PR; don't let the two drift.

## What a PR must include

- **Rule change** (`INDEX.md`, `projects/_template.md`): one line in `projects/pkg/decisions.md` with the reason and the rejected alternative.
- **Setup change**: README updated in the same PR.
- **Hook or pkg-sync change**: in the PR body, the paths you tested and what happened.
- **No personal data**: no names, schools, real project names or personal paths. Keep examples generic.

## Commits

- Set this repo's commit email to your GitHub noreply address:
  `git config user.email <id>+<login>@users.noreply.github.com`
- `history/` is append-only; the pre-commit hook enforces it (`git config core.hooksPath .githooks`).
