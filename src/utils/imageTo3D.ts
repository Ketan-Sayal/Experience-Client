/**
 * Image-to-3D Hologram Reconstruction Engine
 * Converts 2D destination images (from online sources or backend) into
 * smooth, volumetric 3D holographic terrain with zero CORS issues and zero blank screens.
 */

export interface Reconstructed3DData {
  canvas: HTMLCanvasElement;
  resolution: number;
  heights: Float32Array;
  colors: Float32Array;
}

/**
 * Generates a fallback procedural landscape canvas matching the destination's
 * authentic geography if an external URL is blocked by browser CORS.
 */
function createSyntheticPlaceCanvas(placeName: string, biome: string, size = 128): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const lower = `${placeName} ${biome}`.toLowerCase();

  if (lower.includes('chandigarh') || lower.includes('lake') || lower.includes('foothill')) {
    // Chandigarh: Sunset sky, Shivalik foothill ridge, Sukhna Lake water reflection
    // Sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, size * 0.45);
    skyGrad.addColorStop(0, '#f97316'); // Golden sunset orange
    skyGrad.addColorStop(0.5, '#fbbf24'); // Amber glow
    skyGrad.addColorStop(1, '#fed7aa');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, size, size * 0.45);

    // Shivalik Foothills in background
    ctx.fillStyle = '#1e3a2f';
    ctx.beginPath();
    ctx.moveTo(0, size * 0.45);
    for (let x = 0; x <= size; x += 10) {
      const y = size * 0.35 + Math.sin(x * 0.08) * 12 + Math.cos(x * 0.15) * 6;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(size, size * 0.5);
    ctx.lineTo(0, size * 0.5);
    ctx.fill();

    // Sukhna Lake Water Basin (reflective blue/amber)
    const waterGrad = ctx.createLinearGradient(0, size * 0.45, 0, size * 0.85);
    waterGrad.addColorStop(0, '#0284c7');
    waterGrad.addColorStop(0.5, '#0369a1');
    waterGrad.addColorStop(1, '#0c4a6e');
    ctx.fillStyle = waterGrad;
    ctx.beginPath();
    ctx.ellipse(size * 0.55, size * 0.65, size * 0.42, size * 0.22, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Promenade greens and trees
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, size * 0.85, size, size * 0.15);
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = '#166534';
      ctx.beginPath();
      ctx.arc(i * (size / 10), size * 0.84, 6 + (i % 3) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (lower.includes('himalaya') || lower.includes('alpine') || lower.includes('manali')) {
    // Himalayas: Deep alpine blue sky, glaciated snow peaks, slate shadows
    const skyGrad = ctx.createLinearGradient(0, 0, 0, size * 0.4);
    skyGrad.addColorStop(0, '#0284c7');
    skyGrad.addColorStop(1, '#bae6fd');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, size, size * 0.4);

    // Snow Peaks
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, size * 0.4);
    ctx.lineTo(size * 0.25, size * 0.12);
    ctx.lineTo(size * 0.5, size * 0.28);
    ctx.lineTo(size * 0.65, size * 0.08); // Everest summit
    ctx.lineTo(size * 0.85, size * 0.25);
    ctx.lineTo(size, size * 0.35);
    ctx.lineTo(size, size);
    ctx.lineTo(0, size);
    ctx.fill();

    // Granite rock faces & shadows
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(size * 0.65, size * 0.08);
    ctx.lineTo(size * 0.72, size * 0.55);
    ctx.lineTo(size * 0.5, size * 0.28);
    ctx.fill();
  } else {
    // Tropical Coast / Goa
    const skyGrad = ctx.createLinearGradient(0, 0, 0, size * 0.5);
    skyGrad.addColorStop(0, '#38bdf8');
    skyGrad.addColorStop(1, '#fef08a');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, size, size * 0.5);

    // Ocean
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, size * 0.5, size, size * 0.3);

    // Golden Sand Beach
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.88, size * 0.6, size * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas;
}

/**
 * Reconstructs a 3D elevation field and texture from an image URL.
 */
export async function reconstruct3DHologram(
  imageUrl: string | undefined,
  placeName: string,
  biome: string,
  res = 48
): Promise<Reconstructed3DData> {
  const canvas = document.createElement('canvas');
  canvas.width = res;
  canvas.height = res;
  const ctx = canvas.getContext('2d')!;

  let imageLoaded = false;

  if (imageUrl) {
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';

      await new Promise<void>((resolve, reject) => {
        img.onload = () => {
          ctx.drawImage(img, 0, 0, res, res);
          imageLoaded = true;
          resolve();
        };
        img.onerror = () => {
          reject(new Error('CORS or network error on image'));
        };
        img.src = imageUrl;
      });
    } catch {
      // CORS blocked or offline -> Use high-fidelity synthetic landscape canvas
      imageLoaded = false;
    }
  }

  if (!imageLoaded) {
    const synthetic = createSyntheticPlaceCanvas(placeName, biome, res);
    ctx.drawImage(synthetic, 0, 0, res, res);
  }

  const imgData = ctx.getImageData(0, 0, res, res);
  const data = imgData.data;

  const totalVertices = res * res;
  const rawHeights = new Float32Array(totalVertices);
  const heights = new Float32Array(totalVertices);
  const colors = new Float32Array(totalVertices * 3);

  // Pass 1: Semantic Depth Extraction
  for (let y = 0; y < res; y++) {
    const v = y / (res - 1); // 0 (top/sky) to 1 (bottom/foreground)

    for (let x = 0; x < res; x++) {
      const u = x / (res - 1);
      const idx = (y * res + x) * 4;
      const r = data[idx] / 255;
      const g = data[idx + 1] / 255;
      const b = data[idx + 2] / 255;

      const vertexIdx = y * res + x;

      // Store authentic RGB color
      colors[vertexIdx * 3] = r;
      colors[vertexIdx * 3 + 1] = g;
      colors[vertexIdx * 3 + 2] = b;

      // Luminance
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      // Radial circular pedestal falloff so terrain floats on circular base
      const rx = (u - 0.5) * 2;
      const ry = (v - 0.5) * 2;
      const distFromCenter = Math.sqrt(rx * rx + ry * ry);
      const falloff = Math.max(0, 1 - Math.pow(Math.min(1, distFromCenter / 1.05), 2));

      // Sky detection: upper 40% with high luminance or blue sky dominance
      const isSky = v < 0.4 && (lum > 0.65 || (b > r + 0.1 && b > g));

      let elevation = 0;
      if (isSky) {
        // Sky fades down to horizon line
        elevation = 0.05 * (v / 0.4);
      } else {
        // Land features: ridges, mountains, buildings rise up
        const perspectiveFactor = Math.sin(v * Math.PI * 0.85);
        elevation = (lum * 0.9 + 0.2) * perspectiveFactor;
      }

      rawHeights[vertexIdx] = elevation * falloff;
    }
  }

  // Pass 2: Spatial Gaussian Blur Filter (Removes spiky noise & sharp barcode edges)
  const kernelSize = 3;
  for (let y = 0; y < res; y++) {
    for (let x = 0; x < res; x++) {
      let sum = 0;
      let count = 0;

      for (let dy = -kernelSize; dy <= kernelSize; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= res) continue;

        for (let dx = -kernelSize; dx <= kernelSize; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= res) continue;

          const weight = Math.exp(-(dx * dx + dy * dy) / 4);
          sum += rawHeights[ny * res + nx] * weight;
          count += weight;
        }
      }

      heights[y * res + x] = sum / (count || 1);
    }
  }

  return { canvas, resolution: res, heights, colors };
}
