"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { BlueprintFrame } from "./BlueprintFrame";

/**
 * Narcissus drawn in ASCII, in real depth.
 *
 * narcissus-relief.png holds one bust: R = light, G = depth, B = bronze wreath,
 * A = outline. Every cell of a character grid becomes a point at that depth. The
 * glyph is picked per frame from how much light the cell catches, so the text
 * itself re-shades as the bust slowly sways. Moving the pointer
 * across the bust blows the characters away; they settle back afterwards.
 */

const SRC = "/images/desk/narcissus-relief.png";
const GLYPHS = " .:-=+*xoX#%@";
const TRAIL = 14;
const WORLD_W = 3;

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uIntro;
  uniform float uCell;
  uniform float uAspect;
  uniform vec3 uLight;
  uniform vec3 uTrail[${TRAIL}];

  attribute vec3 aNormal;
  attribute vec4 aInfo; // light, wreath, random, looseness

  varying float vGlyph;
  varying float vShade;
  varying float vWreath;
  varying float vAlpha;

  vec3 drift(vec3 p) {
    return vec3(
      sin(p.y * 7.0 + uTime * 1.3) + sin(p.z * 9.0 - uTime),
      sin(p.x * 8.0 - uTime * 1.1) + sin(p.z * 6.0 + uTime * 0.8),
      sin(p.x * 6.0 + p.y * 5.0 + uTime)
    ) * 0.5;
  }

  void main() {
    float light = aInfo.x;
    float rnd = aInfo.z;
    float loose = aInfo.w;
    vec3 p = position;

    // assemble from drifting dust, crown last
    float e = clamp(uIntro * 1.9 - rnd * 0.45 - (p.y + 1.5) * 0.15, 0.0, 1.0);
    e = 1.0 - pow(1.0 - e, 3.0);
    vec3 away = normalize(vec3(rnd - 0.5, fract(rnd * 17.3) - 0.35, fract(rnd * 41.7) - 0.5));
    p += (1.0 - e) * (away * 1.3 + drift(p * 0.6) * 0.5);

    // edges keep breaking off and rising
    float life = fract(uTime * (0.05 + rnd * 0.06) + rnd * 13.0);
    p += loose * life * (vec3(0.0, 0.55, 0.1) + drift(position * 0.9) * 0.22);

    vec4 clip = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    vec2 ndc = clip.xy / clip.w;

    float blow = 0.0;
    for (int i = 0; i < ${TRAIL}; i++) {
      vec2 d = (ndc - uTrail[i].xy) * vec2(uAspect, 1.0);
      blow = max(blow, uTrail[i].z * exp(-dot(d, d) * 26.0));
    }
    p += blow * (away * (0.12 + rnd * 0.3) + drift(position * 1.4 + rnd) * 0.16);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uCell * mix(1.0, 0.72, max(blow, loose * life));

    vec3 n = normalize(normalMatrix * aNormal);
    float key = max(dot(n, normalize(uLight)), 0.0);
    float rim = pow(1.0 - max(n.z, 0.0), 2.5) * 0.35;
    float shade = light * (0.34 + 0.95 * pow(key, 1.2)) + rim * light;
    shade *= mix(1.0, 0.55, blow);
    // a little per-cell noise breaks up bands of identical characters
    shade += (rnd - 0.5) * 0.09 + sin(uTime * 1.6 + rnd * 60.0) * 0.012;

    vShade = clamp(shade, 0.0, 1.0);
    vGlyph = floor(vShade * ${(GLYPHS.length - 0.01).toFixed(2)});
    vWreath = aInfo.y;
    vAlpha = e * (1.0 - loose * smoothstep(0.35, 1.0, life));
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uAtlas;
  varying float vGlyph;
  varying float vShade;
  varying float vWreath;
  varying float vAlpha;

  void main() {
    vec2 uv = vec2((gl_PointCoord.x + floor(vGlyph + 0.5)) / ${GLYPHS.length.toFixed(1)}, 1.0 - gl_PointCoord.y);
    float ink = texture2D(uAtlas, uv).a;
    vec3 marble = mix(vec3(0.52, 0.72, 1.0), vec3(0.98, 0.97, 0.94), smoothstep(0.12, 0.62, vShade));
    vec3 bronze = mix(vec3(0.72, 0.56, 0.30), vec3(0.98, 0.88, 0.64), vShade);
    vec3 color = mix(marble, bronze, vWreath);
    float alpha = ink * vAlpha * (0.5 + 0.5 * smoothstep(0.0, 0.45, vShade));
    if (alpha < 0.02) discard;
    // the canvas is premultiplied
    gl_FragColor = vec4(color * alpha, alpha);
  }
`;

function glyphAtlas() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size * GLYPHS.length;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.font = `600 ${size * 0.98}px "IBM Plex Mono", ui-monospace, Menlo, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  [...GLYPHS].forEach((glyph, i) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(i * size, 0, size, size);
    ctx.clip();
    ctx.fillText(glyph, (i + 0.5) * size, size * 0.53);
    ctx.restore();
  });
  return new THREE.CanvasTexture(canvas);
}

