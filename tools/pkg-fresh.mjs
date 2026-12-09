#!/usr/bin/env node
// UserPromptSubmit hook: when the PKG file for this session's cwd changed since
// the session last saw it (or the session never saw it), inject that file's
// header (lines before the first "## ") so old/resumed sessions don't act on a
// stale path or stale State/Next. Silent otherwise. Never blocks the prompt.
// With arg `stop` (Stop hook): mark the file's current version as seen, so the
// session's own edits during a turn are not injected back next prompt.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const PKG = path.dirname(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')))
// Repo paths in the Maps are relative to this. Set PKG_BASE (e.g. ~/code); default: home dir.
const BASE = process.env.PKG_BASE || os.homedir()
const STATE_DIR = path.join(os.homedir(), '.claude', 'pkg-fresh')
const MAX = 1800

const norm = p => path.resolve(p).replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase()
const under = (cwd, dir) => cwd === dir || cwd.startsWith(dir + '/')

function longest(cwd, entries) {
  let best = null
  for (const e of entries) if (under(cwd, e.dir) && (!best || e.dir.length > best.dir.length)) best = e
  return best
}

// Returns the PKG memory file for cwd (absolute), or null.
function resolve(cwd) {
  const univ = norm(path.join(BASE, 'Univ'))
  if (under(cwd, univ)) {
    // "- OS (...) — 26-2/os/index.md — Univ/26-2/os/ — ..."
    const lines = fs.readFileSync(path.join(PKG, 'univ', '_index.md'), 'utf8').split('\n')
    const entries = []
    for (const l of lines) {
      const f = l.split(' — ')
      if (!l.startsWith('- ') || f.length < 3) continue
      entries.push({ dir: norm(path.join(BASE, f[2].trim())), file: path.join(PKG, 'univ', f[1].trim()) })
    }
    const hit = longest(cwd, entries)
    return hit ? hit.file : path.join(PKG, 'univ', '_index.md')
  }
  // "- example [active] code/example — ..."
  const lines = fs.readFileSync(path.join(PKG, 'projects', '_index.md'), 'utf8').split('\n')
  const entries = []
  for (const l of lines) {
    const m = /^- (\S+) \[[^\]]*\] (\S+) —/.exec(l)
    if (m) entries.push({ dir: norm(path.join(BASE, m[2])), name: m[1] })
  }
  const hit = longest(cwd, entries)
  if (!hit) return null
  const split = path.join(PKG, 'projects', hit.name, 'index.md')
  return fs.existsSync(split) ? split : path.join(PKG, 'projects', hit.name + '.md')
}

function main(input) {
  const { session_id: sid, cwd } = JSON.parse(input || '{}')
  if (!sid || !cwd) return
  const file = resolve(norm(cwd))
  if (!file || !fs.existsSync(file)) return
  const mtime = fs.statSync(file).mtimeMs
  fs.mkdirSync(STATE_DIR, { recursive: true })
  const stateFile = path.join(STATE_DIR, sid.replace(/[^\w-]/g, '') + '.json')
  let seen = {}
  try { seen = JSON.parse(fs.readFileSync(stateFile, 'utf8')) } catch {}
  if (seen[file] === mtime) return
  const first = !(file in seen)
  seen[file] = mtime
  fs.writeFileSync(stateFile, JSON.stringify(seen))
  if (process.argv[2] === 'stop') return
  let head = fs.readFileSync(file, 'utf8').split(/\n## /)[0].trim()
  if (head.length > MAX) head = head.slice(0, MAX) + ' …'
  const rel = path.relative(PKG, file).replace(/\\/g, '/')
  const why = first ? 'not yet seen by this session' : 'changed outside your last turn, e.g. by another session'
  const ctx = `[pkg-fresh] PKG memory file for this folder: ${rel} (${why}). ` +
    `Use this path, not one remembered from earlier context. Current header:\n${head}`
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: ctx } }))
}

let buf = ''
process.stdin.on('data', d => (buf += d)).on('end', () => {
  try { main(buf) } catch {}
  process.exit(0)
})
