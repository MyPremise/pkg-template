export type Sync = {
  /** latest | legacy | unpushed | legacy+unpushed | unknown */
  label: string
  behind: number
  ahead: number
  dirty: number
  isOffline: boolean
  checkedAt: number
}

declare module 'claude-code' {
  interface PluginState {
    'pkg-sync': { sync: Sync | null }
  }
}
