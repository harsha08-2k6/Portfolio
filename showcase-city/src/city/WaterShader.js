import * as THREE from 'three';

const WATER_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uWaveAmp;
  uniform float uWaveFreq;

  varying vec2 vUv;
  varying float vWave;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);

    float w1 = sin(worldPosition.x * uWaveFreq + uTime * 1.35) * cos(worldPosition.z * uWaveFreq * 0.85 + uTime * 1.05);
    float w2 = sin((worldPosition.x + worldPosition.z) * uWaveFreq * 1.6 - uTime * 1.7) * 0.45;
    float wave = (w1 + w2) * uWaveAmp;

    worldPosition.y += wave;
    vWave = wave;
    vWorldPos = worldPosition.xyz;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const WATER_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uNightMix;
  uniform vec3 uShallowColor;
  uniform vec3 uDeepColor;
  uniform vec3 uFoamColor;
  uniform vec3 uSkyColor;
  uniform float uOpacity;
  uniform float uFoamThreshold;
  uniform float uIsPond;

  varying vec2 vUv;
  varying float vWave;
  varying vec3 vWorldPos;

  void main() {
    float ripple1 = sin(vWorldPos.x * 0.85 + uTime * 1.55) * cos(vWorldPos.z * 0.75 - uTime * 1.2);
    float ripple2 = sin(vWorldPos.x * 1.85 - vWorldPos.z * 1.4 + uTime * 2.05) * 0.45;
    float pattern = ripple1 * 0.65 + ripple2 * 0.35;

    float radial = clamp(length(vUv - 0.5) * 2.0, 0.0, 1.0);

    float depthMix = uIsPond > 0.5
      ? clamp((1.0 - radial) * 0.35 + (0.5 - pattern * 0.25) * 0.3, 0.0, 1.0)
      : clamp(radial * 0.75 + (0.5 - pattern * 0.25) * 0.25, 0.0, 1.0);

    vec3 shallow = mix(uShallowColor, vec3(0.055, 0.21, 0.31), uNightMix);
    vec3 deep = mix(uDeepColor, vec3(0.015, 0.075, 0.145), uNightMix);
    vec3 sky = mix(uSkyColor, vec3(0.18, 0.32, 0.52), uNightMix);
    vec3 foam = mix(uFoamColor, vec3(0.55, 0.72, 0.90), uNightMix);

    vec3 baseColor = mix(shallow, deep, depthMix);

    // Soft sky / moonlit reflection
    float skyFactor = smoothstep(0.15, 0.85, pattern * 0.5 + 0.5) * mix(0.26, 0.34, uNightMix);
    vec3 color = mix(baseColor, sky, skyFactor);

    // Subtle moonlight shimmer at night
    float moonShimmer = smoothstep(0.68, 0.96, pattern) * uNightMix * 0.22;
    color += vec3(0.55, 0.75, 1.0) * moonShimmer;

    // Crest & shoreline foam highlights
    float shoreFoam = uIsPond > 0.5
      ? smoothstep(0.84, 0.98, radial) * 0.55
      : 0.0;
    float crestFoam = smoothstep(uFoamThreshold, uFoamThreshold + 0.22, pattern + vWave * 3.2) * mix(0.38, 0.22, uNightMix);
    color = mix(color, foam, clamp(shoreFoam + crestFoam, 0.0, 0.65));

    gl_FragColor = vec4(color, uOpacity);
  }
`;

export function createWaterMaterial({
  shallowColor = '#38a3b8',
  deepColor = '#0d4f6c',
  foamColor = '#d7f4fa',
  skyColor = '#bce8f7',
  waveAmp = 0.055,
  waveFreq = 0.42,
  opacity = 1.0,
  foamThreshold = 0.58,
  isPond = false,
} = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uNightMix: { value: 0 },
      uShallowColor: { value: new THREE.Color(shallowColor) },
      uDeepColor: { value: new THREE.Color(deepColor) },
      uFoamColor: { value: new THREE.Color(foamColor) },
      uSkyColor: { value: new THREE.Color(skyColor) },
      uWaveAmp: { value: waveAmp },
      uWaveFreq: { value: waveFreq },
      uOpacity: { value: opacity },
      uFoamThreshold: { value: foamThreshold },
      uIsPond: { value: isPond ? 1.0 : 0.0 },
    },
    vertexShader: WATER_VERTEX_SHADER,
    fragmentShader: WATER_FRAGMENT_SHADER,
    transparent: opacity < 1.0,
    depthWrite: true,
  });
}
