# Personal-KnowledgeGraph (PKG)

Central project memory for Claude Code, shared across all your projects and machines.

> Template: rules + tools only. Fill `projects/` and `history/` with your own data.

It keeps only what the repo, git history, or the running machine can't tell:
why a choice was made, what was rejected, what's next, and what went wrong.
Everything else is read from the source when needed.

## How it works

- `~/.claude/CLAUDE.md` imports `INDEX.md`, so every session starts with the rules (a few hundred bytes).
- Claude looks up the current project by folder name and reads only that file (or one topic file if the project is split).
- Facts are dated. Anything not from a primary source is tagged `unconfirmed`.
- Claude writes when something is decided or learned, not at "session end".
- Commits are local and batched. Push happens only when the user asks.

## Layout

```
INDEX.md              rules, autoloaded
projects/_index.md    map of all projects (read on demand)
projects/_template.md write rules + skeleton
projects/<name>.md    one project; split into projects/<name>/ past 2KB
<group>/_index.md     optional group: many items under one folder (see below)
history/<name>.md     Korean, append-only record for blogging
tools/pkg-sync/       Claude Code plugin: shows latest / legacy / unpushed
tools/pkg-fresh.mjs   hook: re-injects a PKG file header when it changed since the session saw it
```

## Rules in short

- English, terse bullets, no tables.
- Pointers instead of copies. Exception: a decision, its reason, and the rejected alternative always get their own line.
- Rejected (never adopted) and superseded (adopted, then replaced) are written differently.
- 2KB is a split trigger, not a target. Decisions are never dropped for size.
- `history/` is append-only. A pre-commit hook rejects changed or removed lines.

## Groups (optional)

For a folder holding many similar items that each need their own memory file
(university courses, client projects, papers), add one Map line instead of one per item:

```
- univ [group] Univ/ — university courses; index univ/_index.md
```

Then `univ/_index.md` lists the items, one line each:

```
- OS — 26-1/os.md — Univ/26-1/os/ — HW1 03-20
```

Fields: label, memory file (relative to `univ/`), folder (relative to the Map base),
then anything you like (a deadline here). Claude and pkg-fresh pick the line whose
folder holds the current directory. Dates are `MM-DD` or `YYYY-MM-DD`: when all of them
have passed, pkg-fresh reminds the session once to update the line. Write `done` in the
line when the item is finished.

## pkg-sync

A plugin with no LLM calls. It shows a status band in Claude Code: whether
local PKG is latest, behind origin (legacy), or has unpushed commits.

## Setup on a new machine

1. Clone the repo.
2. `git config core.hooksPath .githooks`
3. `claude plugin marketplace add <clone path>`
4. `claude plugin install pkg-sync@pkg --scope user`
5. In `~/.claude/settings.json`, set `pluginConfigs["pkg-sync@pkg"].options.repoPath` to the clone path.
6. In `~/.claude/CLAUDE.md`, add the PKG root line and `@<clone path>/INDEX.md`.
7. (optional) pkg-fresh: in `~/.claude/settings.json` add hooks
   `UserPromptSubmit` → `node "<clone path>/tools/pkg-fresh.mjs"` and
   `Stop` → `node "<clone path>/tools/pkg-fresh.mjs" stop` (timeout 10).
   It reads the base folder for repo paths from the Map header (`repo rel. to ~/code`);
   edit that header to match where your repos live.

## Results so far

Tested on one project with 5 questions, 3 runs each, graded blind
(2026-12-03). The comparison was against the agent-managed `docs/` folder it replaced.

- Score: close to `docs/` after fixing two record errors.
- Wrong claims: fewer than `docs/`.
- Cost: about 40% less per answer.

This is a small sample. A re-test with new questions is planned after a month of real use.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). License: MIT.
