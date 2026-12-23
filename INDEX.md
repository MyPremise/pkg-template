# PKG: project memory for Claude
Only what repo/git/live machine can't tell: why, intent, next, gotchas.
Overrides per-project docs/ memory rules.

- Read: projects/<cwd folder name, lowercase>.md (or, if split, projects/<name>/index.md → its Files list says which sub-file to read). Not found → projects/_index.md (Map): the line whose folder holds cwd; a [group] line → <name>/_index.md, then the file its item line for cwd names. Facts are dated; verify if stale.
- docs/<name>/ (some projects) = full design notes and discussion record; a projects/ line is only a summary. Asked why, how exactly, what was rejected, or for advice on a choice or change ("recommend…", "how about X?") → before answering, Grep docs/<name>/ and read only the matching part, even if the line seems to answer; never read it whole. Never say "not recorded" before that. Current state comes from projects/; on conflict projects/ wins.
- Before answering a fact (date, deadline, number), re-read the PKG file even if this session wrote it; on conflict, check the source and fix PKG.
- Resumed an old session (its last activity predates PKG dates or changed files)? Re-read PKG and the changed files before answering; old session context may be stale.
- No PKG file but old docs/ memory or auto-memory exists: migrate it now, per projects/_template.md.
- Write NOW (don't defer to "session end"; it never comes) when: a date/deadline/number is learned, the user decides something, or the file's `Update when:` line fires. Milestone, direction change or superseded decision → also append history/<name>.md in the same turn. A turn that changed project state ends with the State/Next edit, before the final answer (make it the last plan step); "push PKG" is not the trigger. Rules: _template.md.
- Save a decision with its why. User gave none → ask once, one short question at the end of the reply; still none → write `why: not given`. Never invent one.
- Commit later, batched; uncommitted edits are fine. Pull/push ONLY when the user says so.
- Never store: code structure, history, commands, general knowledge, secrets.
- history/<name>.md: blog record, Korean, append-only (`>>` only). Never read unless asked.
