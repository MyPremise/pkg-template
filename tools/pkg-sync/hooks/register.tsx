import { atom, read, update } from 'claude-code'
import type { Engine, Register } from 'claude-code'

import type { Sync } from '../types'

const EVERY_MS = 60_000

const sync = atom({ plugin: 'pkg-sync', key: 'sync' } as const, null)

async function check($: Engine, repo: string): Promise<void> {
  const fetch = await $.process
    .run(['git', 'fetch', '-q', 'origin'], { cwd: repo, timeoutMs: 20_000 })
    .catch(() => null)
  const st = await $.process
    .run(['git', 'status', '--porcelain=v2', '--branch'], { cwd: repo })
    .catch(() => null)
  if (st === null || st.exitCode !== 0) {
    await update($, sync, () => null)
    $.ui.status('PKG: unknown')
    return
  }
  let ahead = 0
  let behind = 0
  let dirty = 0
  for (const line of st.stdout.split('\n')) {
    const ab = /^# branch\.ab \+(\d+) -(\d+)/.exec(line)
    if (ab) {
      ahead = Number(ab[1])
      behind = Number(ab[2])
    } else if (line !== '' && !line.startsWith('#')) {
      dirty += 1
    }
  }
  const isOffline = fetch === null || fetch.exitCode !== 0
  const parts: string[] = []
  if (behind > 0) parts.push('legacy')
  if (ahead > 0 || dirty > 0) parts.push('unpushed')
  const label = parts.length > 0 ? parts.join('+') : isOffline ? 'unknown' : 'latest'
  const next: Sync = { label, behind, ahead, dirty, isOffline, checkedAt: await $.clock.now() }
  await update($, sync, () => next)
  $.ui.status(`PKG: ${label}`)
}

export const register: Register = (on, options) => {
  const repo = String(options.repoPath)
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    void check($, repo)
    $.clock.every(EVERY_MS, () => check($, repo))
    return result
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const s = await read($, sync)
    if (s === null || e.props.hasSurvey) {
      return next(e)
    }
    const { Box, Button, Text } = $.ui.resolve(e)
    const detail = [
      s.behind > 0 ? `↓${s.behind}` : '',
      s.ahead > 0 ? `↑${s.ahead}` : '',
      s.dirty > 0 ? `${s.dirty} changed` : '',
      s.isOffline ? 'offline' : '',
    ]
      .filter(x => x !== '')
      .join(' ')
    return (
      <Box>
        <Text color={s.label === 'latest' ? 'green' : 'yellow'}>PKG: {s.label}</Text>
        <Text dimColor>{detail === '' ? ' ' : ` ${detail} `}</Text>
        <Button key="refresh" label="↻" onPress={() => check($, repo)} />
      </Box>
    )
  })
}
