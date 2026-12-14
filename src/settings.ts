import type { Preset } from './simulation/colony'
import type { View } from './simulation/exhibit'

export type AudioMode = 'silent' | 'ambient' | 'focus'
export type Speed = 0 | .5 | 1 | 2 | 4
export type Settings = {
  view: View; speed: Speed; preset: Preset; master: number; ambient: number;
  muted: boolean; audio: AudioMode; zoom: number; focus: boolean; labels: boolean;
}
export const defaults: Settings = {
  view: 'natural', speed: 1, preset: 'starter', master: .65, ambient: .38,
  muted: false, audio: 'silent', zoom: 1, focus: false, labels: true,
}
const key = 'koloni.settings.v1'
function choice<T>(value: unknown, valid: T[], fallback: T) {
  return valid.includes(value as T) ? value as T : fallback
}
function scalar(value: unknown, min: number, max: number, fallback: number) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback
}
export function readSettings(): Settings {
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (typeof raw !== 'object' || raw === null) return defaults
    return {
      view: choice(raw.view, ['natural', 'observation', 'night', 'documentary'], defaults.view),
      speed: choice(raw.speed, [0, .5, 1, 2, 4], defaults.speed),
      preset: choice(raw.preset, ['starter', 'growing', 'large', 'focus', 'documentary'], defaults.preset),
      master: scalar(raw.master, 0, 1, defaults.master),
      ambient: scalar(raw.ambient, 0, 1, defaults.ambient),
      zoom: scalar(raw.zoom, 1, 3.5, defaults.zoom),
      audio: choice(raw.audio, ['silent', 'ambient', 'focus'], defaults.audio),
      muted: typeof raw.muted === 'boolean' ? raw.muted : defaults.muted,
      focus: typeof raw.focus === 'boolean' ? raw.focus : defaults.focus,
      labels: typeof raw.labels === 'boolean' ? raw.labels : defaults.labels,
    }
  } catch {
    return defaults
  }
}
export function saveSettings(settings: Settings) {
  try { localStorage.setItem(key, JSON.stringify(settings)) } catch { /* The current session continues. */ }
}
