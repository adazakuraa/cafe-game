// 壁に掛かる古地図。歴史の変わり方で描き込みが違う。架空の海岸線。
export function drawMap(canvas: HTMLCanvasElement, kind: 'stars' | 'names' | 'body' | 'none'): void {
  const g = canvas.getContext('2d')!;
  const rect = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  rect(0, 0, 96, 72, '#5a3418');
  rect(5, 5, 86, 62, '#e6d6ac');
  const coast = [[14, 58], [20, 46], [30, 44], [34, 34], [46, 32], [50, 22], [62, 24], [70, 12], [84, 16], [80, 28], [68, 34], [66, 46], [52, 46], [44, 56], [28, 54], [14, 58]];
  g.beginPath();
  coast.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.fillStyle = '#b8c89a';
  if (kind !== 'none') g.fill();
  g.strokeStyle = '#3a4a6a';
  g.lineWidth = 1.5;
  g.setLineDash(kind === 'none' ? [3, 2] : []);
  g.stroke();
  g.setLineDash([]);
  if (kind === 'stars') for (const [x, y] of [[20, 16], [36, 14], [78, 52], [64, 60]]) {
    g.strokeStyle = '#a8322c'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x, y); g.lineTo(48, 40); g.stroke();
    rect(x - 2, y, 5, 1, '#a8322c'); rect(x, y - 2, 1, 5, '#a8322c');
  }
  if (kind === 'names') for (const [x, y] of coast) { rect(x - 1, y - 7, 2, 6, '#2a1a1c'); rect(x + 2, y - 5, 2, 5, '#2a1a1c'); rect(x - 1, y, 2, 2, '#a8322c'); }
  if (kind === 'body') ['#a8322c', '#2e6da8', '#3c8c58'].forEach((c, k) => {
    for (const [x, y] of coast.slice(k * 5, k * 5 + 6)) rect(x, y + 3, 2, 2, c);
  });
}
