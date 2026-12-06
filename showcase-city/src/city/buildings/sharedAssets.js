import * as THREE from 'three';
import { PALETTE } from '../palette';

/**
 * Shared singleton materials & unit geometries for all city buildings.
 * Eliminates redundant GPU allocations and material state switches across 40+ buildings.
 */
export const SHARED_MATERIALS = {
  sidewalk: new THREE.MeshStandardMaterial({ color: PALETTE.sidewalk, roughness: 0.85, flatShading: true }),
  stoneLight: new THREE.MeshStandardMaterial({ color: PALETTE.stoneLight, roughness: 0.8, flatShading: true }),
  wallLitSW: new THREE.MeshStandardMaterial({ color: PALETTE.wallLitSW, roughness: 0.8, flatShading: true }),
  wallTrim: new THREE.MeshStandardMaterial({ color: PALETTE.wallTrim, roughness: 0.75, flatShading: true }),
  wallShadedSE: new THREE.MeshStandardMaterial({ color: PALETTE.wallShadedSE, roughness: 0.75, flatShading: true }),
  wallDeep: new THREE.MeshStandardMaterial({ color: PALETTE.wallDeep, roughness: 0.85, flatShading: true }),
  roofLit: new THREE.MeshStandardMaterial({ color: PALETTE.roofLit, roughness: 0.7, flatShading: true }),
  roofSecondary: new THREE.MeshStandardMaterial({ color: PALETTE.roofSecondary, roughness: 0.75, flatShading: true }),
  metalDark: new THREE.MeshStandardMaterial({ color: '#243830', roughness: 0.45, metalness: 0.4, flatShading: true }),
  glassReflective: new THREE.MeshStandardMaterial({
    color: '#173e34',
    roughness: 0.18,
    metalness: 0.55,
    flatShading: true,
  }),
  glassRail: new THREE.MeshStandardMaterial({
    color: '#93c5fd',
    roughness: 0.15,
    metalness: 0.25,
    transparent: true,
    opacity: 0.48,
  }),

  // Varied window & entrance materials (driven smoothly by updateBuildingNightLighting)
  windowDark: new THREE.MeshStandardMaterial({
    color: PALETTE.windowDark,
    emissive: '#071410',
    emissiveIntensity: 0.05,
    roughness: 0.25,
    metalness: 0.35,
    flatShading: true,
  }),
  windowDeep: new THREE.MeshStandardMaterial({ color: PALETTE.windowDeep, roughness: 0.25, metalness: 0.3 }),
  windowFrame: new THREE.MeshStandardMaterial({ color: PALETTE.windowFrame, roughness: 0.6, flatShading: true }),
  windowAmberSoft: new THREE.MeshStandardMaterial({
    color: PALETTE.windowAmber,
    emissive: PALETTE.windowAmber,
    emissiveIntensity: 0.35,
    roughness: 0.3,
  }),
  windowLitWarm: new THREE.MeshStandardMaterial({
    color: '#f5a623',
    emissive: '#f59e0b',
    emissiveIntensity: 0.35,
    roughness: 0.3,
  }),
  windowLitSoft: new THREE.MeshStandardMaterial({
    color: '#fef08a',
    emissive: '#fde047',
    emissiveIntensity: 0.2,
    roughness: 0.35,
  }),
  windowLitCool: new THREE.MeshStandardMaterial({
    color: '#7dd3fc',
    emissive: '#38bdf8',
    emissiveIntensity: 0.12,
    roughness: 0.3,
  }),
  entranceGlow: new THREE.MeshStandardMaterial({
    color: '#fbbf24',
    emissive: '#f59e0b',
    emissiveIntensity: 0.25,
    roughness: 0.3,
  }),

  grassDark: new THREE.MeshStandardMaterial({ color: PALETTE.grassDark, roughness: 0.85, flatShading: true }),
  grassMid: new THREE.MeshStandardMaterial({ color: PALETTE.grassMid, roughness: 0.85, flatShading: true }),
  grassLight: new THREE.MeshStandardMaterial({ color: PALETTE.grassLight, roughness: 0.8, flatShading: true }),
  woodWarm: new THREE.MeshStandardMaterial({ color: PALETTE.woodWarm, roughness: 0.85, flatShading: true }),
  accentCoral: new THREE.MeshStandardMaterial({ color: PALETTE.accentCoral, roughness: 0.6, flatShading: true }),
  waterShallow: new THREE.MeshStandardMaterial({ color: PALETTE.waterShallow, roughness: 0.25, metalness: 0.15 }),
  waterFoam: new THREE.MeshStandardMaterial({ color: PALETTE.waterFoam, roughness: 0.2 }),
  flowerPink: new THREE.MeshStandardMaterial({ color: PALETTE.flowerPink, roughness: 0.7, flatShading: true }),
  flowerYellow: new THREE.MeshStandardMaterial({ color: PALETTE.flowerYellow, roughness: 0.7, flatShading: true }),
  flowerCoral: new THREE.MeshStandardMaterial({ color: PALETTE.flowerCoral, roughness: 0.7, flatShading: true }),
  flowerLavender: new THREE.MeshStandardMaterial({ color: PALETTE.flowerLavender, roughness: 0.7, flatShading: true }),
  skin: new THREE.MeshStandardMaterial({ color: '#f1c29b', roughness: 0.75, flatShading: true }),
  pantsDark: new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.85, flatShading: true }),
  sandDry: new THREE.MeshStandardMaterial({ color: '#e6d5ad', roughness: 0.92, flatShading: true }),
  sandWet: new THREE.MeshStandardMaterial({ color: '#b89f72', roughness: 0.65, flatShading: true }),
  beachCoral: new THREE.MeshStandardMaterial({ color: '#fb7185', roughness: 0.7, flatShading: true }),
  beachTeal: new THREE.MeshStandardMaterial({ color: '#2dd4bf', roughness: 0.7, flatShading: true }),
  beachAmber: new THREE.MeshStandardMaterial({ color: '#fbbf24', roughness: 0.7, flatShading: true }),
};

