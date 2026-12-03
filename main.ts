// news-image-20261203 — "The World in One Day": a newspaper front page
// summing up Thursday 3 December 2026, drawn procedurally with the
// standard library only (no network, deterministic output).
//
// SOURCES (all stories first reported on 3 Dec 2026, verified by web
// search on 3 Dec 2026 ~00:35 UTC / 07:35 WIB):
//  - BBC / Reuters via news aggregators: Russian strikes kill 24 across
//    Ukraine, German embassy in Kyiv damaged; Kharkiv transport hub hit
//    in morning rush hour; 6 killed on rail systems and ports.
//  - NATO: Russia faltering on front lines, shifting war into cities.
//  - Witkoff & Kushner brief US Senate on Russia-Ukraine peace talks.
//  - Estonia closes Russia border indefinitely (sabotage/arson plots).
//  - EU forces board a Russian shadow-fleet vessel in the Gulf of Oman.
//  - UN investigation: grounds Israel may have committed war crimes in
//    Lebanon; Israeli extremists attack two West Bank churches.
//  - Boat capsizes off Mauritania: at least 50 migrants dead.
//  - Epstein files bill heads to Trump's desk after Senate passage;
//    Congress sends permitting reform to Trump's desk.
//  - Powerful storm threatens Southern California; floods, one feared dead.
//  - South Korea exports top $1 trillion for first time (chip surge);
//    November inflation eases to 7-month low, 2.7%.
//  - Chinese tech giants shift Nvidia spending to domestic suppliers;
//    Nvidia chief Huang faces Congress over spy affair / chip smuggling.
//  - Anthropic chief's call to slow AI cools the tech rally.
//  - Lok Sabha passes delimitation bills 363-166; AAP MLAs defect to BJP.
//  - World chess: Game 8 in Geneva on 3 Dec; Gukesh trails Sindarov 2.5-4.5.
//  - China tests a new space-based weapon, Pentagon says.
//  - NASA grows strawberries, cucumbers and melons in space-like chambers.
//  - Chinese cuisine gains UNESCO heritage status; Lithuania & Ukraine
//    Christmas Eve traditions added to UNESCO list.
//  - UN Secretary-General race stuck; Ecuador's Espinosa quits her bid.
//  - INTERPOL assembly in Hong Kong votes on fugitive tracking (Thu).
//  - Putin hosts Pakistan's PM in Moscow on closer cooperation.
//  - Trump declares Syria eligible for US military aid.
//  - NY prosecutors reject immunity claims of Venezuela's ex-president.
//  - Paraguay's ex-first lady charged with money laundering (Ueno bank).
//  - 41 elephants die in a Botswana reserve; water shortage suspected.
//  - Police probe 122 bodies in Western Cape funeral parlour case.
//  - UK Parliament bans smart glasses; Universal Credit back online
//    six days after a cyberattack.
//  - South Africa beat Bangladesh by 6 wickets in the 1st ODI.
//  - Kobe climb to the Asian Champions League summit.
//  - AI-made welfare chart sparks outrage on Australian social media.
//  - Vatican warns Christian presence in the Holy Land is in danger.
//  - Iran now targeting tugboats keeping the Strait of Hormuz open.
//  - Chinese man charged with murder after pushing a woman onto
//    Tokyo train tracks.

import { writeFileSync, mkdirSync } from "node:fs";
import { deflateSync } from "node:zlib";

const W = 1024;
const H = 1024;

// ---- palette ----
const PAPER = [247, 242, 231];
const INK = [17, 17, 17];
const RED = [178, 34, 34];
const DARKRED = [122, 20, 20];
const BLUE = [28, 68, 128];
const GREY = [90, 86, 76];
const LIGHT = [232, 226, 210];
const WHITE = [255, 255, 255];
const GOLD = [176, 141, 60];

