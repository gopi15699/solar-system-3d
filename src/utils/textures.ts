import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";
import type { BodyData } from "../data/planets";

/** Deterministic pseudo-random generator so textures are stable per body */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return h;
}

type Rand = () => number;

/** Irregular landmass: a cluster of overlapping blobs around a centre */
function drawContinent(
  ctx: CanvasRenderingContext2D,
  rand: Rand,
  cx: number,
  cy: number,
  scale: number,
  colors: string[]
) {
  const blobs = 8 + Math.floor(rand() * 10);
  for (let i = 0; i < blobs; i++) {
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.ellipse(
      cx + (rand() - 0.5) * scale * 2,
      cy + (rand() - 0.5) * scale,
      scale * (0.25 + rand() * 0.5),
      scale * (0.18 + rand() * 0.35),
      rand() * Math.PI,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/**
 * Polar ice caps with a gently waved edge. Heights vary smoothly — sharp
 * per-strip jumps converge into an ugly starburst at the sphere's pole.
 */
function drawIceCaps(
  ctx: CanvasRenderingContext2D,
  rand: Rand,
  w: number,
  h: number,
  extent: number
) {
  ctx.fillStyle = "#eef4f8";
  ctx.globalAlpha = 0.95;
  const phase = rand() * Math.PI * 2;
  for (let x = 0; x < w; x += 4) {
    const wave = 0.85 + 0.15 * Math.sin((x / w) * Math.PI * 6 + phase);
    ctx.fillRect(x, 0, 4, extent * h * wave);
    ctx.fillRect(x, h - extent * h * (1.7 - wave), 4, extent * h * (1.7 - wave));
  }
  ctx.globalAlpha = 1;
}

/**
 * Procedurally paints a planet surface at 1024×512: latitude bands from the
 * body's palette, turbulence, noise grain, plus per-body features —
 * continents and ice caps for Earth, craters for rocky worlds, storm ovals
 * for the gas giants. Self-contained: no texture downloads needed.
 */
export function createBodyTexture(body: BodyData, size = 1024): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size / 2;
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  const rand = mulberry32(hashId(body.id));

  if (body.id === "earth") {
    // Ocean base
    const ocean = ctx.createLinearGradient(0, 0, 0, h);
    ocean.addColorStop(0, "#0d3a6b");
    ocean.addColorStop(0.5, "#155a96");
    ocean.addColorStop(1, "#0d3a6b");
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, w, h);
    // Continents in greens and browns — bright enough to read through clouds
    for (let i = 0; i < 11; i++) {
      drawContinent(ctx, rand, rand() * w, h * (0.18 + rand() * 0.64), 35 + rand() * 75, [
        "#4fa35f",
        "#74b86a",
        "#b09a55",
        "#8a7448",
      ]);
    }
    drawIceCaps(ctx, rand, w, h, 0.045);
  } else {
    // Base: vertical gradient through the palette (reads as latitude bands)
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    body.colors.forEach((c, i) => grad.addColorStop(i / (body.colors.length - 1 || 1), c));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Turbulent horizontal streaks — gas giants get many, rocky worlds few
    const isGiant = body.radius > 1.5;
    const bandCount = isGiant ? 48 : 16;
    for (let i = 0; i < bandCount; i++) {
      const y = rand() * h;
      const bh = 3 + rand() * (isGiant ? 14 : 9);
      ctx.globalAlpha = isGiant ? 0.25 + rand() * 0.3 : 0.1 + rand() * 0.2;
      ctx.fillStyle = body.colors[Math.floor(rand() * body.colors.length)];
      for (let x = 0; x < w; x += 18) {
        const wobble = Math.sin((x / w) * Math.PI * (2 + rand() * 5)) * bh;
        ctx.beginPath();
        ctx.ellipse(x, y + wobble, 30, bh, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // Storm ovals on the giants (anticyclones like Neptune's dark spots)
    if (isGiant) {
      for (let i = 0; i < 7; i++) {
        const light = rand() > 0.5;
        ctx.globalAlpha = 0.3 + rand() * 0.3;
        ctx.fillStyle = light ? "#ffffff" : "#1a1a2e";
        ctx.beginPath();
        ctx.ellipse(rand() * w, h * (0.2 + rand() * 0.6), 8 + rand() * 22, 4 + rand() * 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    if (body.id === "mars") drawIceCaps(ctx, rand, w, h, 0.04);
  }

  // Fine noise speckle for surface grain
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * 20;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);

  // Impact craters for rocky, airless worlds
  if (body.hasCraters) {
    for (let i = 0; i < 160; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 2 + rand() * 12;
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Jupiter's Great Red Spot
  if (body.id === "jupiter") {
    ctx.fillStyle = "#b5503c";
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.ellipse(w * 0.68, h * 0.62, 64, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = "#d9826b";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Grayscale height map matching the crater pattern — used as a bump map so
 * rocky worlds catch light on their relief when the camera gets close.
 */
export function createBumpTexture(body: BodyData, size = 512): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size / 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  const rand = mulberry32(hashId(body.id)); // same seed → craters line up

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Broad rolling terrain
  for (let i = 0; i < 220; i++) {
    const v = Math.floor(100 + rand() * 110);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.arc(rand() * canvas.width, rand() * canvas.height, 4 + rand() * 26, 0, Math.PI * 2);
    ctx.fill();
  }
  // Crater pits (dark = low) with bright rims
  for (let i = 0; i < 140; i++) {
    const x = rand() * canvas.width;
    const y = rand() * canvas.height;
    const r = 1.5 + rand() * 8;
    ctx.globalAlpha = 0.7;
    ctx.strokeStyle = "#cfcfcf";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#2c2c2c";
    ctx.beginPath();
    ctx.arc(x, y, r * 0.75, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const tex = new CanvasTexture(canvas);
  tex.wrapS = RepeatWrapping;
  return tex;
}

/** Soft white blobs on transparency — Earth's drifting cloud layer */
export function createCloudTexture(size = 512): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size / 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  const rand = mulberry32(20260610);

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // Sparse coverage: too many blobs merge into a uniform white film that
  // hides the continents below
  for (let i = 0; i < 60; i++) {
    const x = rand() * canvas.width;
    const y = rand() * canvas.height;
    const r = 5 + rand() * 18;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(255,255,255,0.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    // Stretch clouds horizontally like real weather systems
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1.8, 0.7);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new CanvasTexture(canvas);
  tex.wrapS = RepeatWrapping;
  return tex;
}

/** Soft radial gradient used for the Sun's halo / lens-flare sprite */
export function createGlowTexture(size = 256): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  const half = size / 2;
  const g = ctx.createRadialGradient(half, half, 0, half, half, half);
  g.addColorStop(0, "rgba(255,220,160,1)");
  g.addColorStop(0.25, "rgba(255,170,80,0.55)");
  g.addColorStop(0.6, "rgba(255,120,40,0.15)");
  g.addColorStop(1, "rgba(255,100,30,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new CanvasTexture(canvas);
}

/**
 * Feathered round dot for point clouds. Without a map, PointsMaterial
 * renders hard squares — this is what makes nebula particles look like
 * soft gas instead of confetti.
 */
export function createSoftParticleTexture(size = 64): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  const half = size / 2;
  const g = ctx.createRadialGradient(half, half, 0, half, half, half);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.4, "rgba(255,255,255,0.4)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new CanvasTexture(canvas);
}

/** Radial alpha strip mapped onto remapped RingGeometry UVs (see SaturnRings) */
export function createRingTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 1;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  const rand = mulberry32(777);

  for (let x = 0; x < canvas.width; x++) {
    const t = x / canvas.width;
    // Cassini-like gaps and brightness variation across the ring span
    const gap =
      (t > 0.62 && t < 0.68) || (t > 0.34 && t < 0.36) ? 0.05 : 1;
    const alpha = gap * (0.35 + rand() * 0.5) * Math.sin(t * Math.PI) ** 0.4;
    const tone = 200 + Math.floor(rand() * 55);
    ctx.fillStyle = `rgba(${tone},${tone - 20},${tone - 50},${alpha.toFixed(3)})`;
    ctx.fillRect(x, 0, 1, 1);
  }
  return new CanvasTexture(canvas);
}