/** Repeatable noise, so the bust looks the same on every visit */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function buildBust(img: HTMLImageElement, cols: number) {
  const W = img.naturalWidth;
  const H = img.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  const px = ctx.getImageData(0, 0, W, H).data;
  const at = (x: number, y: number, channel: number) => {
    const cx = Math.min(W - 1, Math.max(0, Math.round(x)));
    const cy = Math.min(H - 1, Math.max(0, Math.round(y)));
    return px[(cy * W + cx) * 4 + channel] / 255;
  };

  const rand = seeded(1888);
  const step = W / cols;
  const unit = WORLD_W / W;
  const relief = 1.15;
  const position: number[] = [];
  const normal: number[] = [];
  const info: number[] = [];

  for (let y = step / 2; y < H; y += step) {
    for (let x = step / 2; x < W; x += step) {
      if (at(x, y, 3) < 0.5) continue;
      const u = x / W;
      const v = y / H;

      // the shoulders and chest crumble away instead of ending in a cut
      const fade = Math.max((v - 0.74) / 0.26, v > 0.6 ? (Math.abs(u - 0.48) - 0.3) / 0.2 : 0);
      if (rand() < fade * 1.15) continue;

      const r = 3.3;
      const dx = (at(x + r, y, 1) - at(x - r, y, 1)) * relief;
      const dy = (at(x, y + r, 1) - at(x, y - r, 1)) * relief;
      const n = new THREE.Vector3(-dx, dy, 2 * r * unit).normalize();

      const outline = at(x - 5, y, 3) < 0.5 || at(x + 5, y, 3) < 0.5 || at(x, y - 5, 3) < 0.5;
      const loose =
        (outline && rand() < 0.4) || rand() < Math.max(0, fade) * 0.7 || rand() < 0.012
          ? 0.4 + rand() * 0.6
          : 0;

      position.push((x - W / 2) * unit, (H / 2 - y) * unit, (at(x, y, 1) - 0.55) * relief);
      normal.push(n.x, n.y, n.z);
      info.push(at(x, y, 0), at(x, y, 2), rand(), loose);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("aNormal", new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute("aInfo", new THREE.Float32BufferAttribute(info, 4));
  return { geometry, height: H * unit };
}

export function NarcissusBust({ className = "" }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;
    let cleanup = () => {};

    const start = async () => {
      const img = new Image();
      img.src = SRC;
      await Promise.all([
        img.decode(),
        document.fonts?.load('600 48px "IBM Plex Mono"').catch(() => {}),
      ]);
      if (disposed) return;

      // fewer, larger characters on phones so they still read as text
      const cols = host.clientWidth < 480 ? 104 : 132;
      const { geometry, height } = buildBust(img, cols);
      const atlas = glyphAtlas();
      const trail = Array.from({ length: TRAIL }, () => new THREE.Vector3(9, 9, 0));
      const material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        premultipliedAlpha: true,
        depthTest: false,
        uniforms: {
          uTime: { value: 0 },
          uIntro: { value: reduced ? 1 : 0 },
          uCell: { value: 6 },
          uAspect: { value: 1 },
          uLight: { value: new THREE.Vector3(-0.5, 0.5, 0.85) },
          uTrail: { value: trail },
          uAtlas: { value: atlas },
        },
      });
      const u = material.uniforms;
      const bust = new THREE.Points(geometry, material);
      const scene = new THREE.Scene();
      scene.add(bust);
      const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);

      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
      host.appendChild(renderer.domElement);

      let slot = 0;
      let last = { x: 9, y: 9 };

      const render = () => renderer.render(scene, camera);

      const fit = () => {
        const w = host.clientWidth || 1;
        const h = host.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const distance = Math.max(
          (height + 0.35) / 2 / half,
          (WORLD_W + 0.1) / 2 / half / camera.aspect
        );
        camera.position.set(0, 0.1, distance);
        camera.updateProjectionMatrix();
        const pxPerUnit = (h * renderer.getPixelRatio()) / (2 * half * distance);
        u.uCell.value = (WORLD_W / cols) * pxPerUnit * 1.42;
        u.uAspect.value = camera.aspect;
        render();
      };

      const onMove = (event: PointerEvent) => {
        const r = host.getBoundingClientRect();
        const x = ((event.clientX - r.left) / r.width) * 2 - 1;
        const y = 1 - ((event.clientY - r.top) / r.height) * 2;
        if (Math.abs(x) > 1.1 || Math.abs(y) > 1.1) return;
        if (Math.hypot(x - last.x, y - last.y) < 0.05) return;
        last = { x, y };
        trail[slot].set(x, y, 1);
        slot = (slot + 1) % TRAIL;
      };

      let introStart = 0;
      let previous = 0;
      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0, now - previous) / 1000);
        previous = now;
        if (!introStart) introStart = now;
        const t = now / 1000;
        trail.forEach((p) => (p.z *= Math.exp(-dt * 1.5)));

        u.uTime.value = t;
        u.uIntro.value = Math.min(1, (now - introStart) / 2400);
        bust.rotation.y = Math.sin(t * 0.45) * 0.16;
        bust.rotation.x = Math.sin(t * 0.32) * 0.025;
        render();
      };

      const ro = new ResizeObserver(fit);
      ro.observe(host);
      fit();

      const io = new IntersectionObserver(
        ([entry]) => {
          if (reduced) return;
          previous = performance.now();
          renderer.setAnimationLoop(entry.isIntersecting ? tick : null);
        },
        { threshold: 0.1 }
      );
      io.observe(host);
      if (!reduced) window.addEventListener("pointermove", onMove, { passive: true });

      cleanup = () => {
        window.removeEventListener("pointermove", onMove);
        io.disconnect();
        ro.disconnect();
        renderer.setAnimationLoop(null);
        renderer.domElement.remove();
        renderer.dispose();
        renderer.forceContextLoss();
        geometry.dispose();
        material.dispose();
        atlas.dispose();
      };
    };

    start().catch(() => {
      // No WebGL or no image: the text beside it stands on its own
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      role="img"
      aria-label="Marble bust of Narcissus wearing a bronze wreath, drawn in text characters"
      className={className}
    />
  );
}

export function NarcissusAboutVisual() {
  return (
    <figure className="mx-auto w-full max-w-[640px]">
      <figcaption className="mb-2.5 text-[14px] leading-[1.5] text-[var(--ink-secondary)]">
        <span className="font-medium text-[#bfe2ff]">Narcissus.</span> The flower I&apos;m named
        after.
      </figcaption>
      <BlueprintFrame>
        <NarcissusBust className="aspect-[1/1.02] w-full" />
      </BlueprintFrame>
    </figure>
  );
}
