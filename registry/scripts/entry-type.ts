import type { RegistryItem } from 'shadcn/schema'

/** One thing a person can install, as written in a component's `entry.ts`. */
export type Entry = {
  name: string
  type: 'registry:base' | 'registry:ui' | 'registry:lib'
  title: string
  description: string
  /** What people call it elsewhere, and how they ask for it. The MCP server finds it by these. */
  aka?: string[]
  /** Where the docs list it. */
  group?: string
  /** npm packages. UI SDK always with its exact version (ADR 0002). */
  dependencies?: string[]
  /** Other Entries, by name. */
  needs?: string[]
  /** Paths are relative to the Entry's own folder. */
  files: { path: string; type: 'registry:ui' | 'registry:lib'; target: string }[]
  cssVars?: RegistryItem['cssVars']
  css?: RegistryItem['css']
}
