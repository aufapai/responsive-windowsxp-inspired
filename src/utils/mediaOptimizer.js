/**
 * Client-Side Media Optimizer
 * - Auto-compresses images to WebP (max 1600px width, preserves alpha)
 * - Validates and optionally optimizes videos to 720p WebM
 */

export function formatBytes(bytes = 0) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

function replaceExt(filename, newExt) {
  const base = String(filename || 'media').replace(/\.[^/.]+$/, '');
  return `${base}.${newExt}`;
}

export async function optimizeImageToWebp(file, options = {}) {
  const { maxWidth = 1600, quality = 0.82 } = options;
  const originalSize = file.size || 0;

  if (file.type === 'image/gif') {
    return {
      file,
      filename: file.name,
      mimeType: file.type,
      originalSize,
      compressedSize: originalSize,
      savedPercent: 0,
      width: 0,
      height: 0,
      wasConverted: false,
    };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Gagal memuat gambar untuk kompresi'));
      el.src = objectUrl;
    });

    const srcW = img.naturalWidth || img.width || 1;
    const srcH = img.naturalHeight || img.height || 1;
    const scale = srcW > maxWidth ? maxWidth / srcW : 1;
    const width = Math.max(1, Math.round(srcW * scale));
    const height = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);

    const webpBlob = await new Promise((resolve) => {
      canvas.toBlob((b) => resolve(b), 'image/webp', quality);
    });

    if (!webpBlob || (file.type === 'image/webp' && scale === 1 && webpBlob.size >= originalSize)) {
      return {
        file,
        filename: file.name,
        mimeType: file.type,
        originalSize,
        compressedSize: originalSize,
        savedPercent: 0,
        width: srcW,
        height: srcH,
        wasConverted: false,
      };
    }

    const outName = replaceExt(file.name, 'webp');
    const outFile = new File([webpBlob], outName, { type: 'image/webp' });
    const savedPercent = originalSize > 0
      ? Math.max(0, Math.round(((originalSize - webpBlob.size) / originalSize) * 100))
      : 0;

    return {
      file: outFile,
      filename: outName,
      mimeType: 'image/webp',
      originalSize,
      compressedSize: webpBlob.size,
      savedPercent,
      width,
      height,
      wasConverted: true,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function optimizeVideo(file, options = {}) {
  const {
    maxHeight = 720,
    videoBitsPerSecond = 1_600_000,
    compressThresholdBytes = 5 * 1024 * 1024,
  } = options;

  const originalSize = file.size || 0;
  const objectUrl = URL.createObjectURL(file);

  try {
    const meta = await new Promise((resolve) => {
      const v = document.createElement('video');
      v.preload = 'metadata';
      v.muted = true;
      v.onloadedmetadata = () => {
        resolve({
          width: v.videoWidth || 0,
          height: v.videoHeight || 0,
          duration: Number.isFinite(v.duration) ? v.duration : 0,
        });
      };
      v.onerror = () => resolve({ width: 0, height: 0, duration: 0 });
      v.src = objectUrl;
    });

    const canTranscode =
      typeof MediaRecorder !== 'undefined' &&
      MediaRecorder.isTypeSupported?.('video/webm') &&
      originalSize > compressThresholdBytes &&
      meta.duration > 0 &&
      meta.duration <= 45;

    if (!canTranscode) {
      return {
        file,
        filename: file.name,
        mimeType: file.type || 'video/mp4',
        originalSize,
        compressedSize: originalSize,
        savedPercent: 0,
        width: meta.width,
        height: meta.height,
        duration: meta.duration,
        wasCompressed: false,
      };
    }

    const targetH = meta.height > maxHeight ? maxHeight : meta.height || 720;
    const ratio = meta.height > 0 ? meta.width / meta.height : 16 / 9;
    const targetW = Math.max(2, Math.round(targetH * ratio));

    const videoEl = document.createElement('video');
    videoEl.src = objectUrl;
    videoEl.muted = true;
    videoEl.playsInline = true;

    await new Promise((res, rej) => {
      videoEl.oncanplay = () => res();
      videoEl.onerror = () => rej(new Error('Video decode failed'));
    });

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    const stream = canvas.captureStream(24);
    const recorder = new MediaRecorder(stream, {
      mimeType: 'video/webm',
      videoBitsPerSecond,
    });

    const chunks = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const donePromise = new Promise((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }));
    });

    recorder.start(250);
    await videoEl.play();

    let rafId = 0;
    const drawFrame = () => {
      if (!videoEl.paused && !videoEl.ended) {
        ctx.drawImage(videoEl, 0, 0, targetW, targetH);
        rafId = requestAnimationFrame(drawFrame);
      }
    };
    drawFrame();

    await new Promise((resolve) => {
      videoEl.onended = () => resolve();
      setTimeout(resolve, Math.min(46_000, (meta.duration + 2) * 1000));
    });

    cancelAnimationFrame(rafId);
    if (recorder.state !== 'inactive') recorder.stop();
    const webmBlob = await donePromise;

    if (webmBlob.size > 0 && webmBlob.size < originalSize) {
      const outName = replaceExt(file.name, 'webm');
      const outFile = new File([webmBlob], outName, { type: 'video/webm' });
      const savedPercent = Math.max(0, Math.round(((originalSize - webmBlob.size) / originalSize) * 100));
      return {
        file: outFile,
        filename: outName,
        mimeType: 'video/webm',
        originalSize,
        compressedSize: webmBlob.size,
        savedPercent,
        width: targetW,
        height: targetH,
        duration: meta.duration,
        wasCompressed: true,
      };
    }

    return {
      file,
      filename: file.name,
      mimeType: file.type || 'video/mp4',
      originalSize,
      compressedSize: originalSize,
      savedPercent: 0,
      width: meta.width,
      height: meta.height,
      duration: meta.duration,
      wasCompressed: false,
    };
  } catch {
    return {
      file,
      filename: file.name,
      mimeType: file.type || 'video/mp4',
      originalSize,
      compressedSize: originalSize,
      savedPercent: 0,
      width: 0,
      height: 0,
      duration: 0,
      wasCompressed: false,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file'));
    reader.readAsDataURL(file);
  });
}
