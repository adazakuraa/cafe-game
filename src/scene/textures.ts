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

/** 窓の上のアーチ。下の中央の太陽から光が放射状に広がるステンドグラス。 */
export function fanlight(): THREE.Texture {
  return toTexture(make(192, 96, (g) => {
    g.translate(96, 96);
    g.scale(1, 0.98);
    g.lineWidth = 2.5; g.strokeStyle = '#2a1a12';
    const piece = (r0: number, r1: number, a0: number, a1: number, color: string) => {
      g.beginPath(); g.arc(0, 0, r1, a0, a1); g.arc(0, 0, r0, a1, a0, true); g.closePath();
      g.fillStyle = color; g.fill(); g.stroke();
    };
    const blue = ['#2f5f9a', '#3f7cb0'];
    const warm = ['#f0b048', '#e07a3c'];
    for (let i = 0; i < 9; i++) {
      const [a0, a1] = [Math.PI + (i * Math.PI) / 9, Math.PI + ((i + 1) * Math.PI) / 9];
      piece(30, 62, a0, a1, warm[i % 2]);
      piece(62, 96, a0, a1, blue[i % 2]);
    }
    piece(0, 30, Math.PI, Math.PI * 2, '#ffe08a');
  }));
}

/** 灯りの笠の色ガラス。上から下へ 琥珀→花の帯→深緑。 */
export function lampGlass(): THREE.Texture {
  return toTexture(make(192, 64, (g) => {
    g.fillStyle = '#2a1a12'; g.fillRect(0, 0, 192, 64);
    const band = (y: number, h: number, w: number, shift: number, colors: string[]) => {
      for (let i = 0; i * w < 192 + w; i++) { g.fillStyle = colors[i % colors.length]; g.fillRect(i * w - shift + 1, y + 1, w - 2, h - 1); }
    };
    band(0, 14, 16, 0, ['#f6c260', '#eeaa48']);
    band(14, 14, 16, 8, ['#ffd67a', '#f6c260']);
    band(28, 18, 24, 0, ['#e8a044', '#e8a044']);
    for (let x = 12; x < 192; x += 24) {
      g.fillStyle = '#c8432e'; g.beginPath(); g.arc(x, 37, 7, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffd67a'; g.beginPath(); g.arc(x, 37, 2.5, 0, Math.PI * 2); g.fill();
    }
    band(46, 18, 12, 0, ['#3f7a5a', '#52906a']);
  }));
}
