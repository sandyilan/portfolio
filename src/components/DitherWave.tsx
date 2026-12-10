"use client";

import React, { useEffect, useLayoutEffect, useRef } from "react";
import * as THREE from "three";

const vertexShader = `
precision highp float;

void main() {
  gl_Position = vec4(position, 1.0);
}
`;

const fragmentShader = `
precision highp float;

uniform vec2  resolution;
uniform float time;
uniform float waveSpeed;
uniform float waveFrequency;
uniform float waveAmplitude;
uniform vec3  waveColor;
uniform vec3  bgColor;
uniform int   isLight;
uniform vec2  mousePos;
uniform int   enableMouseInteraction;
uniform float mouseRadius;
uniform float mouseStrength;
uniform float colorNum;
uniform float pixelSize;
uniform int   disableEdgeFade;

vec4 mod289(vec4 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
vec2 fade(vec2 t) { return t*t*t*(t*(t*6.0-15.0)+10.0); }

float cnoise(vec2 P) {
  vec4 Pi = floor(P.xyxy) + vec4(0.0, 0.0, 1.0, 1.0);
  vec4 Pf = fract(P.xyxy) - vec4(0.0, 0.0, 1.0, 1.0);
  Pi = mod289(Pi);
  vec4 ix = Pi.xzxz, iy = Pi.yyww;
  vec4 fx = Pf.xzxz, fy = Pf.yyww;
  vec4 i = permute(permute(ix) + iy);
  vec4 gx = fract(i * (1.0/41.0)) * 2.0 - 1.0;
  vec4 gy = abs(gx) - 0.5;
  vec4 tx = floor(gx + 0.5);
  gx = gx - tx;
  vec2 g00 = vec2(gx.x, gy.x), g10 = vec2(gx.y, gy.y);
  vec2 g01 = vec2(gx.z, gy.z), g11 = vec2(gx.w, gy.w);
  vec4 norm = taylorInvSqrt(vec4(dot(g00,g00), dot(g01,g01), dot(g10,g10), dot(g11,g11)));
  g00 *= norm.x; g01 *= norm.y; g10 *= norm.z; g11 *= norm.w;
  float n00 = dot(g00, vec2(fx.x, fy.x));
  float n10 = dot(g10, vec2(fx.y, fy.y));
  float n01 = dot(g01, vec2(fx.z, fy.z));
  float n11 = dot(g11, vec2(fx.w, fy.w));
  vec2 fade_xy = fade(Pf.xy);
  vec2 n_x = mix(vec2(n00, n01), vec2(n10, n11), fade_xy.x);
  return 2.3 * mix(n_x.x, n_x.y, fade_xy.y);
}

const int OCTAVES = 4;
float fbm(vec2 p) {
  float value = 0.0, amp = 1.0, freq = waveFrequency;
  for (int i = 0; i < OCTAVES; i++) {
    value += amp * abs(cnoise(p));
    p *= freq;
    amp *= waveAmplitude;
  }
  return value;
}

float pattern(vec2 p) {
  return fbm(p + fbm(p - time * waveSpeed));
}

const float bayer8x8[64] = float[64](
   0.0/64.0, 48.0/64.0, 12.0/64.0, 60.0/64.0,  3.0/64.0, 51.0/64.0, 15.0/64.0, 63.0/64.0,
  32.0/64.0, 16.0/64.0, 44.0/64.0, 28.0/64.0, 35.0/64.0, 19.0/64.0, 47.0/64.0, 31.0/64.0,
   8.0/64.0, 56.0/64.0,  4.0/64.0, 52.0/64.0, 11.0/64.0, 59.0/64.0,  7.0/64.0, 55.0/64.0,
  40.0/64.0, 24.0/64.0, 36.0/64.0, 20.0/64.0, 43.0/64.0, 27.0/64.0, 39.0/64.0, 23.0/64.0,
   2.0/64.0, 50.0/64.0, 14.0/64.0, 62.0/64.0,  1.0/64.0, 49.0/64.0, 13.0/64.0, 61.0/64.0,
  34.0/64.0, 18.0/64.0, 46.0/64.0, 30.0/64.0, 33.0/64.0, 17.0/64.0, 45.0/64.0, 29.0/64.0,
  10.0/64.0, 58.0/64.0,  6.0/64.0, 54.0/64.0,  9.0/64.0, 57.0/64.0,  5.0/64.0, 53.0/64.0,
  42.0/64.0, 26.0/64.0, 38.0/64.0, 22.0/64.0, 41.0/64.0, 25.0/64.0, 37.0/64.0, 21.0/64.0
);

float applyDitherScalar(float val) {
  vec2 sc = floor(gl_FragCoord.xy / pixelSize);
  int x = int(mod(sc.x, 8.0));
  int y = int(mod(sc.y, 8.0));
  float threshold = bayer8x8[y * 8 + x] - 0.25;
  float s = 1.0 / (colorNum - 1.0);
  val += threshold * s;
  val = clamp(val - 0.2, 0.0, 1.0);
  return floor(val * (colorNum - 1.0) + 0.5) / (colorNum - 1.0);
}

vec3 applyDither(vec3 color) {
  vec2 sc = floor(gl_FragCoord.xy / pixelSize);
  int x = int(mod(sc.x, 8.0));
  int y = int(mod(sc.y, 8.0));
  float threshold = bayer8x8[y * 8 + x] - 0.25;
  float s = 1.0 / (colorNum - 1.0);
  color += threshold * s;
  color = clamp(color - 0.2, 0.0, 1.0);
  return floor(color * (colorNum - 1.0) + 0.5) / (colorNum - 1.0);
}

void main() {
  vec2 pixelCoord = floor(gl_FragCoord.xy / pixelSize) * pixelSize;
  vec2 uv = pixelCoord / resolution.xy;
  uv -= 0.5;
  uv.x *= resolution.x / resolution.y;

  float f = pattern(uv);

  if (enableMouseInteraction == 1 && mouseRadius > 0.0) {
    vec2 mouseNDC = (mousePos / resolution - 0.5) * vec2(1.0, -1.0);
    mouseNDC.x *= resolution.x / resolution.y;
    float dist = length(uv - mouseNDC);
    float shade = 1.0 - smoothstep(0.0, mouseRadius, dist);
    f -= mouseStrength * 0.42 * shade;
  }

  if (disableEdgeFade == 0) {
    vec2 rawUV = pixelCoord / resolution.xy;
    float edgeFade = smoothstep(0.0, 0.3, rawUV.y)
                   * smoothstep(1.0, 0.95, rawUV.y);
    f *= edgeFade;
  }

  if (isLight == 1) {
    float df = applyDitherScalar(clamp(f * 0.72, 0.0, 1.0));
    vec3 col = mix(bgColor, waveColor, df * 0.68);
    gl_FragColor = vec4(col, smoothstep(0.0, 0.05, df));
  } else {
    vec3 col = applyDither(mix(bgColor, waveColor, clamp(f, 0.0, 1.25)));
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    gl_FragColor = vec4(col, smoothstep(0.0, 0.05, lum));
  }
}
`;

