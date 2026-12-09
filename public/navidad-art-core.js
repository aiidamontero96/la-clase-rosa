/* Shared, deterministic drawing operations. No child names leave the browser. */
(() => {
  'use strict';
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  function cleanName(value) {
    return String(value).normalize('NFC').toLocaleUpperCase('es-ES')
      .replace(/[^A-ZÑÁÉÍÓÚÜ ]/g, '').replace(/\s+/g, ' ').trim().slice(0, 18);
  }
  function namePositions(value) {
    const letters = Array.from(cleanName(value).replace(/ /g, ''));
    const rows = Math.ceil(letters.length / 6), result = [];
    for (let r = 0; r < rows; r++) {
      const row = letters.slice(r * 6, r * 6 + 6), y = rows === 1 ? 57 : 43 + r * 15;
      const step = Math.min(18, 66 / row.length), size = Math.min(22, step * 1.14);
      row.forEach((letter, i) => result.push({ letter, x: 50 + (i - (row.length - 1) / 2) * step, y, size }));
    }
    return result;
  }
  function position(clientX, clientY, rect) {
    return { x: clamp((clientX - rect.left) / rect.width * 100, 6, 94), y: clamp((clientY - rect.top) / rect.height * 100, 10, 85) };
  }
  class History {
    constructor(limit = 60) { this.limit = limit; this.past = []; this.future = []; }
    push(before, after) {
      if (JSON.stringify(before) === JSON.stringify(after)) return false;
      this.past.push({ before: structuredClone(before), after: structuredClone(after) });
      if (this.past.length > this.limit) this.past.shift();
      this.future = []; return true;
    }
    undo() { const item = this.past.pop(); if (!item) return null; this.future.push(item); return structuredClone(item.before); }
    redo() { const item = this.future.pop(); if (!item) return null; this.past.push(item); return structuredClone(item.after); }
  }
  /* Connected regions are computed once. A one-pixel seal closes antialias gaps.
     Regions touching the paper edge are excluded, so paint never floods the page. */
  function regions(rgba, width, height, seal = true) {
    const length = width * height, ink = new Uint8Array(length), barrier = new Uint8Array(length);
    for (let i = 0; i < length; i++) ink[i] = Math.min(rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]) < 185 ? 1 : 0;
    barrier.set(ink);
    if (seal) for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      if (ink[i]) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) barrier[i + dy * width + dx] = 1;
    }
    const labels = new Int32Array(length), queue = new Int32Array(length), areas = [];
    let id = 0;
    for (let seed = 0; seed < length; seed++) {
      if (barrier[seed] || labels[seed]) continue;
      id++; let head = 0, tail = 1, edge = false, sumX = 0, sumY = 0;
      queue[0] = seed; labels[seed] = id;
      while (head < tail) {
        const i = queue[head++], x = i % width, y = Math.floor(i / width);
        sumX += x; sumY += y;
        if (x === 0 || y === 0 || x === width - 1 || y === height - 1) edge = true;
        const neighbours = [];
        if (x) neighbours.push(i - 1); if (x < width - 1) neighbours.push(i + 1);
        if (y) neighbours.push(i - width); if (y < height - 1) neighbours.push(i + width);
        for (const n of neighbours) if (!barrier[n] && !labels[n]) { labels[n] = id; queue[tail++] = n; }
      }
      const usable = !edge && tail >= Math.max(12, length * .000035);
      if (!usable) for (let j = 0; j < tail; j++) labels[queue[j]] = -1;
      else areas.push({ id, size: tail, x: sumX / tail, y: sumY / tail, seed });
    }
    return { labels, areas, width, height };
  }
  function regionAt(map, x, y) {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= map.width || y >= map.height) return 0;
    const direct = map.labels[y * map.width + x];
    if (direct > 0) return direct;
    if (direct === -1) return 0;
    for (let r = 1; r <= 7; r++) for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) {
      const px = x + dx, py = y + dy;
      if (px < 0 || py < 0 || px >= map.width || py >= map.height) continue;
      const n = map.labels[py * map.width + px]; if (n > 0) return n;
    }
    return 0;
  }
  window.ROSA_ART_CORE = { clamp, cleanName, namePositions, position, History, regions, regionAt };
})();