// ---- pixel buffer ----
const px = new Uint8Array(W * H * 3);
function fill(c: number[]) {
  for (let i = 0; i < W * H; i++) {
    px[i * 3] = c[0]; px[i * 3 + 1] = c[1]; px[i * 3 + 2] = c[2];
  }
}
function rect(x: number, y: number, w: number, h: number, c: number[]) {
  x = Math.floor(x); y = Math.floor(y); w = Math.floor(w); h = Math.floor(h);
  const x0 = Math.max(0, x), y0 = Math.max(0, y);
  const x1 = Math.min(W, x + w), y1 = Math.min(H, y + h);
  for (let j = y0; j < y1; j++)
    for (let i = x0; i < x1; i++) {
      const o = (j * W + i) * 3;
      px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2];
    }
}
function dot(x: number, y: number, c: number[]) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const o = (y * W + x) * 3;
  px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2];
}
function circle(cx: number, cy: number, r: number, c: number[]) {
  cx = Math.floor(cx); cy = Math.floor(cy);
  for (let j = -r; j <= r; j++)
    for (let i = -r; i <= r; i++)
      if (i * i + j * j <= r * r) dot(cx + i, cy + j, c);
}
function hline(x: number, y: number, w: number, c: number[], t = 1) {
  rect(x, y, w, t, c);
}

