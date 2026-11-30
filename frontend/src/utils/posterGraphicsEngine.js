/**
 * Mesin Grafika 2D & Pengolahan Citra Piksel (HTML5 Canvas)
 * Mata Kuliah: Grafika Komputer (F09252045)
 * Mencakup:
 *  - Transformasi Afine 2D (Translasi X/Y, Rotasi, Skala/Zoom)
 *  - Manipulasi Ruang Warna RGBA (Brightness, Contrast, Saturation, Color Matrix Preset, Vignette)
 *  - Konvolusi Spasial 3x3 di Level Piksel (Sharpen, Emboss, Gaussian Blur, Sobel Edge Detection)
 */

export const DEFAULT_GRAPHICS_SETTINGS = {
  zoom: 1.0,
  panX: 0,
  panY: 0,
  rotation: 0,
  brightness: 0,
  contrast: 0,
  saturation: 0,
  vignette: 0,
  colorPreset: 'normal', // normal | sunset | vibrant | noir
  kernel: 'none', // none | sharpen | emboss | sobel | blur
};

export const COLOR_PRESETS = [
  { id: 'normal', label: 'Asli' },
  { id: 'vibrant', label: 'Vibrant Wisata' },
  { id: 'sunset', label: 'Warm Sunset' },
  { id: 'noir', label: 'Editorial B&W' },
];

export const CONVOLUTION_KERNELS = [
  { id: 'none', label: 'Normal (Identitas)', matrix: 'I₃' },
  { id: 'sharpen', label: 'Sharpen (3×3)', matrix: '[0,-1,0 / -1,5,-1 / 0,-1,0]' },
  { id: 'emboss', label: 'Emboss Relief', matrix: '[-2,-1,0 / -1,1,1 / 0,1,2]' },
  { id: 'sobel', label: 'Sobel Edge', matrix: '√(Gx² + Gy²)' },
  { id: 'blur', label: 'Gaussian Blur', matrix: '[1,2,1 / 2,4,2 / 1,2,1]/16' },
];

const KERNEL_WEIGHTS = {
  sharpen: [0, -1, 0, -1, 5, -1, 0, -1, 0],
  emboss: [-2, -1, 0, -1, 1, 1, 0, 1, 2],
  blur: [1 / 16, 2 / 16, 1 / 16, 2 / 16, 4 / 16, 2 / 16, 1 / 16, 2 / 16, 1 / 16],
};

const clamp255 = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);

export function hasCustomGraphics(settings) {
  if (!settings) return false;
  return (
    settings.zoom !== 1 ||
    settings.panX !== 0 ||
    settings.panY !== 0 ||
    settings.rotation !== 0 ||
    settings.brightness !== 0 ||
    settings.contrast !== 0 ||
    settings.saturation !== 0 ||
    settings.vignette !== 0 ||
    settings.colorPreset !== 'normal' ||
    settings.kernel !== 'none'
  );
}

/**
 * Menerapkan Transformasi Afine 2D + Pengolahan Warna RGBA + Konvolusi 3×3
 * ke offscreen canvas sehingga langsung kompatibel dengan semua 8 template PosterStudio.
 */
