import * as THREE from 'three';
import type { DioramaPreset } from '../../data/gamedev';
import type { SceneThemePalette } from '../shared/threeTheme';

export interface StageTelemetry {
  fps: number;
  triangles: number;
  calls: number;
  seed: number;
  preset: DioramaPreset;
}

export interface GameDevStageController {
  setPreset: (preset: DioramaPreset) => void;
  setWireframe: (enabled: boolean) => void;
  setAutoRotate: (enabled: boolean) => void;
  triggerAction: () => void;
  rerollSeed: () => void;
  dispose: () => void;
}

export interface StageOptions {
  canvas: HTMLCanvasElement;
  initialPreset?: DioramaPreset;
  onTelemetry?: (stats: StageTelemetry) => void;
  onPresetChange?: (preset: DioramaPreset) => void;
}

export interface DioramaContext {
  group: THREE.Group;
  colors: SceneThemePalette;
  seed: number;
  getElapsedTime: () => number;
  spawnBurst: (origin: THREE.Vector3, colorHex: number, count?: number, speed?: number) => void;
  rerollDungeonSeed: () => void;
}

export interface DioramaInstance {
  update: (elapsed: number, dt: number) => void;
  triggerAction: () => void;
  dispose?: () => void;
}

export type DioramaFactory = (ctx: DioramaContext) => DioramaInstance | Promise<DioramaInstance>;