const BAYER8 = [
  0, 48, 12, 60, 3, 51, 15, 63, 32, 16, 44, 28, 35, 19, 47, 31, 8, 56, 4, 52,
  11, 59, 7, 55, 40, 24, 36, 20, 43, 27, 39, 23, 2, 50, 14, 62, 1, 49, 13, 61,
  34, 18, 46, 30, 33, 17, 45, 29, 10, 58, 6, 54, 9, 57, 5, 53, 42, 26, 38, 22,
  41, 25, 37, 21,
];

function start2DFallback(
  container: HTMLDivElement,
  waveColor: [number, number, number],
  bgColor: [number, number, number],
  isLight: boolean,
  pixelSize: number,
  colorNum: number,
  waveSpeed: number,
  disableEdgeFade: boolean,
  disableAnimation: boolean,
  enableMouseInteraction: boolean,
  mouseRadius: number,
  syncRef: React.MutableRefObject<
    ((w: [number, number, number], b: [number, number, number], l: boolean) => void) | null
  >
) {
  let curWave = waveColor;
  let curBg = bgColor;
  let curLight = isLight;
  syncRef.current = (w, b, l) => {
    curWave = w;
    curBg = b;
    curLight = l;
  };
  const canvas = document.createElement("canvas");
  canvas.style.display = "block";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  container.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const step = Math.max(2, Math.round(pixelSize));
  let frameId = 0;
  const start = performance.now();
  let mouseX = -9999;
  let mouseY = -9999;
  let mouseStrength = 0;
  let targetStrength = 0;

  const onPointerMove = (e: PointerEvent) => {
    if (!enableMouseInteraction) return;
    const rect = container.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
    targetStrength =
      mouseY >= -60 && mouseY <= rect.height + 120 ? 1 : 0.25;
  };

  if (enableMouseInteraction) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
  }

  const render = () => {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    mouseStrength += (targetStrength - mouseStrength) * 0.1;
    const t = disableAnimation
      ? 0
      : ((performance.now() - start) / 1000) * waveSpeed * 6;
    const img = ctx.createImageData(w, h);
    const data = img.data;
    const steps = Math.max(1, colorNum - 1);
    const radiusPx = Math.max(1, mouseRadius * h);

    for (let y = 0; y < h; y += step) {
      const ny = y / h;
      const edgeFade = disableEdgeFade
        ? 1
        : Math.min(1, Math.max(0, (1 - ny) / 0.35)) *
          Math.min(1, Math.max(0, ny / 0.08));

      for (let x = 0; x < w; x += step) {
        const nx = (x / w - 0.5) * (w / Math.max(1, h));
        const wave =
          Math.abs(Math.sin(nx * 3.1 + ny * 2.2 - t)) * 0.55 +
          Math.abs(Math.cos(nx * 5.7 - ny * 4.1 + t * 0.8)) * 0.35;

        let shadeDrop = 0;
        if (enableMouseInteraction && mouseRadius > 0 && mouseStrength > 0.01) {
          const dx = x - mouseX;
          const dy = y - mouseY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < radiusPx) {
            shadeDrop = mouseStrength * 0.42 * (1 - dist / radiusPx);
          }
        }

        const f = Math.min(1.25, Math.max(0, (wave - shadeDrop) * edgeFade));
        const bx = Math.floor(x / step) & 7;
        const by = Math.floor(y / step) & 7;
        const threshold = BAYER8[by * 8 + bx] / 64 - 0.25;

        const quant = (v: number) => {
          const c = Math.min(1, Math.max(0, v + threshold / steps - 0.2));
          return Math.round((Math.floor(c * steps + 0.5) / steps) * 255);
        };

        let r = 0,
          g = 0,
          b = 0,
          a = 255;

        if (curLight) {
          const q = quant(Math.min(1, f * 0.72)) / 255;
          r = Math.round((curBg[0] + (curWave[0] - curBg[0]) * q * 0.68) * 255);
          g = Math.round((curBg[1] + (curWave[1] - curBg[1]) * q * 0.68) * 255);
          b = Math.round((curBg[2] + (curWave[2] - curBg[2]) * q * 0.68) * 255);
          a = Math.round(Math.min(1, q / 0.05) * 255);
        } else {
          const rBase = curBg[0] + (curWave[0] - curBg[0]) * f;
          const gBase = curBg[1] + (curWave[1] - curBg[1]) * f;
          const bBase = curBg[2] + (curWave[2] - curBg[2]) * f;
          r = quant(rBase);
          g = quant(gBase);
          b = quant(bBase);
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          a = Math.round(Math.min(1, lum / 0.05) * 255);
        }

        for (let dy = 0; dy < step && y + dy < h; dy++) {
          for (let dx = 0; dx < step && x + dx < w; dx++) {
            const idx = ((y + dy) * w + (x + dx)) * 4;
            data[idx] = r;
            data[idx + 1] = g;
            data[idx + 2] = b;
            data[idx + 3] = a;
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    if (!disableAnimation) {
      frameId = requestAnimationFrame(render);
    }
  };

  render();

  return () => {
    cancelAnimationFrame(frameId);
    if (enableMouseInteraction) {
      window.removeEventListener("pointermove", onPointerMove);
    }
    if (canvas.parentNode === container) {
      container.removeChild(canvas);
    }
  };
}

export interface DitherWaveProps {
  waveColor?: [number, number, number];
  bgColor?: [number, number, number];
  isLight?: boolean;
  disableAnimation?: boolean;
  enableMouseInteraction?: boolean;
  mouseRadius?: number;
  colorNum?: number;
  pixelSize?: number;
  waveAmplitude?: number;
  waveFrequency?: number;
  waveSpeed?: number;
  disableEdgeFade?: boolean;
}

export default function DitherWave({
  waveColor = [0.5, 0.5, 0.5],
  bgColor = [0.051, 0.024, 0.016],
  isLight = false,
  disableAnimation = false,
  enableMouseInteraction = true,
  mouseRadius = 1,
  colorNum = 4,
  pixelSize = 2,
  waveAmplitude = 0.3,
  waveFrequency = 3,
  waveSpeed = 0.05,
  disableEdgeFade = false,
}: DitherWaveProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const webglSyncRef = useRef<
    ((w: [number, number, number], b: [number, number, number], l: boolean) => void) | null
  >(null);

  useLayoutEffect(() => {
    webglSyncRef.current?.(waveColor, bgColor, isLight);
  }, [waveColor, bgColor, isLight]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return start2DFallback(
        container,
        waveColor,
        bgColor,
        isLight,
        pixelSize,
        colorNum,
        waveSpeed,
        disableEdgeFade,
        disableAnimation,
        enableMouseInteraction,
        mouseRadius,
        webglSyncRef
      );
    }

    renderer.setPixelRatio(1);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      time: { value: 0 },
      resolution: { value: new THREE.Vector2(1, 1) },
      waveSpeed: { value: waveSpeed },
      waveFrequency: { value: waveFrequency },
      waveAmplitude: { value: waveAmplitude },
      waveColor: { value: new THREE.Vector3(...waveColor) },
      bgColor: { value: new THREE.Vector3(...bgColor) },
      isLight: { value: isLight ? 1 : 0 },
      mousePos: { value: new THREE.Vector2(0, 0) },
      enableMouseInteraction: { value: enableMouseInteraction ? 1 : 0 },
      mouseRadius: { value: mouseRadius },
      mouseStrength: { value: 0 },
      colorNum: { value: colorNum },
      pixelSize: { value: pixelSize },
      disableEdgeFade: { value: disableEdgeFade ? 1 : 0 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      uniforms,
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const updateSize = () => {
      const width = container.clientWidth || 1;
      const height = container.clientHeight || 1;
      renderer.setSize(width, height, false);
      uniforms.resolution.value.set(width, height);
    };
    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(container);

    const targetMouse = new THREE.Vector2(0, 0);
    let targetStrength = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (!enableMouseInteraction) return;
      const rect = container.getBoundingClientRect();
      targetMouse.set(e.clientX - rect.left, e.clientY - rect.top);
      const nearBanner =
        e.clientY >= rect.top - 40 && e.clientY <= rect.bottom + 140;
      targetStrength = nearBanner ? 1 : 0.25;
    };

    const onPointerLeave = () => {
      targetStrength = 0;
    };

    if (enableMouseInteraction) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("mouseleave", onPointerLeave);
    }

    let frameId = 0;
    const startTime = performance.now();

    const renderFrame = () => {
      if (!disableAnimation) {
        uniforms.time.value = (performance.now() - startTime) / 1000;
      }
      if (enableMouseInteraction) {
        uniforms.mousePos.value.lerp(targetMouse, 0.14);
        uniforms.mouseStrength.value +=
          (targetStrength - uniforms.mouseStrength.value) * 0.1;
      }
      renderer.render(scene, camera);
      if (!disableAnimation) {
        frameId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    webglSyncRef.current = (w, b, l) => {
      uniforms.waveColor.value.set(...w);
      uniforms.bgColor.value.set(...b);
      uniforms.isLight.value = l ? 1 : 0;
      renderer.render(scene, camera);
    };

    return () => {
      webglSyncRef.current = null;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      if (enableMouseInteraction) {
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("mouseleave", onPointerLeave);
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    colorNum,
    disableAnimation,
    disableEdgeFade,
    enableMouseInteraction,
    mouseRadius,
    pixelSize,
    waveAmplitude,
    waveFrequency,
    waveSpeed,
  ]);

  return (
    <div
      ref={containerRef}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "hsl(var(--background))",
      }}
    />
  );
}
