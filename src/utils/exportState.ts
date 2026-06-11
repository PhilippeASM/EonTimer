import type { SettingsState } from '../store';
import { Gen3Mode } from './types';

export interface ExportedPhase {
  target: number;
  cal: number;
}

export interface ExportedState {
  schema: 1;
  p1?: ExportedPhase;
  p2?: ExportedPhase;
  p3?: ExportedPhase;
}

/**
 * Builds the export payload (schema v1) for the active tab.
 * Read-only: never touches stores or the timing engine.
 * Returns null when the active tab has nothing to export (Gen 5 / Gen 4,
 * or a Custom timer with no phases).
 */
export function buildExportedState(settings: SettingsState): ExportedState | null {
  const KEYS = ['p1', 'p2', 'p3'] as const;
  if (settings.tabIndex === 2) {
    const { mode, preTimer, targetFrame, calibration } = settings.gen3;
    const state: ExportedState = { schema: 1, p1: { target: Math.round(preTimer), cal: 0 } };
    if (mode === Gen3Mode.STANDARD) {
      state.p2 = { target: Math.round(targetFrame), cal: Math.round(calibration) };
    }
    return state;
  }
  if (settings.tabIndex === 3) {
    const phases = settings.custom.phases.slice(0, KEYS.length);
    if (phases.length === 0) return null;
    const state: ExportedState = { schema: 1 };
    phases.forEach((phase, i) => {
      state[KEYS[i]] = { target: Math.round(phase.target), cal: Math.round(phase.calibration) };
    });
    return state;
  }
  return null;
}