/**
 * Smoothly updates shared window & entrance sconce emissive intensities for Day (0) -> Night (1)
 * with zero per-frame allocations or React re-renders.
 */
export function updateBuildingNightLighting(nightMix = 0) {
  const m = nightMix <= 0 ? 0 : nightMix >= 1 ? 1 : nightMix;
  SHARED_MATERIALS.windowAmberSoft.emissiveIntensity = 0.35 + m * 1.15;
  SHARED_MATERIALS.windowLitWarm.emissiveIntensity = 0.35 + m * 1.2;
  SHARED_MATERIALS.windowLitSoft.emissiveIntensity = 0.2 + m * 0.95;
  SHARED_MATERIALS.windowLitCool.emissiveIntensity = 0.12 + m * 0.85;
  SHARED_MATERIALS.windowDark.emissiveIntensity = 0.05 + m * 0.12;
  SHARED_MATERIALS.entranceGlow.emissiveIntensity = 0.25 + m * 1.5;
}

export const SHARED_GEOMETRIES = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl8: new THREE.CylinderGeometry(1, 1, 1, 8),
  cyl12: new THREE.CylinderGeometry(1, 1, 1, 12),
  cyl16: new THREE.CylinderGeometry(1, 1, 1, 16),
  cyl20: new THREE.CylinderGeometry(1, 1, 1, 20),
  cyl24: new THREE.CylinderGeometry(1, 1, 1, 24),
  cone8: new THREE.ConeGeometry(1, 1, 8),
  cone10: new THREE.ConeGeometry(1, 1, 10),
  cone12: new THREE.ConeGeometry(1, 1, 12),
  cone14: new THREE.ConeGeometry(1, 1, 14),
  dodec: new THREE.DodecahedronGeometry(1, 0),
  sphereHead: new THREE.SphereGeometry(0.14, 10, 10),
  sphereHair: new THREE.SphereGeometry(0.148, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
  ringFoot: new THREE.RingGeometry(0.38, 0.48, 24),
};