// ---- 5x7 bitmap font: each glyph is 7 rows of 5 bits ----
type G = number[];
const F: Record<string, G> = {
  A: [0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  B: [0x1e, 0x11, 0x11, 0x1e, 0x11, 0x11, 0x1e],
  C: [0x0e, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0e],
  D: [0x1e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x1e],
  E: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x1f],
  F: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x10],
  G: [0x0e, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0f],
  H: [0x11, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  I: [0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  J: [0x07, 0x02, 0x02, 0x02, 0x02, 0x12, 0x0c],
  K: [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11],
  L: [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1f],
  M: [0x11, 0x1b, 0x15, 0x15, 0x11, 0x11, 0x11],
  N: [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
  O: [0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  P: [0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10],
  Q: [0x0e, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0d],
  R: [0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11],
  S: [0x0f, 0x10, 0x10, 0x0e, 0x01, 0x01, 0x1e],
  T: [0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  U: [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  V: [0x11, 0x11, 0x11, 0x11, 0x11, 0x0a, 0x04],
  W: [0x11, 0x11, 0x11, 0x15, 0x15, 0x1b, 0x11],
  X: [0x11, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x11],
  Y: [0x11, 0x11, 0x0a, 0x04, 0x04, 0x04, 0x04],
  Z: [0x1f, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1f],
  "0": [0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e],
  "1": [0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e],
  "2": [0x0e, 0x11, 0x01, 0x02, 0x04, 0x08, 0x1f],
  "3": [0x1f, 0x02, 0x04, 0x02, 0x01, 0x11, 0x0e],
  "4": [0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02],
  "5": [0x1f, 0x10, 0x1e, 0x01, 0x01, 0x11, 0x0e],
  "6": [0x06, 0x08, 0x10, 0x1e, 0x11, 0x11, 0x0e],
  "7": [0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
  "8": [0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e],
  "9": [0x0e, 0x11, 0x11, 0x0f, 0x01, 0x02, 0x0c],
  " ": [0, 0, 0, 0, 0, 0, 0],
  ".": [0, 0, 0, 0, 0, 0x0c, 0x0c],
  ",": [0, 0, 0, 0, 0x0c, 0x04, 0x08],
  ":": [0, 0x0c, 0x0c, 0, 0x0c, 0x0c, 0],
  ";": [0, 0x0c, 0x0c, 0, 0x0c, 0x04, 0x08],
  "!": [0x04, 0x04, 0x04, 0x04, 0x04, 0, 0x04],
  "?": [0x0e, 0x11, 0x01, 0x02, 0x04, 0, 0x04],
  "-": [0, 0, 0, 0x0e, 0, 0, 0],
  "'": [0x04, 0x04, 0x08, 0, 0, 0, 0],
  "(": [0x02, 0x04, 0x08, 0x08, 0x08, 0x04, 0x02],
  ")": [0x08, 0x04, 0x02, 0x02, 0x02, 0x04, 0x08],
  "/": [0x01, 0x02, 0x02, 0x04, 0x08, 0x08, 0x10],
  "&": [0x0c, 0x12, 0x14, 0x08, 0x15, 0x12, 0x0d],
  "%": [0x19, 0x1a, 0x02, 0x04, 0x08, 0x0b, 0x13],
  $: [0x04, 0x0f, 0x14, 0x0e, 0x05, 0x1e, 0x04],
  "+": [0, 0x04, 0x04, 0x0e, 0x04, 0x04, 0],
  "=": [0, 0, 0x1f, 0, 0x1f, 0, 0],
  "*": [0, 0x15, 0x0e, 0x1f, 0x0e, 0x15, 0],
  '"': [0x0a, 0x0a, 0, 0, 0, 0, 0],
  "[": [0x0e, 0x08, 0x08, 0x08, 0x08, 0x08, 0x0e],
  "]": [0x0e, 0x02, 0x02, 0x02, 0x02, 0x02, 0x0e],
  _: [0, 0, 0, 0, 0, 0, 0x1f],
  ">": [0x08, 0x04, 0x02, 0x01, 0x02, 0x04, 0x08],
  "<": [0x02, 0x04, 0x08, 0x10, 0x08, 0x04, 0x02],
};
const BLANK: G = [0, 0, 0, 0, 0, 0, 0];

function charW(s: number) { return 5 * s + s; } // glyph + 1 unit gap
// The font only carries capitals: normalise every string up front so no
// lowercase letter ever falls through to a blank glyph.
function norm(t: string) { return t.toUpperCase().replace(/[’‘]/g, "'"); }
function textW(t: string, s: number) {
  return [...norm(t)].reduce((a, _ch) => a + charW(s), 0) - s;
}
function drawChar(ch: string, x: number, y: number, s: number, c: number[]) {
  const g = F[ch] ?? BLANK;
  for (let r = 0; r < 7; r++)
    for (let col = 0; col < 5; col++)
      if (g[r] & (1 << (4 - col)))
        rect(x + col * s, y + r * s, s, s, c);
}
function drawText(t: string, x: number, y: number, s: number, c: number[]) {
  let cx = Math.floor(x);
  for (const ch of norm(t)) { drawChar(ch, cx, Math.floor(y), s, c); cx += charW(s); }
}
function drawCentered(t: string, cx: number, y: number, s: number, c: number[]) {
  drawText(t, cx - Math.floor(textW(t, s) / 2), y, s, c);
}
// Wrap text to lines of at most maxChars characters, breaking at spaces.
function wrap(t: string, maxChars: number): string[] {
  const words = t.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (cur === "") cur = w;
    else if (cur.length + 1 + w.length <= maxChars) cur += " " + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur !== "") lines.push(cur);
  return lines;
}
function drawPara(t: string, x: number, y: number, s: number, c: number[], maxChars: number, lh: number, maxLines = 99) {
  const lines = wrap(t, maxChars).slice(0, maxLines);
  lines.forEach((ln, i) => drawText(ln, x, y + i * lh, s, c));
  return y + lines.length * lh;
}

// ---- PNG encoder (zlib deflate, filter 0) ----
const CRC_T = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_T[n] = c;
}
function crc32(b: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC_T[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
function toPNG(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ================= layout =================
fill(PAPER);
// frame
rect(0, 0, W, 6, INK); rect(0, H - 6, W, 6, INK);
rect(0, 0, 6, H, INK); rect(W - 6, 0, 6, H, INK);

// masthead
drawCentered("THE WORLD IN ONE DAY", W / 2, 20, 5, INK);
hline(24, 78, W - 48, INK, 2);
drawCentered("THURSDAY 3 DECEMBER 2026", W / 2, 88, 3, RED);
drawCentered("ONE DAY. EVERY REGION. THE NEWS THAT MATTERED.", W / 2, 116, 1, GREY);
hline(24, 136, W - 48, INK, 2);

// ---- lead banner: Kyiv ----
rect(24, 148, W - 48, 96, DARKRED);
drawCentered("KYIV UNDER FIRE", W / 2, 158, 4, WHITE);
drawCentered("RUSSIAN STRIKES KILL 24 ACROSS UKRAINE", W / 2, 196, 2, WHITE);
drawCentered("GERMAN EMBASSY IN KYIV DAMAGED - KHARKIV HUB HIT AT RUSH HOUR", W / 2, 220, 1, [255, 214, 200]);

// ---- stats strip ----
const stats: [string, string][] = [
  ["24", "KILLED IN UKRAINE"],
  ["50+", "MIGRANTS DEAD OFF MAURITANIA"],
  ["$1 TRILLION", "S KOREA EXPORTS, A FIRST"],
  ["363-166", "DELIMITATION VOTE, INDIA"],
  ["2.5-4.5", "GUKESH TRAILS SINDAROV"],
];
{
  const bw = (W - 48 - 4 * 8) / 5;
  stats.forEach(([big, small], i) => {
    const x = 24 + i * (bw + 8);
    rect(x, 256, bw, 52, LIGHT);
    hline(x, 256, bw, RED, 3);
    drawCentered(big, x + bw / 2, 266, 2, DARKRED);
    const sw = textW(small, 1);
    if (sw <= bw - 8) drawCentered(small, x + bw / 2, 292, 1, INK);
    else {
      const mid = small.lastIndexOf(" ", Math.floor(small.length / 2));
      drawCentered(small.slice(0, mid), x + bw / 2, 288, 1, INK);
      drawCentered(small.slice(mid + 1), x + bw / 2, 298, 1, INK);
    }
  });
}

// ---- featured stories: 2 rows x 3 cols ----
type Story = { k: string; h: string; d: string };
const featured: Story[] = [
  { k: "USA - CONGRESS", h: "EPSTEIN FILES BILL HEADS TO TRUMP'S DESK", d: "Senate passage sends the disclosure bill to the president; Congress also sends landmark permitting reform." },
  { k: "EUROPE - BORDERS", h: "ESTONIA SHUTS RUSSIA BORDER FOR GOOD", d: "Tallinn closes the frontier indefinitely, citing sabotage and arson plots blamed on Moscow." },
  { k: "LEBANON - UN", h: "UN: ISRAEL MAY HAVE COMMITTED WAR CRIMES", d: "Investigators find reasonable grounds over the Lebanon conflict; two West Bank churches attacked." },
  { k: "AFRICA - MIGRATION", h: "50 MIGRANTS DEAD AS BOAT CAPSIZES", d: "The vessel went down off Mauritania; dozens more are missing in one of the year's worst crossings." },
  { k: "ASIA - TRADE", h: "S KOREA EXPORTS TOP $1 TRILLION", d: "A first for Asia's fourth-largest economy, powered by surging chip shipments for AI." },
  { k: "TECH - CHIPS", h: "NVIDIA CHIEF FACES CONGRESS", d: "Jensen Huang questioned over an alleged spy affair and chip smuggling as China shifts spending home." },
];
{
  const cw = (W - 48 - 2 * 12) / 3, ch = 96;
  featured.forEach((s, i) => {
    const x = 24 + (i % 3) * (cw + 12);
    const y = 322 + Math.floor(i / 3) * (ch + 10);
    rect(x, y, cw, ch, WHITE);
    rect(x, y, 4, ch, RED);
    drawText(s.k, x + 12, y + 8, 1, RED);
    drawPara(s.h, x + 12, y + 22, 2, INK, 26, 18, 2);
    drawPara(s.d, x + 12, y + 60, 1, GREY, 52, 10, 3);
  });
}
hline(24, 534, W - 48, INK, 2);

// ---- world map strip (schematic) ----
drawText("THE DAY ON THE MAP", 24, 546, 2, INK);
drawText("7 REGIONS - 34 STORIES", W - 24 - textW("7 REGIONS - 34 STORIES", 1), 550, 1, GREY);
{
  const mx = 24, my = 570, mw = 640, mh = 96;
  rect(mx, my, mw, mh, [214, 228, 240]);
  // schematic continents (rough blocks)
  rect(mx + 30, my + 14, 110, 34, [120, 150, 110]);   // N America
  rect(mx + 62, my + 52, 62, 34, [120, 150, 110]);    // S America
  rect(mx + 285, my + 16, 52, 26, [120, 150, 110]);   // Europe
  rect(mx + 290, my + 46, 58, 40, [120, 150, 110]);   // Africa
  rect(mx + 360, my + 10, 170, 52, [120, 150, 110]);  // Asia
  rect(mx + 548, my + 62, 52, 20, [120, 150, 110]);   // Oceania
  const pins: [number, number, string][] = [
    [mx + 80, my + 26, "1"], [mx + 310, my + 28, "2"], [mx + 318, my + 62, "3"],
    [mx + 420, my + 34, "4"], [mx + 92, my + 66, "5"], [mx + 574, my + 72, "6"],
    [mx + 368, my + 30, "7"], // Middle East, west edge of the Asia block
  ];
  for (const [pxx, pyy, n] of pins) {
    circle(pxx, pyy, 9, RED);
    drawText(n, pxx - 3, pyy - 3, 1, WHITE);
  }
  // legend on the right of the map
  const leg = [
    "1 N AMERICA - EPSTEIN BILL, STORM",
    "2 EUROPE - KYIV, ESTONIA, CHESS",
    "3 AFRICA - MAURITANIA, BOTSWANA",
    "4 ASIA - KOREA, CHINA, INDIA",
    "5 S AMERICA - VENEZUELA, PARAGUAY",
    "6 OCEANIA - AUSTRALIA OUTRAGE",
    "7 MIDDLE EAST - LEBANON, HORMUZ",
  ];
  leg.forEach((t, i) => drawText(t, 692, 572 + i * 13, 1, INK));
}

// ---- the day in brief ----
hline(24, 682, W - 48, INK, 2);
drawText("THE DAY IN BRIEF", 24, 694, 2, INK);
const brief: [string, string][] = [
  ["DIPLOMACY", "Witkoff and Kushner brief the US Senate on Russia-Ukraine peace talks"],
  ["WAR", "NATO: Russia faltering at the front, pushing the war into Ukrainian cities"],
  ["SEAS", "EU forces board a Russian shadow-fleet ship in the Gulf of Oman, a first"],
  ["SYRIA", "Trump declares Syria eligible for US military aid in a policy shift"],
  ["HORMUZ", "Iran now targets the tugboats keeping the Strait of Hormuz open"],
  ["HOLY LAND", "Vatican warns the Christian presence in the Holy Land is in danger"],
  ["BOTSWANA", "41 elephants die in a reserve; a water shortage is suspected"],
  ["S AFRICA", "Police probe 122 bodies found in a Western Cape funeral parlour case"],
  ["USA", "US air chief: the air traffic system 'is failing', senators told"],
  ["USA", "Powerful storm threatens Southern California with floods; one feared dead"],
  ["VENEZUELA", "NY prosecutors reject immunity claims of Venezuela's ex-president"],
  ["PARAGUAY", "Ex-first lady charged with money laundering after the Ueno bank collapse"],
  ["CHINA", "Pentagon: China tested a new space-based weapon"],
  ["CHINA", "Chinese tech giants shift Nvidia spending to domestic suppliers"],
  ["AI", "Anthropic chief's call to slow AI cools the tech rally; Asian stocks mixed"],
  ["KOREA", "S Korea inflation eases to a 7-month low of 2.7% in November"],
  ["INDIA", "Two more AAP MLAs quit and join the BJP ahead of Punjab polls"],
  ["CHESS", "World title Game 8 today in Geneva; Gukesh trails Sindarov 2.5-4.5"],
  ["JAPAN", "Chinese man charged with murder after pushing a woman onto Tokyo tracks"],
  ["UK", "Parliament bans smart glasses; Universal Credit back after cyberattack"],
  ["SPORT", "South Africa beat Bangladesh by 6 wickets in the first ODI"],
  ["SPORT", "Kobe climb to the summit of the Asian Champions League"],
  ["SCIENCE", "NASA grows strawberries, cucumbers and melons in space-like chambers"],
  ["CULTURE", "Chinese cuisine gains UNESCO heritage status; Lithuania and Ukraine too"],
  ["UN", "UN chief race stuck as Ecuador's Espinosa quits her bid"],
  ["POLICE", "INTERPOL assembly in Hong Kong votes on fugitive tracking today"],
  ["RUSSIA", "Putin hosts Pakistan's PM in Moscow on closer cooperation"],
];
{
  let y = 722;
  for (const [tag, line] of brief) {
    drawText(tag, 24, y, 1, RED);
    const tx = 24 + 9 * 6 + 10; // tag column width
    drawText(line, tx, y, 1, INK);
    y += 10;
  }
}

// footer
hline(24, 996, W - 48, INK, 1);
drawCentered("SOURCES: BBC - REUTERS - AP - AFP - THE HINDU - MORNINGSTAR - ALL STORIES FIRST REPORTED 3 DECEMBER 2026", W / 2, 1004, 1, GREY);

const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/entry.png`, toPNG());
