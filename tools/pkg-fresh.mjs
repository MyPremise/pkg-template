#!/usr/bin/env node
// UserPromptSubmit hook: when the PKG file for this session's cwd changed since
// the session last saw it (or the session never saw it), inject that file's
// header (lines before the first "## ") so old/resumed sessions don't act on a
// stale path or stale State/Next. Silent otherwise. Never blocks the prompt.
// With arg `stop` (Stop hook): mark the file's current version as seen, so the
// session's own edits during a turn are not injected back next prompt.
// Also, once per session: warns when this folder's group item line only has past
// dates (mark a finished item "done" to silence it).
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const PKG = path.dirname(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')))
const MAP = path.join(PKG, 'projects', '_index.md')
const STATE_DIR = path.join(os.homedir(), '.claude', 'pkg-fresh')
const MAX = 1800

const norm = p => path.resolve(p).replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase()
const under = (cwd, dir) => cwd === dir || cwd.startsWith(dir + '/')

function longest(cwd, entries) {
  let best = null
  for (const e of entries) if (under(cwd, e.dir) && (!best || e.dir.length > best.dir.length)) best = e
  return best
}

// Map header "# Map (... repo rel. to ~/code)" says what repo paths are relative to.
function base(map) {
  const m = /rel\. to ([^)\s]+)/.exec(map.split('\n')[0])
  const b = m ? m[1] : process.env.PKG_BASE || '~'
  return b.replace(/^~(?=$|[\/])/, os.homedir())
}

// True when an item line's free text has MM-DD dates, all before today, and no "done".
// A date without a year means the one nearest to today.
function outdated(text, now = new Date()) {
  if (/\bdone\b/i.test(text)) return false
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const days = []
  for (const m of text.matchAll(/(?<![\d-])(?:(\d{4})-)?(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])(?![\d-])/g)) {
    const y = today.getFullYear()
    const years = m[1] ? [+m[1]] : [y - 1, y, y + 1]
    days.push(years.map(v => new Date(v, m[2] - 1, +m[3])).sort((a, b) => Math.abs(a - today) - Math.abs(b - today))[0])
  }
  return days.length > 0 && days.every(d => d < today)
}

// Returns { file, stale }: the PKG memory file for cwd (absolute) and this
// folder's outdated group item line, if any. Null when no Map line matches.
// Map lines: "- example [active] code/example — ..." (project) or
// "- univ [group] Univ — ..." (group: <name>/_index.md has item lines
// "- label — memory file (rel. to <name>/) — folder (rel. to base) — ...").
function resolve(cwd) {
  const map = fs.readFileSync(MAP, 'utf8')
  const BASE = base(map)
  const entries = []
  for (const l of map.split('\n')) {
    const m = /^- (\S+) \[([^\]]*)\] (\S+) —/.exec(l)
    if (m) entries.push({ dir: norm(path.join(BASE, m[3])), name: m[1], group: m[2] === 'group' })
  }
  const hit = longest(cwd, entries)
  if (!hit) return null
  if (hit.group) {
    const index = path.join(PKG, hit.name, '_index.md')
    const items = []
    for (const l of fs.readFileSync(index, 'utf8').split('\n')) {
      const f = l.split(' — ')
      if (l.startsWith('- ') && f.length >= 3) items.push({ dir: norm(path.join(BASE, f[2].trim())), file: path.join(PKG, hit.name, f[1].trim()), line: l, text: f.slice(3).join(' — ') })
    }
    const item = longest(cwd, items)
    if (!item) return { file: index }
    return { file: item.file, stale: outdated(item.text) ? { index, line: item.line } : null }
  }
  const split = path.join(PKG, 'projects', hit.name, 'index.md')
  return { file: fs.existsSync(split) ? split : path.join(PKG, 'projects', hit.name + '.md') }
}

function main(input) {
  const { session_id: sid, cwd } = JSON.parse(input || '{}')
  if (!sid || !cwd) return
  const { file, stale } = resolve(norm(cwd)) || {}
  if (!file || !fs.existsSync(file)) return
  const stop = process.argv[2] === 'stop'
  const mtime = fs.statSync(file).mtimeMs
  fs.mkdirSync(STATE_DIR, { recursive: true })
  const stateFile = path.join(STATE_DIR, sid.replace(/[^\w-]/g, '') + '.json')
  let seen = {}
  try { seen = JSON.parse(fs.readFileSync(stateFile, 'utf8')) } catch {}
  const first = !(file in seen)
  const changed = seen[file] !== mtime
  const warn = !stop && stale && seen.stale !== stale.line
  if (!changed && !warn) return
  seen[file] = mtime
  if (warn) seen.stale = stale.line
  fs.writeFileSync(stateFile, JSON.stringify(seen))
  if (stop) return
  const rel = p => path.relative(PKG, p).replace(/\\/g, '/')
  const out = []
  if (changed) {
    let head = fs.readFileSync(file, 'utf8').split(/\n## /)[0].trim()
    if (head.length > MAX) head = head.slice(0, MAX) + `\n[pkg-fresh] Header cut here (${MAX} of ${head.length} chars). Read ${rel(file)} for the rest before relying on it.`
    const why = first ? 'not yet seen by this session' : 'changed outside your last turn, e.g. by another session'
    out.push(`[pkg-fresh] PKG memory file for this folder: ${rel(file)} (${why}). ` +
      `Use this path, not one remembered from earlier context. Current header:\n${head}`)
  }
  if (warn) {
    out.push(`[pkg-fresh] Every date on this folder's line in ${rel(stale.index)} has passed:\n${stale.line}\n` +
      'Update the line with what you know (next deadline, or "done" if finished). If the outcome is unknown, ask the user; do not guess.')
  }
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: out.join('\n\n') } }))
}

let buf = ''
process.stdin.on('data', d => (buf += d)).on('end', () => {
  try { main(buf) } catch {}
  process.exit(0)
})
