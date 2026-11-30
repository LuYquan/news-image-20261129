// news-image-20261129: draws one 1024x1024 PNG summing up the world news
// of Sunday 29 November 2026. Node 22, standard library only, deterministic.
import { writeFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { join } from "node:path";
const W = 1024, H = 1024;
const FB = new Uint8Array(W * H * 3);
type C = [number, number, number];
const PAPER: C = [246, 241, 229], INK: C = [25, 21, 18], RED: C = [158, 27, 27];
const BLU: C = [29, 78, 137], TEAL: C = [15, 118, 110], GLD: C = [180, 83, 9];
const GRN: C = [22, 101, 52], GRY: C = [107, 100, 90], WHT: C = [255, 253, 246];
const SKY: C = [186, 214, 232], SAND: C = [226, 214, 188], PNK: C = [219, 120, 110];
function px(x: number, y: number, c: C): void {
  const xi = Math.round(x), yi = Math.round(y);
  if (xi < 0 || yi < 0 || xi >= W || yi >= H) return;
  const o = (yi * W + xi) * 3; FB[o] = c[0]; FB[o + 1] = c[1]; FB[o + 2] = c[2];
}
function R(x: number, y: number, w: number, h: number, c: C): void {
  const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y));
  const x1 = Math.min(W, Math.round(x + w)), y1 = Math.min(H, Math.round(y + h));
  for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
    const o = (yy * W + xx) * 3; FB[o] = c[0]; FB[o + 1] = c[1]; FB[o + 2] = c[2];
  }
}
function disc(cx: number, cy: number, r: number, c: C): void {
  const rr = Math.max(0, Math.round(r));
  for (let yy = -rr; yy <= rr; yy++) for (let xx = -rr; xx <= rr; xx++)
    if (xx * xx + yy * yy <= rr * rr + rr) px(cx + xx, cy + yy, c);
}
function ring(cx: number, cy: number, r: number, t: number, c: C): void {
  for (let a = 0; a < 360; a += 1) {
    const rad = a * Math.PI / 180;
    for (let k = 0; k < t; k++) px(cx + (r - k) * Math.cos(rad), cy + (r - k) * Math.sin(rad), c);
  }
}
function L(x0: number, y0: number, x1: number, y1: number, t: number, c: C): void {
  const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
  const r = Math.max(0.5, t / 2);
  for (let i = 0; i <= n; i++) disc(x0 + dx * i / n, y0 + dy * i / n, r, c);
}
function PL(pts: number[][], t: number, c: C, closed = false): void {
  for (let i = 0; i + 1 < pts.length; i++) L(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c);
  if (closed && pts.length > 2) L(pts[pts.length - 1][0], pts[pts.length - 1][1], pts[0][0], pts[0][1], t, c);
}
function PG(pts: number[][], c: C): void {
  let y0 = 1e9, y1 = -1e9;
  for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  for (let y = Math.ceil(y0); y <= y1; y++) {
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y))
        xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
    }
    xs.sort((m, n) => m - n);
    for (let k = 0; k + 1 < xs.length; k += 2) R(Math.ceil(xs[k]), y, Math.floor(xs[k + 1]) - Math.ceil(xs[k]) + 1, 1, c);
  }
}
const F: Record<string, string> = {
  A: "0,10 3.5,0 7,10;2,7 5,7",
  B: "0,0 0,10 6,10 7,8 6,6 0,6;6,6 7,4 6,2 5,0 0,0",
  C: "7,2 5,0 2,0 0,2 0,8 2,10 5,10 7,8",
  D: "0,0 0,10 5,10 7,8 7,2 5,0 0,0",
  E: "7,0 0,0 0,10 7,10;0,5 5,5",
  F: "7,0 0,0 0,10;0,5 5,5",
  G: "7,2 5,0 2,0 0,2 0,8 2,10 5,10 7,8 7,5;5,5 7,5",
  H: "0,0 0,10;7,0 7,10;0,5 7,5",
  I: "3.5,0 3.5,10;1,0 6,0;1,10 6,10",
  J: "2,0 6,0;5,0 5,8 4,10 2,10 1,8",
  K: "0,0 0,10;7,0 0,5 7,10",
  L: "0,0 0,10 7,10",
  M: "0,10 0,0 3.5,6 7,0 7,10",
  N: "0,10 0,0 7,10 7,0",
  O: "2,0 5,0 7,2 7,8 5,10 2,10 0,8 0,2 2,0",
  P: "0,10 0,0 5,0 7,2 7,4 5,6 0,6",
  Q: "2,0 5,0 7,2 7,8 5,10 2,10 0,8 0,2 2,0;4,7 7,10",
  R: "0,10 0,0 5,0 7,2 7,4 5,6 0,6;4,6 7,10",
  S: "6,1 4,0 2,0 0,2 0,4 2,6 5,6 7,8 7,9 5,10 3,10",
  T: "0,0 7,0;3.5,0 3.5,10",
  U: "0,0 0,8 2,10 5,10 7,8 7,0",
  V: "0,0 3.5,10 7,0",
  W: "0,0 2,10 3.5,4 5,10 7,0",
  X: "0,0 7,10;7,0 0,10",
  Y: "0,0 3.5,5 7,0;3.5,5 3.5,10",
  Z: "0,0 7,0 0,10 7,10",
  "0": "2,0 5,0 7,2 7,8 5,10 2,10 0,8 0,2 2,0",
  "1": "3,1 4,0 4,10;1,10 6,10",
  "2": "1,2 2,0 5,0 6,2 6,4 0,10 7,10",
  "3": "1,0 5,0 7,2 6,4 4,5 6,5 7,7 6,9 4,10 1,10",
  "4": "0,0 0,7 7,7;5,0 5,10",
  "5": "7,0 0,0 0,5 5,5 7,7 7,9 5,10 1,10",
  "6": "6,1 4,0 2,1 1,3 0,6 0,8 2,10 5,10 7,8 7,6 5,5 2,5",
  "7": "0,0 7,0 3,10",
  "8": "2,0 5,0 7,2 7,4 5,5 2,5 0,4 0,2 2,0;2,5 5,5 7,7 7,8 5,10 2,10 0,8 0,7 2,5",
  "9": "2,1 4,0 6,0 7,2 7,5 5,7 2,7 1,6 1,4 2,2 4,1;6,7 6,10 4,10",
  ".": "2.5,8.5 3.5,8.5 3.5,9.5 2.5,9.5",
  ",": "2.5,8.5 3.5,8.5 3.5,9.5 2.5,9.5;3,9.5 2,10.5",
  ":": "2.5,2.5 3.5,2.5 3.5,3.5 2.5,3.5;2.5,8 3.5,8 3.5,9 2.5,9",
  ";": "2.5,2.5 3.5,2.5 3.5,3.5 2.5,3.5;2.5,8 3.5,8 3.5,9 2.5,9;3,9 2,10.5",
  "'": "3,0 2.5,3",
  '"': "2,0 2,3;4.5,0 4.5,3",
  "-": "1,5 6,5",
  "(": "5,0 3,2 3,8 5,10",
  ")": "2,0 4,2 4,8 2,10",
  "/": "1,10 6,0",
  "%": "1,0 2,0 2,1 1,1;5,9 6,9 6,10 5,10;0,10 7,0",
  "#": "2,0 2,10;5,0 5,10;0,3 7,3;0,7 7,7",
  "!": "3.5,0 3.5,7;2.5,8.5 3.5,8.5 3.5,9.5 2.5,9.5",
  "?": "2,1 4,0 6,1 6,3 4,5 3.5,6 3.5,7;2.5,8.5 3.5,8.5 3.5,9.5 2.5,9.5",
  "+": "3.5,2 3.5,8;1,5 6,5",
  "=": "1,3.5 6,3.5;1,6.5 6,6.5",
  "*": "3.5,1 3.5,9;1,3 6,7;6,3 1,7",
  "$": "3,0 3,10;6,2 4,1 2,1 1,3 1,5 3,6 5,6 6,8 6,9 4,10 2,10",
  "•": "2,4 4,4 4,6 2,6",
};
const ADV: Record<string, number> = {
  I: 6, J: 6, M: 8, W: 9, "1": 6, " ": 4, ".": 4, ",": 4, ":": 4, ";": 4,
  "'": 3, "-": 6, "(": 5, ")": 4, "/": 6, "%": 8, "!": 3, "?": 7, "+": 6,
  "=": 6, "#": 8, "$": 7, "*": 7, '"': 6, "•": 5,
};
function adv(ch: string): number { return ADV[ch] ?? 7; }
function rrEff(size: number): number { return size <= 12 ? 0 : Math.round(Math.max(1, Math.round(size / 7)) / 2); }
function gapW(size: number, track = 0): number { return size / 10 + track + Math.max(0, 2 * rrEff(size) - size / 10 + 1); }
function stepW(ch: string, size: number, track = 0): number { return adv(ch) * (size / 10) + gapW(size, track); }
function tw(s: string, size: number, track = 0): number {
  let w = 0;
  for (const ch of s) w += stepW(ch, size, track);
  return w - (s.length ? gapW(size, track) : 0);
}
const SERIF = "IHEFLMNUBDPRKT";
function drawGlyph(x: number, y: number, ch: string, size: number, c: C, serif: boolean): void {
function thinPL(pts: number[][], c: C): void { for (let i = 0; i + 1 < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c); } }
  const g = F[ch]; if (!g) return;
  const s = size / 10, t = Math.max(1, Math.round(size / 7));
  for (const st of g.split(";")) {
    const pts = st.trim().split(/\s+/).map((p) => {
      const [a, b] = p.split(",").map(Number);
      return [x + a * s, y + b * s];
    });
    if (size <= 12) thinPL(pts, c); else PL(pts, t, c);
  }
}
function T(x: number, y: number, s: string, size: number, c: C,
  align: "l" | "c" | "r" = "l", serif = false, track = 0): number {
  let xx = x;
  if (align === "c") xx = x - tw(s, size, track) / 2;
  if (align === "r") xx = x - tw(s, size, track);
  for (const ch of s) {
    drawGlyph(xx, y, ch, size, c, serif);
    xx += stepW(ch, size, track);
  }
  return xx;
}
function wrap(s: string, maxW: number, size: number, track = 0): string[] {
  const words = s.split(" "), lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? cur + " " + w : w;
    if (tw(test, size, track) <= maxW || !cur) cur = test;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function para(x: number, y: number, s: string, maxW: number, size: number,
  c: C, lh: number, track = 0): number {
  const lines = wrap(s, maxW, size, track);
  lines.forEach((ln, i) => T(x, y + i * lh, ln, size, c, "l", false, track));
  return y + lines.length * lh;
}
const CRC_T: number[] = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_T[n] = c >>> 0;
}
function crc32(b: Buffer): number {
  let c = 0xffffffff;
  for (const v of b) c = CRC_T[(c ^ v) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function encodePNG(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(FB.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
function writeOutput(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  for (const f of readdirSync(outDir)) rmSync(join(outDir, f), { recursive: true, force: true });
  writeFileSync(join(outDir, "entry.png"), encodePNG());
}
const LAND: number[][] = [
  [11, 5, 7, 4.5], [25, 1.5, 3, 1.5], [21, 19, 4, 6], [34, 4.5, 3.5, 2],
  [35, 14, 5, 6.5], [48, 4.5, 11, 3.5], [51, 11.5, 4, 1.5], [55, 19.5, 4, 2],
  [46, 10.5, 1.5, 2.5], [31.5, 4.5, 0.8, 1.2], [40.5, 20.5, 0.7, 1.5], [62, 23, 0.8, 1.5],
];
function onLand(gx: number, gy: number): boolean {
  for (const [cx, cy, rx, ry] of LAND) {
    const dx = (gx - cx) / rx, dy = (gy - cy) / ry;
    if (dx * dx + dy * dy <= 1) return true;
  }
  return false;
}
function drawMap(x: number, y: number, w: number, h: number): void {
  R(x, y, w, h, [214, 228, 238]);
  for (let gy = 0; gy < 30; gy++) for (let gx = 0; gx < 64; gx++)
    if (onLand(gx + 0.5, gy + 0.5)) disc(x + (gx + 0.5) * w / 64, y + (gy + 0.5) * h / 30, 1.1, [58, 74, 66]);
}
const PINS: [number, number, string][] = [
  [-3.7, 40.4, "1"], [30.5, 50.4, "2"], [121.6, 25.0, "3"], [39.2, 21.5, "5"],
  [34.5, 31.5, "6"], [56.3, 26.5, "7"], [15.3, -4.3, "8"], [7.4, 46.9, "9"],
  [116.4, 39.9, "10"], [-0.1, 51.5, "11"], [19.8, 41.3, "12"], [-118.2, 34.0, "13"],
  [-78.5, -0.2, "14"],
];
function drawPins(x: number, y: number, w: number, h: number): void {
  for (const [lon, lat, n] of PINS) {
    const px = x + (lon + 180) / 360 * w, py = y + (75 - lat) / 130 * h;
    disc(px, py, 7, RED); ring(px, py, 7, 1, WHT);
    T(px, py - 4.5, n, 9, WHT, "c");
  }
}
function sSpain(x: number, y: number, w: number, h: number): void {
  R(x + 6, y + 6, w - 12, h * 0.16, RED); R(x + 6, y + 6 + h * 0.16, w - 12, h * 0.16, GLD);
  R(x + 6, y + 6 + h * 0.32, w - 12, h * 0.16, RED);
  PG([[x + w * 0.42, y + h * 0.52], [x + w * 0.58, y + h * 0.52], [x + w * 0.54, y + h * 0.66], [x + w * 0.46, y + h * 0.66]], WHT);
  R(x + w * 0.18, y + h * 0.62, w * 0.64, h * 0.06, INK); R(x + w * 0.18, y + h * 0.68, w * 0.64, h * 0.24, BLU);
  PL([[x + w * 0.30, y + h * 0.80], [x + w * 0.42, y + h * 0.88], [x + w * 0.68, y + h * 0.70]], 4, WHT);
}
function sDove(x: number, y: number, w: number, h: number): void {
  PG([[x + w * 0.12, y + h * 0.42], [x + w * 0.45, y + h * 0.28], [x + w * 0.72, y + h * 0.30], [x + w * 0.88, y + h * 0.16], [x + w * 0.60, y + h * 0.48], [x + w * 0.32, y + h * 0.60]], WHT);
  disc(x + w * 0.80, y + h * 0.22, 6, WHT); disc(x + w * 0.83, y + h * 0.20, 1.5, INK);
  PG([[x + w * 0.30, y + h * 0.30], [x + w * 0.48, y + h * 0.14], [x + w * 0.55, y + h * 0.34]], [220, 225, 230]);
  L(x + w * 0.25, y + h * 0.62, x + w * 0.55, y + h * 0.92, 3, GRN);
  disc(x + w * 0.42, y + h * 0.78, 5, GRN); disc(x + w * 0.55, y + h * 0.88, 5, GRN);
  for (let i = 0; i < 5; i++) R(x + 8 + i * (w - 16) / 5, y + h * 0.97 - 1, (w - 16) / 10, 2, RED);
}
function sAtom(x: number, y: number, w: number, h: number): void {
  PG([[x + w * 0.08, y + h * 0.20], [x + w * 0.55, y + h * 0.20], [x + w * 0.48, y + h * 0.90], [x + w * 0.15, y + h * 0.90]], [205, 205, 198]);
  R(x + w * 0.10, y + h * 0.20, w * 0.43, h * 0.07, INK);
  disc(x + w * 0.28, y + h * 0.12, 6, WHT); disc(x + w * 0.40, y + h * 0.08, 5, WHT);
  ring(x + w * 0.74, y + h * 0.62, 16, 2, BLU);
  L(x + w * 0.60, y + h * 0.50, x + w * 0.88, y + h * 0.74, 2, BLU);
  L(x + w * 0.88, y + h * 0.50, x + w * 0.60, y + h * 0.74, 2, BLU);
  disc(x + w * 0.74, y + h * 0.62, 4, RED);
}
function sRocket(x: number, y: number, w: number, h: number): void {
  PG([[x + w * 0.42, y + h * 0.06], [x + w * 0.50, y], [x + w * 0.58, y + h * 0.06]], RED);
  PG([[x + w * 0.42, y + h * 0.06], [x + w * 0.58, y + h * 0.06], [x + w * 0.58, y + h * 0.48], [x + w * 0.42, y + h * 0.48]], WHT);
  disc(x + w * 0.50, y + h * 0.22, 4, BLU);
  PG([[x + w * 0.42, y + h * 0.48], [x + w * 0.34, y + h * 0.62], [x + w * 0.44, y + h * 0.52]], RED);
  PG([[x + w * 0.58, y + h * 0.48], [x + w * 0.66, y + h * 0.62], [x + w * 0.56, y + h * 0.52]], RED);
  PG([[x + w * 0.46, y + h * 0.50], [x + w * 0.54, y + h * 0.50], [x + w * 0.58, y + h * 0.68], [x + w * 0.42, y + h * 0.68]], GLD);
  PG([[x + w * 0.08, y + h * 0.84], [x + w * 0.24, y + h * 0.74], [x + w * 0.56, y + h * 0.74], [x + w * 0.76, y + h * 0.84], [x + w * 0.92, y + h * 0.84], [x + w * 0.92, y + h * 0.92], [x + w * 0.08, y + h * 0.92]], INK);
  disc(x + w * 0.28, y + h * 0.92, 5, INK); disc(x + w * 0.72, y + h * 0.92, 5, INK);
}
function sPort(x: number, y: number, w: number, h: number): void {
  L(x + 8, y + 8, x + 8, y + h - 14, 3, INK); L(x + 8, y + 10, x + w - 10, y + 6, 3, INK);
  L(x + w * 0.6, y + 6, x + w * 0.6, y + h - 14, 3, INK);
  PG([[x + 4, y + h - 16], [x + w - 4, y + h - 16], [x + w - 10, y + h - 4], [x + 10, y + h - 4]], [90, 60, 40]);
  R(x + w * 0.25, y + h - 32, w * 0.16, h * 0.12, RED); R(x + w * 0.45, y + h - 32, w * 0.16, h * 0.12, BLU);
  R(x + w * 0.65, y + h - 32, w * 0.16, h * 0.12, GLD); L(x + 4, y + h - 2, x + w - 4, y + h - 2, 2, BLU);
}
function sPeace(x: number, y: number, w: number, h: number): void {
  disc(x + w * 0.32, y + h * 0.48, w * 0.26, BLU); R(x + w * 0.05, y + h * 0.48, w * 0.54, h * 0.08, BLU);
  disc(x + w * 0.32, y + h * 0.48, 3, WHT);
  L(x + w * 0.72, y + h * 0.10, x + w * 0.72, y + h * 0.62, 2, INK);
  PG([[x + w * 0.72, y + h * 0.12], [x + w * 0.96, y + h * 0.22], [x + w * 0.72, y + h * 0.32]], WHT);
  L(x + w * 0.20, y + h * 0.82, x + w * 0.50, y + h * 0.92, 3, GRN); disc(x + w * 0.40, y + h * 0.86, 4, GRN);
}
function sTanker(x: number, y: number, w: number, h: number): void {
  PG([[x + 4, y + h * 0.55], [x + w - 4, y + h * 0.55], [x + w - 12, y + h * 0.80], [x + 12, y + h * 0.80]], [60, 50, 45]);
  R(x + w * 0.20, y + h * 0.38, w * 0.14, h * 0.17, RED); R(x + w * 0.45, y + h * 0.38, w * 0.14, h * 0.17, WHT);
  R(x + w * 0.68, y + h * 0.38, w * 0.10, h * 0.17, GLD);
  disc(x + w * 0.78, y + h * 0.20, 6, INK);
  L(x + w * 0.78, y + h * 0.20 - 11, x + w * 0.78, y + h * 0.20 + 11, 2, INK);
  L(x + w * 0.78 - 11, y + h * 0.20, x + w * 0.78 + 11, y + h * 0.20, 2, INK);
  L(x + 4, y + h * 0.88, x + w - 4, y + h * 0.88, 2, BLU); L(x + 10, y + h * 0.95, x + w - 10, y + h * 0.95, 2, BLU);
}
function sVirus(x: number, y: number, w: number, h: number): void {
  disc(x + w * 0.55, y + h * 0.52, w * 0.24, RED);
  for (let a = 0; a < 8; a++) {
    const r = a * Math.PI / 4;
    L(x + w * 0.55 + Math.cos(r) * w * 0.24, y + h * 0.52 + Math.sin(r) * w * 0.24,
      x + w * 0.55 + Math.cos(r) * w * 0.34, y + h * 0.52 + Math.sin(r) * w * 0.34, 2, RED);
  }
  R(x + w * 0.04, y + h * 0.06, w * 0.22, h * 0.22, WHT);
  R(x + w * 0.12, y + h * 0.09, w * 0.06, h * 0.16, RED); R(x + w * 0.07, y + h * 0.14, w * 0.16, h * 0.06, RED);
}
function sSwiss(x: number, y: number, w: number, h: number): void {
  R(x + w * 0.08, y + h * 0.10, w * 0.44, h * 0.44, RED);
  R(x + w * 0.26, y + h * 0.15, w * 0.08, h * 0.34, WHT); R(x + w * 0.13, y + h * 0.28, w * 0.34, h * 0.08, WHT);
  PG([[x + w * 0.60, y + h * 0.55], [x + w * 0.92, y + h * 0.55], [x + w * 0.86, y + h * 0.92], [x + w * 0.66, y + h * 0.92]], WHT);
  PL([[x + w * 0.66, y + h * 0.68], [x + w * 0.73, y + h * 0.78], [x + w * 0.86, y + h * 0.62]], 3, GRN);
}
function sSpace(x: number, y: number, w: number, h: number): void {
  R(x + w * 0.35, y + h * 0.40, w * 0.30, h * 0.14, INK);
  R(x + w * 0.05, y + h * 0.34, w * 0.28, h * 0.26, BLU); R(x + w * 0.67, y + h * 0.34, w * 0.28, h * 0.26, BLU);
  L(x + w * 0.05, y + h * 0.47, x + w * 0.33, y + h * 0.47, 1, WHT); L(x + w * 0.67, y + h * 0.47, x + w * 0.95, y + h * 0.47, 1, WHT);
  disc(x + w * 0.72, y + h * 0.78, 7, WHT); PG([[x + w * 0.67, y + h * 0.75], [x + w * 0.77, y + h * 0.75], [x + w * 0.72, y + h * 0.64]], RED);
  disc(x + w * 0.15, y + h * 0.15, 1.5, WHT); disc(x + w * 0.88, y + h * 0.14, 1.5, WHT); disc(x + w * 0.92, y + h * 0.88, 1.5, WHT);
}
function sRugby(x: number, y: number, w: number, h: number): void {
  PG([[x + w * 0.12, y + h * 0.30], [x + w * 0.28, y + h * 0.08], [x + w * 0.68, y + h * 0.08], [x + w * 0.84, y + h * 0.30], [x + w * 0.68, y + h * 0.52], [x + w * 0.28, y + h * 0.52]], [139, 69, 19]);
  L(x + w * 0.28, y + h * 0.30, x + w * 0.68, y + h * 0.30, 2, WHT);
  L(x + w * 0.40, y + h * 0.16, x + w * 0.40, y + h * 0.44, 1, WHT); L(x + w * 0.56, y + h * 0.16, x + w * 0.56, y + h * 0.44, 1, WHT);
  PG([[x + w * 0.60, y + h * 0.62], [x + w * 0.90, y + h * 0.62], [x + w * 0.86, y + h * 0.80], [x + w * 0.64, y + h * 0.80]], GLD);
  R(x + w * 0.72, y + h * 0.80, w * 0.06, h * 0.08, GLD); R(x + w * 0.66, y + h * 0.88, w * 0.18, h * 0.05, GLD);
}
function sProtest(x: number, y: number, w: number, h: number): void {
  const shirts: C[] = [INK, BLU, RED, GRN];
  for (let i = 0; i < 4; i++) {
    disc(x + w * (0.15 + i * 0.22), y + h * 0.45, 6, [205, 155, 120]);
    R(x + w * (0.15 + i * 0.22) - 9, y + h * 0.55, 18, h * 0.28, shirts[i]);
  }
  L(x + w * 0.30, y + h * 0.14, x + w * 0.30, y + h * 0.45, 2, INK);
  R(x + w * 0.18, y + h * 0.08, w * 0.30, h * 0.14, WHT); R(x + w * 0.18, y + h * 0.08, w * 0.30, h * 0.03, RED);
  L(x + w * 0.74, y + h * 0.20, x + w * 0.74, y + h * 0.45, 2, INK);
  R(x + w * 0.62, y + h * 0.14, w * 0.28, h * 0.14, WHT);
}
function sShop(x: number, y: number, w: number, h: number): void {
  PG([[x + w * 0.08, y + h * 0.35], [x + w * 0.45, y + h * 0.35], [x + w * 0.40, y + h * 0.88], [x + w * 0.13, y + h * 0.88]], RED);
  L(x + w * 0.18, y + h * 0.35, x + w * 0.18, y + h * 0.20, 3, INK);
  L(x + w * 0.35, y + h * 0.35, x + w * 0.35, y + h * 0.20, 3, INK);
  L(x + w * 0.18, y + h * 0.20, x + w * 0.35, y + h * 0.20, 3, INK);
  R(x + w * 0.55, y + h * 0.70, w * 0.09, h * 0.15, BLU); R(x + w * 0.68, y + h * 0.55, w * 0.09, h * 0.30, BLU);
  R(x + w * 0.81, y + h * 0.38, w * 0.09, h * 0.47, GRN);
  L(x + w * 0.55, y + h * 0.68, x + w * 0.72, y + h * 0.53, 2, INK);
  L(x + w * 0.72, y + h * 0.53, x + w * 0.85, y + h * 0.36, 2, INK);
}
function sGuitar(x: number, y: number, w: number, h: number): void {
  disc(x + w * 0.36, y + h * 0.58, w * 0.22, GLD); ring(x + w * 0.36, y + h * 0.58, w * 0.10, 2, INK);
  L(x + w * 0.50, y + h * 0.46, x + w * 0.84, y + h * 0.16, 6, INK);
  R(x + w * 0.82, y + h * 0.08, w * 0.12, h * 0.12, INK);
  disc(x + w * 0.86, y + h * 0.16, 6, GLD);
  L(x + w * 0.08, y + h * 0.88, x + w * 0.92, y + h * 0.88, 2, BLU);
  L(x + w * 0.14, y + h * 0.95, x + w * 0.86, y + h * 0.95, 2, BLU);
}
type Sc = (x: number, y: number, w: number, h: number) => void;
type Story = [number, string, string, string, string, string, Sc];
const BIG: Story[] = [
  [1, "SPAIN - ELECTION", "SANCHEZ OUT AS RIGHT WINS SPAIN",
   "FEIJOO'S PP TAKES 132 SEATS; WITH VOX'S 52 AND TWO ALLIES THE RIGHT BLOC HOLDS 186 OF 350. SANCHEZ CONCEDES AFTER EIGHT YEARS; TURNOUT TOPS 78%.",
   "REUTERS", "CONFIRMED", sSpain],
  [2, "UKRAINE - DIPLOMACY", "ZELENSKYY OFFERS FRONT-LINE CEASEFIRE",
   "KYIV WILL STOP WHERE ITS TROOPS STAND AND TALK, HE TELLS AL JAZEERA. NO RECOGNITION OF ANNEXATIONS. TRUMP: 'PROGRESS'.",
   "AL JAZEERA", "CONFIRMED", sDove],
  [3, "TAIWAN - ENERGY", "TAIWAN VOTES NUCLEAR BACK",
   "FINAL COUNT ON SUNDAY: 7.43M YES, 62% OF VALID VOTES, ENDING THE 'NUCLEAR-FREE HOMELAND' POLICY. DPP WINS 10 OF 22 MAYORAL RACES.",
   "AP", "CONFIRMED", sAtom],
  [4, "BUSINESS - TECH", "TESLA AND SPACEX NEAR $3.4TN MERGER",
   "WSJ REPORTS THE ALL-STOCK TIE-UP COULD BE AGREED BY YEAR-END, THE BIGGEST DEAL EVER. NOTHING SIGNED; TESLA HOLDERS MAY SEEK A 20% PREMIUM.",
   "WSJ", "REPORTED", sRocket],
];
const SMALL: Story[] = [
  [5, "MIDDLE EAST - YEMEN", "HOUTHIS CLAIM JEDDAH PORT STRIKE",
   "HOUTHIS SAY THEY HIT JEDDAH PORT AND TWO GAS PLANTS; RIYADH HAS NOT CONFIRMED IT. PAKISTAN SENDS TROOPS.",
   "AP", "CLAIM", sPort],
  [6, "GAZA - PEACE", "ISRAEL BACKS PILOT GAZA FORCE",
   "CABINET APPROVES A PILOT INTERNATIONAL FORCE TO DISARM HAMAS. EISENKOT ENDS UNITY TALKS WITH NETANYAHU.",
   "WAPO", "REPORTED", sPeace],
  [7, "GULF - ENERGY", "IRGC: THIRD TANKER HIT BY MINE",
   "IRAN'S GUARD SAYS A THIRD TANKER STRUCK A MINE IN HORMUZ ON SUNDAY, ONE ABANDONED AFTER EXPLODING.",
   "IRGC", "CLAIM", sTanker],
  [8, "HEALTH - AFRICA", "EBOLA DEATHS PASS 6,000",
   "DR CONGO'S OUTBREAK HAS KILLED 6,025 OF 12,254 CASES, GOVERNMENT DATA SHOWS. THE TOLL IS PROBABLY AN UNDERCOUNT.",
   "REUTERS", "CONFIRMED", sVirus],
  [9, "EUROPE - VOTE", "SWISS BACK EASING ARMS EXPORTS",
   "VOTERS APPROVE EASING WAR-MATERIAL EXPORTS TO 36 NATIONS, 54.3% TO 45.7%. FIREWORKS CURBS PASS TOO.",
   "REUTERS", "CONFIRMED", sSwiss],
  [10, "SPACE - CHINA", "SHENZHOU-23 HEADS HOME",
   "CAPSULE UNDOCKS FROM TIANGONG WITH PAKISTAN'S ZEESHAN ALI, FIRST NON-CHINESE ABOARD, AFTER FIVE DAYS.",
   "XINHUA", "CONFIRMED", sSpace],
  [11, "SPORT - RUGBY", "FRANCE WIN FIRST NATIONS TITLE",
   "FRANCE BEAT WORLD CHAMPIONS SOUTH AFRICA 40-34 AT TWICKENHAM TO WIN THE INAUGURAL NATIONS CHAMPIONSHIP.",
   "REUTERS", "CONFIRMED", sRugby],
  [12, "EUROPE - PROTEST", "ALBANIA PROTESTS TURN VIOLENT",
   "SECOND DAY OF STUDENT-LED PROTESTS IN TIRANA: STONES, TEAR GAS, RUBBER BULLETS. 12 MORE HURT.",
   "REUTERS", "CONFIRMED", sProtest],
  [13, "ECONOMY - RETAIL", "BLACK FRIDAY: $13.1BN ONLINE",
   "US ONLINE SPENDING ON BLACK FRIDAY CLIMBS TO $13.1BN, ADOBE DATA SHOWS, DESPITE TARIFF-DRIVEN PRICE RISES.",
   "ADOBE", "REPORTED", sShop],
  [14, "CULTURE - MUSIC", "BEACH BOYS' MIKE LOVE DIES AT 85",
   "MIKE LOVE, THE BEACH BOYS CO-FOUNDER WHO KEPT THE SURF SOUND ALIVE FOR SIX DECADES, DIES AT 85.",
   "AP", "CONFIRMED", sGuitar],
];
const ALSO: [number, string, string, string][] = [
  [15, "SPAIN: TRUMP, MELONI, LE PEN, MILEI HAIL RIGHT WIN", "RTRS", "REP"],
  [16, "CHINA: BEIJING RENEWS REUNIFICATION CALL", "XINHUA", "OFFICIAL"],
  [17, "UKRAINE: RUSSIAN STRIKE HITS ODESA FLATS, 1 KILLED", "RFE", "REP"],
  [18, "UKRAINE: DRONE ATTACKS KILL AT LEAST 6, WOUND 20+", "AP", "REP"],
  [19, "SUDAN: TWO DRONES KILL 14 CIVILIANS IN WEST KORDOFAN", "OBSERVATORY", "CLAIM"],
  [20, "BANGLADESH: TWO KILLED BEFORE HASINA RETURN", "AP", "REP"],
  [21, "ECUADOR: EL NINO FLOODS KILL AT LEAST 34 SINCE AUG", "GOVT", "CONF"],
  [22, "PERU: ARMY HELICOPTER CRASHES IN THE ANDES, 8 KILLED", "AP", "REP"],
  [23, "ESTONIA: RUSSIAN BORDER SEALED FOR SIX MONTHS", "RTRS", "CONF"],
  [24, "SWEDEN: OUTGOING PM WINS KINGMAKER BACKING", "RTRS", "REP"],
  [25, "USA: 90+ AFTERSHOCKS AFTER LA M5.0 QUAKE", "ABC7", "CONF"],
  [26, "SPORT: WORLD AQUATICS PULLS TWO EVENTS FROM CANADA", "RTRS", "CONF"],
  [27, "USA: HACKERS BREACH AIR FORCE CLOUD ONE", "RTRS", "REP"],
  [28, "TECH: $974M NVIDIA CHIPS SMUGGLED TO CHINA", "DOJ", "REP"],
  [29, "USA: TRUMP FAMILY TOKEN LOSES HALF OVERNIGHT", "MEDIUM", "REP"],
  [30, "JAPAN: BOJ WARNS INFLATION MAY TOP 3%", "RTRS", "REP"],
  [31, "USA: 3M SCREENED, 1,600 FLIGHTS DELAYED", "TSA", "CONF"],
  [32, "SPORT: NZ EXTEND LEAD OVER INDIA IN TEST", "AP", "REP"],
  [33, "SPORT: VAR DENIES MAN CITY AT ARSENAL; ROMA 4-0", "SKY", "CONF"],
  [34, "MEXICO: UN'S ALBANESE ARRIVES AFTER BAN", "UN", "CONF"],
  [35, "IRAQ: KURDISTAN CLOSES IRAN, SYRIA CROSSINGS", "ISW", "REP"],
  [36, "UK: LABOUR PLANS 1.6BN GBP STREAMING LEVY", "TELEGRAPH", "REP"],
  [37, "BUSINESS: SPACEX STOCK GIFT PLAN QUESTIONED", "BLOOMBERG", "REP"],
  [38, "USA: ICE AGENT FILMED DRAGGING MAN IN STORE", "AP", "REP"],
  [39, "UK: MAN CHARGED OVER NEWHAM TEEN MURDER", "GUARDIAN", "CONF"],
  [40, "TAIWAN: YUNLIN RECOUNT, BALLOTS SEALED", "CNA", "REP"],
  [41, "YEMEN: HOUTHIS OUTLINE CEASEFIRE TERMS", "XINHUA", "CLAIM"],
  [42, "SAUDI: COALITION DOWNS 3 MISSILES AND A DRONE", "COALITION", "CLAIM"],
];
const NUMBERS: [string, string][] = [
  ["186/350", "RIGHT-BLOC SEATS"], ["78%", "SPAIN TURNOUT"],
  ["7.43M", "YES VOTES, TAIWAN"], ["54.3%", "SWISS YES, ARMS"],
  ["6,025", "EBOLA DEATHS"], ["$3.4TN", "TESLA + SPACEX"],
  ["$13.1BN", "BLACK FRIDAY SALES"], ["90+", "LA AFTERSHOCKS"],
];
const TL: [string, string][] = [
  ["08:00", "ZELENSKYY DEAL"], ["11:00", "SWISS ARMS VOTE"],
  ["11:55", "EBOLA TOPS 6,000"], ["15:42", "SHENZHOU-23"],
  ["18:43", "JEDDAH STRIKE"], ["18:55", "FRANCE WIN"],
  ["20:40", "SANCHEZ OUT"], ["21:56", "TESLA-SPACEX"],
];
const DC: string[] = [
  "DUTERTE TRIAL - OPENS MON 30 NOV, NOT SUN.",
  "KIM CHINA VISIT - ANNOUNCED MON 30 NOV.",
  "TRUMP TARIFFS - PROPOSED WED 25 NOV.",
  "MSF CLINIC STRIKE - FRI 27 NOV; UN SPOKE SUN.",
  "LA M5.0 QUAKE - STRUCK SAT 28 NOV.",
  "TAIWAN VOTE - HELD SAT 28 NOV; COUNT SUN.",
];
function frame(x: number, y: number, w: number, h: number): void {
  R(x, y, w, h, WHT);
  R(x, y, w, 1, INK); R(x, y + h - 1, w, 1, INK); R(x, y, 1, h, INK); R(x + w - 1, y, 1, h, INK);
}
function badge(x: number, y: number, n: number, s: number): void {
  R(x, y, s, s, RED);
  T(x + s / 2, y + s / 2 - 6.5, String(n), 13, WHT, "c");
}
function masthead(): void {
  R(16, 6, 992, 2, INK); R(16, 10, 992, 1, RED);
  T(512, 18, "ONE DAY OF WORLD NEWS - ONE PICTURE", 12, GRY, "c", false, 2);
  T(512, 36, "THE WORLD IN ONE DAY", 34, INK, "c", true, 1);
  T(512, 76, "SUNDAY 29 NOVEMBER 2026 - 42 STORIES - 7 REGIONS - 14 FIELDS - 15 SCENES", 15, INK, "c", true, 1);
  R(16, 94, 992, 3, RED); R(16, 98, 992, 1, INK);
}
function timeline(): void {
  T(16, 104, "THE DAY IN UTC", 12, RED, "l", true);
  R(16, 120, 992, 1, INK);
  TL.forEach(([tm, lb], i) => {
    const cx = 170 + i * 105 + 52;
    disc(cx, 120, 3, RED);
    T(cx, 104, tm, 11, INK, "c", true);
    T(cx, 126, lb, 7.5, INK, "c");
  });
}
function bigPanel(x: number, y: number, w: number, h: number, s: Story): void {
  frame(x, y, w, h);
  badge(x + 8, y + 8, s[0], 22);
  T(x + 36, y + 11, s[1], 11, RED, "l", true);
  T(x + w - 10, y + 11, s[4] + " - " + s[5], 9.5, GRY, "r");
  R(x + w - 140, y + 36, 130, 116, [238, 232, 216]);
  s[6](x + w - 140, y + 36, 130, 116);
  const lines = wrap(s[2], w - 156, 18);
  lines.forEach((ln, i) => T(x + 10, y + 36 + i * 24, ln, 18, INK, "l", true));
  para(x + 10, y + 36 + lines.length * 24 + 5, s[3], w - 156, 10.5, INK, 15);
}
function smallPanel(x: number, y: number, w: number, h: number, s: Story): void {
  frame(x, y, w, h);
  badge(x + 6, y + 5, s[0], 18);
  T(x + 30, y + 6, s[2], 12, INK, "l", true);
  T(x + w - 58, y + 7, s[4] + " - " + s[5], 8, GRY, "r");
  s[6](x + w - 54, y + 2, 52, h - 4);
  para(x + 30, y + 21, s[3], w - 30 - 58, 9, INK, 12.5);
}
function midRow(y: number, h: number): void {
  frame(16, y, 280, h);
  T(24, y + 6, "THE DAY IN NUMBERS", 12, RED, "l", true);
  NUMBERS.forEach(([n, lb], i) => {
    const cx = 24 + (i % 2) * 140, cy = y + 21 + Math.floor(i / 2) * 26;
    T(cx, cy, n, 13, INK, "l", true);
    T(cx, cy + 16, lb, 7, GRY, "l");
  });
  frame(304, y, 396, h);
  T(312, y + 6, "WHERE IT HAPPENED", 12, RED, "l", true);
  drawMap(308, y + 24, 388, h - 28);
  drawPins(308, y + 24, 388, h - 28);
}
function dateCheck(y: number, h: number): void {
  frame(708, y, 300, h);
  T(716, y + 6, "DATE CHECK - LEFT OUT ON PURPOSE", 11, RED, "l", true);
  let yy = y + 24;
  for (const d of DC) {
    T(716, yy, "X", 8.5, RED, "l", true);
    yy = para(728, yy, d, 272, 8.5, INK, 11.5) + 2;
  }
}
function alsoList(y: number): void {
  T(16, y, "ALSO ON SUNDAY 29 NOVEMBER", 11, RED, "l", true);
  ALSO.forEach(([n, txt, src, conf], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const xx = 16 + col * 496, yy = y + 16 + row * 10.5;
    T(xx, yy, String(n), 8, RED, "l", true);
    T(xx + 20, yy, txt + " - " + src + " " + conf, 8, INK, "l");
  });
}
function footer(): void {
  R(16, 998, 992, 1, INK);
  T(512, 1004, "EVERY STORY HERE HAPPENED OR WAS FIRST REPORTED ON SUNDAY 29 NOVEMBER 2026.", 9, INK, "c", true);
  T(512, 1015, "SOURCES: REUTERS, AP, BBC, WSJ, AL JAZEERA, XINHUA, AFP, ISW, CNA, ADOBE. CLAIM = ONE SIDE'S ACCOUNT. ORIGINAL DRAWINGS.", 8.5, GRY, "c");
}
function main(): void {
  R(0, 0, W, H, PAPER);
  masthead();
  timeline();
  bigPanel(16, 136, 486, 160, BIG[0]);
  bigPanel(522, 136, 486, 160, BIG[1]);
  bigPanel(16, 304, 486, 160, BIG[2]);
  bigPanel(522, 304, 486, 160, BIG[3]);
  midRow(470, 124);
  dateCheck(470, 124);
  SMALL.forEach((s, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    smallPanel(16 + col * 506, 600 + row * 46, 486, 46, s);
  });
  alsoList(832);
  footer();
  writeOutput();
}
main();

