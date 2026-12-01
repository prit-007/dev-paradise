import { useMemo } from 'react';
import {
  CanvasTexture,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three';

const BASE = 512;

const noise = (context, amount, seed) => {
  const image = context.getImageData(0, 0, BASE, BASE);
  let value = seed;

  for (let i = 0; i < image.data.length; i += 4) {
    value = (value * 9301 + 49297) % 233280;
    const jitter = ((value / 233280) - 0.5) * amount;

    image.data[i] = Math.max(0, Math.min(255, image.data[i] + jitter));
    image.data[i + 1] = Math.max(0, Math.min(255, image.data[i + 1] + jitter));
    image.data[i + 2] = Math.max(0, Math.min(255, image.data[i + 2] + jitter));
  }

  context.putImageData(image, 0, 0);
};

const drawWood = (context, color, plank) => {
  context.fillStyle = color;
  context.fillRect(0, 0, BASE, BASE);

  const rows = Math.max(2, Math.round(BASE / (plank * BASE)));
  const rowHeight = BASE / rows;

  for (let row = 0; row < rows; row += 1) {
    const shade = 0.9 + ((row % 3) * 0.05);
    context.fillStyle = shadeColor(color, shade);
    context.fillRect(0, row * rowHeight, BASE, rowHeight - 2);

    context.strokeStyle = 'rgba(20, 16, 12, 0.45)';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(0, row * rowHeight + rowHeight - 1);
    context.lineTo(BASE, row * rowHeight + rowHeight - 1);
    context.stroke();

    const seam = ((row * 137) % BASE);
    context.beginPath();
    context.moveTo(seam, row * rowHeight);
    context.lineTo(seam, row * rowHeight + rowHeight - 2);
    context.stroke();
  }
};

const drawConcrete = (context, color) => {
  context.fillStyle = color;
  context.fillRect(0, 0, BASE, BASE);
  noise(context, 26, 7);
};

const drawCarpet = (context, color) => {
  context.fillStyle = color;
  context.fillRect(0, 0, BASE, BASE);
  noise(context, 14, 19);

  context.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  context.lineWidth = 1;
  for (let i = 0; i < BASE; i += 8) {
    context.beginPath();
    context.moveTo(i, 0);
    context.lineTo(i, BASE);
    context.stroke();
  }
};

const drawChecker = (context, color) => {
  const cells = 8;
  const cell = BASE / cells;

  context.fillStyle = color;
  context.fillRect(0, 0, BASE, BASE);

  for (let x = 0; x < cells; x += 1) {
    for (let y = 0; y < cells; y += 1) {
      if ((x + y) % 2 === 0) {
        continue;
      }
      context.fillStyle = shadeColor(color, 1.16);
      context.fillRect(x * cell, y * cell, cell, cell);
    }
  }

  noise(context, 10, 23);
};

const drawGrid = (context, color) => {
  context.fillStyle = color;
  context.fillRect(0, 0, BASE, BASE);

  const cells = 16;
  const cell = BASE / cells;

  context.strokeStyle = 'rgba(120, 140, 150, 0.35)';
  context.lineWidth = 1;

  for (let i = 0; i <= cells; i += 1) {
    context.beginPath();
    context.moveTo(i * cell, 0);
    context.lineTo(i * cell, BASE);
    context.stroke();
    context.beginPath();
    context.moveTo(0, i * cell);
    context.lineTo(BASE, i * cell);
    context.stroke();
  }
};

const drawVinyl = (context, color) => {
  context.fillStyle = color;
  context.fillRect(0, 0, BASE, BASE);
  noise(context, 14, 31);

  context.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  context.lineWidth = 2;
  for (let i = 0; i < BASE; i += 64) {
    context.beginPath();
    context.moveTo(i, 0);
    context.lineTo(i, BASE);
    context.stroke();
  }
};

function shadeColor(hex, factor) {
  const value = hex.replace('#', '');
  const r = Math.round(Math.min(255, parseInt(value.slice(0, 2), 16) * factor));
  const g = Math.round(Math.min(255, parseInt(value.slice(2, 4), 16) * factor));
  const b = Math.round(Math.min(255, parseInt(value.slice(4, 6), 16) * factor));

  return `rgb(${r}, ${g}, ${b})`;
}

export function makeFloorTexture(finish) {
  const canvas = document.createElement('canvas');
  canvas.width = BASE;
  canvas.height = BASE;
  const context = canvas.getContext('2d');

  if (finish.kind === 'wood') {
    drawWood(context, finish.color, finish.plank ?? 0.42);
  } else if (finish.kind === 'carpet') {
    drawCarpet(context, finish.color);
  } else if (finish.kind === 'checker') {
    drawChecker(context, finish.color);
  } else if (finish.kind === 'grid') {
    drawGrid(context, finish.color);
  } else if (finish.kind === 'vinyl') {
    drawVinyl(context, finish.color);
  } else {
    drawConcrete(context, finish.color);
  }

  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.anisotropy = 4;

  return texture;
}

export function useFloorTextures(finishes) {
  return useMemo(() => {
    const entries = Object.entries(finishes).map(([key, finish]) => [key, makeFloorTexture(finish)]);
    return new Map(entries);
  }, [finishes]);
}

export function makeGrassTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = BASE;
  canvas.height = BASE;
  const context = canvas.getContext('2d');

  context.fillStyle = '#4f7048';
  context.fillRect(0, 0, BASE, BASE);

  let value = 11;
  for (let i = 0; i < 2600; i += 1) {
    value = (value * 9301 + 49297) % 233280;
    const x = (value / 233280) * BASE;
    value = (value * 9301 + 49297) % 233280;
    const y = (value / 233280) * BASE;
    value = (value * 9301 + 49297) % 233280;
    const tone = value / 233280;

    context.fillStyle =
      tone > 0.72 ? 'rgba(126, 160, 104, 0.5)' : tone > 0.4 ? 'rgba(84, 116, 72, 0.5)' : 'rgba(58, 86, 54, 0.45)';
    context.fillRect(x, y, 3, 3);
  }

  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.anisotropy = 4;

  return texture;
}

export function makeAoTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = BASE;
  canvas.height = BASE;
  const context = canvas.getContext('2d');

  context.clearRect(0, 0, BASE, BASE);

  const edges = [
    [0, 0, BASE, 72],
    [0, BASE - 72, BASE, 72],
    [0, 0, 72, BASE],
    [BASE - 72, 0, 72, BASE],
  ];

  for (const [x, y, width, height] of edges) {
    const horizontal = width > height;
    const gradient = horizontal
      ? context.createLinearGradient(x, 0, x + width, 0)
      : context.createLinearGradient(0, y, 0, y + height);
    gradient.addColorStop(0, 'rgba(24, 30, 42, 0.92)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    context.fillStyle = gradient;
    context.fillRect(x, y, width, height);
  }

  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;

  return texture;
}

export function makeContactShadowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');

  context.clearRect(0, 0, size, size);
  const gradient = context.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0.6)');
  gradient.addColorStop(0.55, 'rgba(0, 0, 0, 0.24)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;

  return texture;
}
