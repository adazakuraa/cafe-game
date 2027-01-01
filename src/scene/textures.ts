// 店内で使う模様を、その場で描く(画像ファイルなし)。
import * as THREE from 'three';

export function toTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(canvas);
  t.magFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function make(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  return c;
}

// 毎回同じ模様になる乱数
let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export function wood(base: [number, number, number], planks = 4, repeatX = 1, repeatY = 1): THREE.Texture {
  const t = toTexture(make(64, 64, (g) => {
    const width = 64 / planks;
    for (let i = 0; i < planks; i++) {
      const k = 0.85 + random() * 0.3;
      for (let y = 0; y < 64; y++) {
        for (let x = 0; x < width; x++) {
          const grain = k * (0.9 + random() * 0.2) * (Math.sin(x * 1.7 + Math.sin(y / 9 + i) * 2) > 0.8 ? 0.8 : 1) * (x < 1 ? 0.5 : 1);
          g.fillStyle = `rgb(${base.map((v) => Math.round(v * grain)).join(',')})`;
          g.fillRect(i * width + x, y, 1, 1);
        }
      }
    }
  }));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  return t;
}

export function wallpaper(): THREE.Texture {
  const t = toTexture(make(32, 32, (g) => {
    g.fillStyle = '#3d5a4a'; g.fillRect(0, 0, 32, 32);
    g.fillStyle = '#466753';
    for (const [cx, cy] of [[8, 8], [24, 24]]) {
      for (let y = -6; y <= 6; y++) g.fillRect(cx - (4 - Math.abs(Math.abs(y) - 3)), cy + y, (4 - Math.abs(Math.abs(y) - 3)) * 2, 1);
    }
    for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect((random() * 32) | 0, (random() * 32) | 0, 1, 1); }
  }));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2.5, 2.5);
  return t;
}

export function stainedGlass(): THREE.Texture {
  return toTexture(make(128, 64, (g) => {
    const colors = ['#5f8f7a', '#c99040', '#8fae9a', '#b4573c', '#d8b56a', '#4e7488'];
    const ring = (r0: number, r1: number, n: number, shift: number) => {
      for (let i = 0; i < n; i++) {
        g.beginPath();
        g.arc(64, 64, r1, Math.PI + (i * Math.PI) / n, Math.PI + ((i + 1) * Math.PI) / n);
        g.arc(64, 64, r0, Math.PI + ((i + 1) * Math.PI) / n, Math.PI + (i * Math.PI) / n, true);
        g.closePath();
        g.fillStyle = colors[(i + shift) % colors.length]; g.fill();
        g.strokeStyle = '#2a1a12'; g.lineWidth = 2; g.stroke();
      }
    };
    ring(40, 64, 9, 0); ring(20, 40, 6, 3); ring(0, 20, 3, 1);
  }));
}

export function radialGlow(color: string): THREE.Texture {
  return new THREE.CanvasTexture(make(64, 64, (g) => {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, color); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  }));
}

export function clockFace(): THREE.Texture {
  return toTexture(make(48, 48, (g) => {
    g.fillStyle = '#e9ddbd'; g.fillRect(0, 0, 48, 48);
    g.fillStyle = '#3a2016';
    for (let i = 0; i < 12; i++) g.fillRect(Math.round(23 + Math.cos((i / 6) * Math.PI) * 18), Math.round(23 + Math.sin((i / 6) * Math.PI) * 18), 2, 2);
      }));
}

export function globeMap(): THREE.Texture {
  return toTexture(make(128, 64, (g) => {
    g.fillStyle = '#25405e'; g.fillRect(0, 0, 128, 64);
    g.strokeStyle = '#6f88a0'; g.lineWidth = 1;
    for (let x = 0; x < 128; x += 16) g.strokeRect(x + 0.5, -1, 16, 66);
    g.strokeRect(-1, 21.5, 130, 21);
    g.strokeStyle = '#e8c878'; g.fillStyle = '#ffe9ad';
    for (let n = 0; n < 12; n++) {
      let x = (n * 43) % 120 + 4, y = (n * 29) % 48 + 8;
      g.beginPath(); g.moveTo(x, y);
      for (let i = 0; i < 3; i++) {
        g.fillRect(x - 1, y - 1, 3, 3);
        x += Math.round(random() * 14 - 5); y += Math.round(random() * 12 - 6);
        g.lineTo(x, y);
      }
      g.stroke(); g.fillRect(x - 1, y - 1, 3, 3);
    }
  }));
}

export function menuBoard(title: string, items: string[]): THREE.Texture {
  const canvas = make(128, 192, (g) => {
    g.fillStyle = '#1f2a24'; g.fillRect(0, 0, 128, 192);
    g.fillStyle = '#e9ddbd'; g.textAlign = 'center';
    g.font = 'bold 22px serif'; g.fillText(title, 64, 34);
    g.fillRect(24, 46, 80, 2);
    g.font = '18px serif';
    items.forEach((item, i) => g.fillText(item, 64, 76 + i * 30));
  });
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function transom(panes: number): THREE.Texture {
  return toTexture(make(panes * 16, 16, (g) => {
    const colors = ['#5f8f7a', '#c99040', '#8fae9a', '#b4573c', '#d8b56a', '#4e7488'];
    for (let i = 0; i < panes; i++) {
      g.fillStyle = '#2a1a12'; g.fillRect(i * 16, 0, 16, 16);
      g.fillStyle = colors[i % colors.length]; g.fillRect(i * 16 + 1, 1, 14, 14);
      g.fillStyle = colors[(i + 3) % colors.length];
      for (let k = 0; k < 5; k++) g.fillRect(i * 16 + 8 - k, 3 + k, k * 2, 1), g.fillRect(i * 16 + 8 - k, 12 - k, k * 2, 1);
    }
  }));
}

export function signBoard(text: string): THREE.Texture {
  const t = new THREE.CanvasTexture(make(128, 64, (g) => {
    g.fillStyle = '#e9ddbd'; g.fillRect(0, 0, 128, 64);
    g.strokeStyle = '#6e2f2a'; g.lineWidth = 5; g.strokeRect(5, 5, 118, 54);
    g.fillStyle = '#3a2016'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 30px serif'; g.fillText(text, 64, 34);
  }));
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
