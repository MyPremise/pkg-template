<!--
Rules (read when writing):
- English, terse bullets, `key: value`. No prose, no tables.
- Date every fact: (YYYY-MM-DD). Not from an official/primary source (chat, hearsay,
  guess) → `(src: <where>, unconfirmed)`; replace when confirmed.
- What an artifact/README/file already holds (design details, file lists, how to
  rebuild) → one path pointer, never a copy. Exception: decision + why + rejected alt
  always gets its own line here, even if a doc has the long version.
- Goal/State/Next: overwrite. Don't append history; git has it. Before overwriting: move still-valid
  file pointers to a `Files:` line, never drop them; look at the files you describe (mtime/content)
  first, the user may have changed them.
- Readable from a fresh session: no "this session/this one"; give session ID (first 8) or path.
- Decisions: `- <choice> — why; rejected: <alt> (date)`.
  rejected = never adopted. superseded = adopted (even briefly), then replaced: never call it
  rejected. Keep one line `- superseded <date>: <old> → <new>, why` next to the new choice;
  full story → history.
- User asked for something that can't be done now (blocked/infeasible) → Decisions:
  `- deferred: <wish> — blocked by <reason> (date)`. A finding that settles feasibility is a decision too.
- history/<name>.md (Korean, for blogging): append-only stack. Write ONLY with a shell
  append (`cat >> history/<name>.md <<'EOF'`); never Read/Edit/Write it (costs tokens,
  and pre-commit hook rejects any changed/removed line). Append:
  on direction change, superseded decision, milestone. Entry:
  `## YYYY-MM-DD <title>` + 상황 / 선택지 / 결정·이유 / 제안자 / 이후 바뀐 것 (omit empty).
- Gotchas: only things learned the hard way or non-obvious; not general knowledge.
  Resolved / no longer applies → move to history, not delete.
- Size: write everything worth keeping first, measure after. 2KB is a split trigger, not
  a target. > 2KB → drop only lines that are derivable (code/git/current docs), superseded,
  or can't affect future choices; still over → split by topic into projects/<name>/
  (index.md + topic files; index lists when to read each). Never drop a decision for size.
- Edit the file immediately; commit later in batches (several writes per commit, no
  separate "trim" commits). Uncommitted is fine: pkg-sync shows it.
- `Update when:` (top of file): project-specific triggers, e.g. "schedule change →
  Schedule; team decision → Decisions". Missing → add one on next write.
- File name = project's folder name, lowercase (lookup by cwd). Otherwise add an alias in Map.
- New project → add one line to projects/_index.md (Map).
- Migrating (only when working on that project): old docs/ memory files
  (log/journal/decisions/state) + ~/.claude/projects/<dir>/memory → here. Steps: list
  sources → go through all of them, whole date range → collect decision candidates →
  write by topic. End index with `Coverage: <source>: full | partial (<what was skipped>)`;
  never report a partial migration as done.
  Personal design notes, journals, drafts → move whole to docs/<name>/ (secret check first, images too; leave a junction/symlink
  at the old path); projects/<name> keeps the one-line decision + why, plus a `Detail:` pointer.
  Team or public docs (PRD, specs in a code repo) stay in place → one pointer line.
  User-preference memories: skip (future user KB). Then replace the project's
  "write to docs/" rule in its CLAUDE.md with a pointer to PKG.
Copy everything below this comment.
-->
# <name>
Update when:
Goal:
State:
Next:

## Decisions

## Gotchas