export function processPosterPhoto(img, settings) {
  if (!img) return img;
  const srcW = img.naturalWidth || img.width || 0;
  const srcH = img.naturalHeight || img.height || 0;
  if (!srcW || !srcH) return img;
  if (!hasCustomGraphics(settings)) return img;

  // Batasi dimensi kerja konvolusi agar tetap 60 FPS super responsif di browser
  const maxDim = settings.kernel !== 'none' ? 760 : 1200;
  const ratio = Math.min(1, maxDim / Math.max(srcW, srcH));
  const w = Math.max(1, Math.round(srcW * ratio));
  const h = Math.max(1, Math.round(srcH * ratio));

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d', { willReadFrequently: true });
  if (!ctx) return img;

  // 1. Transformasi Afine 2D: Translasi -> Rotasi -> Skala (berpusat di tengah foto)
  ctx.save();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, w, h);
  ctx.translate(w / 2 + (settings.panX / 100) * w, h / 2 + (settings.panY / 100) * h);
  ctx.rotate((settings.rotation * Math.PI) / 180);
  ctx.scale(settings.zoom, settings.zoom);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();

  // 2. Pengolahan Piksel RGBA & Konvolusi Spasial 3×3
  const needsPixelOp =
    settings.brightness !== 0 ||
    settings.contrast !== 0 ||
    settings.saturation !== 0 ||
    settings.colorPreset !== 'normal' ||
    settings.kernel !== 'none';

  if (needsPixelOp) {
    try {
      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;

      // Pass A: Brightness, Contrast, Saturation & Color Preset Matrix
      const brightDelta = settings.brightness * 2.2;
      const contrastVal = settings.contrast * 2.2;
      const contrastFactor = (259 * (contrastVal + 255)) / (255 * (259 - contrastVal));
      let satMult = 1 + settings.saturation / 100;
      if (settings.colorPreset === 'vibrant') satMult *= 1.32;
      if (settings.colorPreset === 'noir') satMult = 0;

      for (let i = 0; i < data.length; i += 4) {
        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];

        // Brightness + Contrast
        r = contrastFactor * (r + brightDelta - 128) + 128;
        g = contrastFactor * (g + brightDelta - 128) + 128;
        b = contrastFactor * (b + brightDelta - 128) + 128;

        // Warm Sunset color grading matrix
        if (settings.colorPreset === 'sunset') {
          r = r * 1.12 + 12;
          g = g * 1.02 + 4;
          b = b * 0.86 - 6;
        } else if (settings.colorPreset === 'noir') {
          r = (r - 128) * 1.18 + 128;
          g = (g - 128) * 1.18 + 128;
          b = (b - 128) * 1.18 + 128;
        }

        // Saturation via Rec.709 Luminance
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        r = lum + (r - lum) * satMult;
        g = lum + (g - lum) * satMult;
        b = lum + (b - lum) * satMult;

        data[i] = clamp255(r);
        data[i + 1] = clamp255(g);
        data[i + 2] = clamp255(b);
      }

      // Pass B: Konvolusi Spasial 3×3 (Sharpen / Emboss / Gaussian Blur / Sobel Edge)
      if (settings.kernel === 'sobel') {
        const src = new Uint8ClampedArray(data);
        const gray = new Float32Array(w * h);
        for (let p = 0; p < w * h; p += 1) {
          const idx = p * 4;
          gray[p] = 0.299 * src[idx] + 0.587 * src[idx + 1] + 0.114 * src[idx + 2];
        }
        for (let y = 1; y < h - 1; y += 1) {
          for (let x = 1; x < w - 1; x += 1) {
            const p = y * w + x;
            const gx =
              -gray[p - w - 1] + gray[p - w + 1] -
              2 * gray[p - 1] + 2 * gray[p + 1] -
              gray[p + w - 1] + gray[p + w + 1];
            const gy =
              -gray[p - w - 1] - 2 * gray[p - w] - gray[p - w + 1] +
              gray[p + w - 1] + 2 * gray[p + w] + gray[p + w + 1];
            const mag = clamp255(Math.sqrt(gx * gx + gy * gy));
            const idx = p * 4;
            // Tampilan Sobel Artistik Neon Biru-Emas agar elegan di poster
            data[idx] = clamp255(mag * 0.95);
            data[idx + 1] = clamp255(mag * 1.05);
            data[idx + 2] = clamp255(mag * 1.25);
          }
        }
      } else if (KERNEL_WEIGHTS[settings.kernel]) {
        const k = KERNEL_WEIGHTS[settings.kernel];
        const src = new Uint8ClampedArray(data);
        const isEmboss = settings.kernel === 'emboss';
        for (let y = 1; y < h - 1; y += 1) {
          for (let x = 1; x < w - 1; x += 1) {
            let rr = 0;
            let gg = 0;
            let bb = 0;
            let ki = 0;
            for (let ky = -1; ky <= 1; ky += 1) {
              const rowOff = (y + ky) * w;
              for (let kx = -1; kx <= 1; kx += 1) {
                const pIdx = (rowOff + (x + kx)) * 4;
                const wt = k[ki++];
                rr += src[pIdx] * wt;
                gg += src[pIdx + 1] * wt;
                bb += src[pIdx + 2] * wt;
              }
            }
            const oIdx = (y * w + x) * 4;
            const bias = isEmboss ? 128 : 0;
            data[oIdx] = clamp255(rr + bias);
            data[oIdx + 1] = clamp255(gg + bias);
            data[oIdx + 2] = clamp255(bb + bias);
          }
        }
      }

      ctx.putImageData(imageData, 0, 0);
    } catch {
      // Fallback aman bila gambar berasal dari domain tanpa header CORS
    }
  }

  // 3. Radial Vignette Shading
  if (settings.vignette > 0) {
    const alpha = Math.min(0.85, (settings.vignette / 100) * 0.82);
    const vig = ctx.createRadialGradient(
      w / 2, h / 2, Math.min(w, h) * 0.25,
      w / 2, h / 2, Math.hypot(w, h) * 0.56
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, `rgba(7, 13, 28, ${alpha})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  return out;
}
