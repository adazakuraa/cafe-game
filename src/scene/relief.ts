// ドット絵に厚みをつけた立体。歩く間、体を横へ向けても板に見えないようにする。
// 輪郭から離れた所ほどふくらませ、前と後ろの2枚で閉じる。
import * as THREE from 'three';

const ROUND = 15; // ふくらみが頂点に届くまでのドット数

export function relief(source: HTMLCanvasElement, px: number): THREE.BufferGeometry {
  const { width: w, height: h } = source;
  const alpha = source.getContext('2d')!.getImageData(0, 0, w, h).data;
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < w && (y >= h || alpha[(y * w + x) * 4 + 3] > 127); // 下は体が続いているとみなす
  // 輪郭までの近さ(行きと帰りの2回なぞって求める)
  const far = new Float32Array((w + 2) * (h + 2));
  const at = (x: number, y: number) => (y + 1) * (w + 2) + x + 1;
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) far[at(x, y)] = inside(x, y) ? 99 : 0;
  const near = (x: number, y: number, list: [number, number, number][]) => {
    for (const [dx, dy, d] of list) far[at(x, y)] = Math.min(far[at(x, y)], far[at(x + dx, y + dy)] + d);
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) near(x, y, [[-1, 0, 1], [0, -1, 1], [-1, -1, 1.4], [1, -1, 1.4]]);
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) near(x, y, [[1, 0, 1], [0, 1, 1], [1, 1, 1.4], [-1, 1, 1.4]]);

  // ドットの角ごとの高さ。まわりの平均でなめらかにする
  const rise = (d: number) => Math.sin(Math.min(1, d / ROUND) * (Math.PI / 2)) * ROUND * 0.85;
  const height = (x: number, y: number) => {
    let sum = 0, n = 0;
    for (let j = -2; j <= 1; j++) for (let i = -2; i <= 1; i++) {
      const [cx, cy] = [x + i, y + j];
      if (cx < 0 || cy < 0 || cx >= w || cy >= h) continue;
      sum += rise(far[at(cx, cy)]); n += 1;
    }
    return n ? sum / n : 0;
  };
  const position: number[] = [], uv: number[] = [], index: number[] = [];
  for (const side of [1, -1]) {
    const base = position.length / 3;
    for (let y = 0; y <= h; y++) for (let x = 0; x <= w; x++) {
      position.push((x - w / 2) * px, (h / 2 - y) * px, height(x, y) * px * side);
      uv.push(x / w, 1 - y / h);
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!inside(x, y)) continue;
      const a = base + y * (w + 1) + x, b = a + 1, c = a + w + 1, d = c + 1;
      index.push(...(side > 0 ? [a, c, b, b, c, d] : [a, b, c, b, d, c]));
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}
