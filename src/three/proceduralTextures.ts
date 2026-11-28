import * as THREE from 'three';

export function createRadialGlowTexture(innerHex: string, midHex: string, size = 128): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, innerHex);
  grad.addColorStop(0.32, midHex);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createAstrolabeRingTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const width = 1024;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1d2230';
  ctx.fillRect(0, 0, width, height);

  // Subtle brushed metal streaks
  for (let y = 0; y < height; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, y, width, 1);
  }

  // Precision degree tick marks along circumference
  const tickCount = 72;
  for (let i = 0; i < tickCount; i++) {
    const x = (i / tickCount) * width;
    const isMajor = i % 6 === 0;
    ctx.fillStyle = isMajor ? '#f5a623' : 'rgba(218, 226, 245, 0.55)';
    ctx.fillRect(x, isMajor ? 16 : 36, isMajor ? 3 : 1.5, isMajor ? 48 : 22);
  }

  // Center orbital hairline
  ctx.fillStyle = 'rgba(245, 166, 35, 0.45)';
  ctx.fillRect(0, height * 0.78, width, 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createExoplanetTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0.0, '#16254a');
  grad.addColorStop(0.18, '#26437a');
  grad.addColorStop(0.32, '#2ce5b5');
  grad.addColorStop(0.45, '#192b54');
  grad.addColorStop(0.55, '#7aa7ff');
  grad.addColorStop(0.68, '#203668');
  grad.addColorStop(0.82, '#f5a623');
  grad.addColorStop(1.0, '#0e1730');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Atmospheric cloud bands & vortex storms
  for (let i = 0; i < 65; i++) {
    const y = Math.random() * height;
    const bandH = 3 + Math.random() * 14;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 255, 255, 0.08)' : 'rgba(6, 12, 28, 0.14)';
    ctx.fillRect(0, y, width, bandH);
  }

  // Equatorial storm eye
  const stormGrad = ctx.createRadialGradient(width * 0.62, height * 0.56, 4, width * 0.62, height * 0.56, 46);
  stormGrad.addColorStop(0, 'rgba(255, 184, 77, 0.85)');
  stormGrad.addColorStop(0.5, 'rgba(255, 94, 77, 0.4)');
  stormGrad.addColorStop(1, 'rgba(255, 94, 77, 0)');
  ctx.fillStyle = stormGrad;
  ctx.beginPath();
  ctx.ellipse(width * 0.62, height * 0.56, 54, 28, 0, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createSolarPanelTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0c182e';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#3b6cb7';
  ctx.lineWidth = 2;
  const step = 32;
  for (let x = 0; x <= size; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  for (let y = 0; y <= size; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}
