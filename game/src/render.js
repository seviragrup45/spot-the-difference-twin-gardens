// Twin Gardens rendering: both garden panels are painted from the same
// level data (see levels.js); the right panel applies the declared
// differences. Everything is canvas geometry — no images, no faces, no text
// baked into the scene itself. HUD, markers and overlays are drawn here too.

import { COLORS, FONT, PANELS, RULES, VIEW, formatTime, seededRandom } from './config.js';
import { LEVELS, TOTAL_DIFFS } from './levels.js';
import { SCREEN } from './world.js';

// ---------------------------------------------------------------- helpers
function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function rect(ctx, x, y, w, h, fill) {
  if (fill) ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}
function rrect(ctx, x, y, w, h, r, fill, stroke, lineWidth = 2) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}
function line(ctx, x1, y1, x2, y2, stroke, width = 3) {
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}
function text(ctx, str, x, y, font, fill, align = 'center') {
  ctx.font = font; ctx.fillStyle = fill; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// ---------------------------------------------------------------- objects
// Each painter takes (ctx, obj, t). obj.y is the baseline for standing
// objects and the centre for sky objects; obj.s scales the whole thing.
const PAINTERS = {
  sun(ctx, o) {
    const r = 34 * o.s;
    ctx.save(); ctx.translate(o.x, o.y);
    ctx.strokeStyle = o.c; ctx.lineWidth = 6 * o.s; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25);
      ctx.lineTo(Math.cos(a) * r * 1.62, Math.sin(a) * r * 1.62);
      ctx.stroke();
    }
    circle(ctx, 0, 0, r, o.c);
    circle(ctx, 0, 0, r * 0.72, 'rgba(255,255,255,0.35)');
    ctx.restore();
  },
  moon(ctx, o) {
    const r = 36 * o.s;
    circle(ctx, o.x, o.y, r, o.c);
    circle(ctx, o.x + r * 0.45, o.y - r * 0.25, r * 0.82, '#1c2a4d');
    circle(ctx, o.x - r * 0.35, o.y + r * 0.3, r * 0.13, 'rgba(20,33,61,0.25)');
    circle(ctx, o.x - r * 0.1, o.y - r * 0.45, r * 0.09, 'rgba(20,33,61,0.25)');
  },
  cloud(ctx, o) {
    const s = o.s;
    ellipse(ctx, o.x, o.y, 52 * s, 24 * s, o.c);
    circle(ctx, o.x - 30 * s, o.y + 4 * s, 24 * s, o.c);
    circle(ctx, o.x + 4 * s, o.y - 14 * s, 30 * s, o.c);
    circle(ctx, o.x + 34 * s, o.y + 5 * s, 22 * s, o.c);
    ellipse(ctx, o.x, o.y + 12 * s, 48 * s, 14 * s, o.c);
  },
  tree(ctx, o) {
    const s = o.s;
    rect(ctx, o.x - 8 * s, o.y - 78 * s, 16 * s, 78 * s, '#7a4a21');
    line(ctx, o.x, o.y - 60 * s, o.x - 34 * s, o.y - 96 * s, '#7a4a21', 9 * s);
    line(ctx, o.x, o.y - 66 * s, o.x + 36 * s, o.y - 100 * s, '#7a4a21', 9 * s);
    circle(ctx, o.x, o.y - 128 * s, 54 * s, o.c);
    circle(ctx, o.x - 42 * s, o.y - 98 * s, 38 * s, o.c);
    circle(ctx, o.x + 42 * s, o.y - 98 * s, 38 * s, o.c);
    circle(ctx, o.x - 18 * s, o.y - 142 * s, 34 * s, 'rgba(255,255,255,0.14)');
    const fruit = [[-34, -116], [6, -152], [38, -108], [-8, -96], [24, -134], [-46, -88]];
    for (const [fx, fy] of fruit) circle(ctx, o.x + fx * s, o.y + fy * s, 8 * s, o.c2 || '#e4572e');
  },
  pine(ctx, o) {
    const s = o.s;
    rect(ctx, o.x - 7 * s, o.y - 34 * s, 14 * s, 34 * s, '#6b4423');
    tri(ctx, o.x - 52 * s, o.y - 26 * s, o.x + 52 * s, o.y - 26 * s, o.x, o.y - 108 * s, o.c);
    tri(ctx, o.x - 42 * s, o.y - 82 * s, o.x + 42 * s, o.y - 82 * s, o.x, o.y - 156 * s, o.c);
    tri(ctx, o.x - 30 * s, o.y - 132 * s, o.x + 30 * s, o.y - 132 * s, o.x, o.y - 196 * s, o.c);
    circle(ctx, o.x, o.y - 198 * s, 6 * s, '#ffd93b');
  },
  house(ctx, o) {
    const s = o.s;
    rect(ctx, o.x - 62 * s, o.y - 92 * s, 124 * s, 92 * s, o.c);
    rect(ctx, o.x + 34 * s, o.y - 138 * s, 20 * s, 42 * s, '#b08968');
    tri(ctx, o.x - 76 * s, o.y - 88 * s, o.x + 76 * s, o.y - 88 * s, o.x, o.y - 158 * s, o.c2);
    rect(ctx, o.x - 16 * s, o.y - 58 * s, 32 * s, 58 * s, '#7a4a21');
    circle(ctx, o.x + 9 * s, o.y - 30 * s, 3.5 * s, '#ffd93b');
    for (const wx of [-44, 30]) {
      rect(ctx, o.x + wx * s, o.y - 74 * s, 26 * s, 26 * s, '#bfe9ff');
      line(ctx, o.x + (wx + 13) * s, o.y - 74 * s, o.x + (wx + 13) * s, o.y - 48 * s, '#7a4a21', 3 * s);
      line(ctx, o.x + wx * s, o.y - 61 * s, o.x + (wx + 26) * s, o.y - 61 * s, '#7a4a21', 3 * s);
      rect(ctx, o.x + wx * s - 2 * s, o.y - 46 * s, 30 * s, 7 * s, '#e63946');
    }
  },
  windmill(ctx, o, t) {
    const s = o.s;
    tri(ctx, o.x - 40 * s, o.y, o.x + 40 * s, o.y, o.x + 16 * s, o.y - 150 * s, o.c);
    tri(ctx, o.x - 40 * s, o.y, o.x - 16 * s, o.y - 150 * s, o.x + 16 * s, o.y - 150 * s, 'rgba(0,0,0,0.08)');
    tri(ctx, o.x - 24 * s, o.y - 148 * s, o.x + 24 * s, o.y - 148 * s, o.x, o.y - 184 * s, '#7a3b12');
    rect(ctx, o.x - 13 * s, o.y - 52 * s, 26 * s, 52 * s, '#7a4a21');
    rect(ctx, o.x - 11 * s, o.y - 118 * s, 22 * s, 22 * s, '#bfe9ff');
    const hubX = o.x; const hubY = o.y - 158 * s;
    ctx.save(); ctx.translate(hubX, hubY); ctx.rotate(t * 0.35);
    for (let i = 0; i < 4; i += 1) {
      ctx.save(); ctx.rotate((i / 4) * Math.PI * 2);
      rect(ctx, -5 * s, -86 * s, 26 * s, 78 * s, o.c2);
      rect(ctx, -5 * s, -86 * s, 26 * s, 12 * s, 'rgba(255,255,255,0.45)');
      ctx.restore();
    }
    ctx.restore();
    circle(ctx, hubX, hubY, 9 * s, '#7a3b12');
  },
  fence(ctx, o) {
    const s = o.s;
    rect(ctx, o.x - 96 * s, o.y - 34 * s, 192 * s, 8 * s, o.c);
    rect(ctx, o.x - 96 * s, o.y - 16 * s, 192 * s, 8 * s, o.c);
    for (let i = 0; i < 7; i += 1) {
      const px = o.x - 90 * s + i * 30 * s;
      rect(ctx, px - 6 * s, o.y - 48 * s, 12 * s, 48 * s, o.c);
      tri(ctx, px - 7 * s, o.y - 48 * s, px + 7 * s, o.y - 48 * s, px, o.y - 60 * s, o.c);
    }
  },
  flowers(ctx, o) {
    const s = o.s;
    ellipse(ctx, o.x, o.y - 4 * s, 56 * s, 16 * s, 'rgba(0,0,0,0.12)');
    const spots = [[-42, -16], [-22, -30], [0, -20], [22, -32], [42, -16], [-12, -8], [14, -10]];
    for (const [fx, fy] of spots) {
      line(ctx, o.x + fx * s, o.y, o.x + fx * s, o.y + fy * s, '#2f7a3d', 3.5 * s);
      for (let p = 0; p < 5; p += 1) {
        const a = (p / 5) * Math.PI * 2;
        circle(ctx, o.x + fx * s + Math.cos(a) * 8 * s, o.y + fy * s + Math.sin(a) * 8 * s, 7 * s, o.c);
      }
      circle(ctx, o.x + fx * s, o.y + fy * s, 5.5 * s, '#fff3b0');
    }
  },
  mushroom(ctx, o) {
    const s = o.s;
    rect(ctx, o.x - 9 * s, o.y - 26 * s, 18 * s, 26 * s, '#fff3d6');
    ctx.beginPath(); ctx.arc(o.x, o.y - 24 * s, 30 * s, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = o.c; ctx.fill();
    circle(ctx, o.x - 14 * s, o.y - 38 * s, 6 * s, '#ffffff');
    circle(ctx, o.x + 10 * s, o.y - 46 * s, 5 * s, '#ffffff');
    circle(ctx, o.x + 20 * s, o.y - 32 * s, 4 * s, '#ffffff');
    rect(ctx, o.x + 20 * s, o.y - 14 * s, 10 * s, 14 * s, '#fff3d6');
    ctx.beginPath(); ctx.arc(o.x + 25 * s, o.y - 13 * s, 15 * s, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = o.c; ctx.fill();
  },
  lantern(ctx, o) {
    const s = o.s;
    rect(ctx, o.x - 4 * s, o.y - 74 * s, 8 * s, 74 * s, '#3d2b1f');
    tri(ctx, o.x - 22 * s, o.y - 86 * s, o.x + 22 * s, o.y - 86 * s, o.x, o.y - 108 * s, '#3d2b1f');
    circle(ctx, o.x, o.y - 66 * s, 30 * s, 'rgba(255,183,3,0.22)');
    rrect(ctx, o.x - 15 * s, o.y - 86 * s, 30 * s, 38 * s, 6 * s, o.c, '#3d2b1f', 3 * s);
    circle(ctx, o.x, o.y - 67 * s, 8 * s, '#fff8e7');
  },
  rock(ctx, o) {
    const s = o.s;
    ctx.beginPath();
    ctx.moveTo(o.x - 38 * s, o.y);
    ctx.lineTo(o.x - 26 * s, o.y - 30 * s);
    ctx.lineTo(o.x + 2 * s, o.y - 42 * s);
    ctx.lineTo(o.x + 32 * s, o.y - 24 * s);
    ctx.lineTo(o.x + 40 * s, o.y);
    ctx.closePath(); ctx.fillStyle = o.c; ctx.fill();
    tri(ctx, o.x - 26 * s, o.y - 30 * s, o.x + 2 * s, o.y - 42 * s, o.x - 2 * s, o.y - 8 * s, 'rgba(255,255,255,0.25)');
  },
  butterfly(ctx, o, t) {
    const s = o.s;
    const flap = 0.72 + Math.abs(Math.sin(t * 5 + o.x)) * 0.28;
    ctx.save(); ctx.translate(o.x, o.y + Math.sin(t * 2 + o.x) * 4);
    for (const side of [-1, 1]) {
      ellipse(ctx, side * 20 * s * flap, -12 * s, 20 * s * flap, 14 * s, o.c, side * -0.5);
      ellipse(ctx, side * 16 * s * flap, 12 * s, 16 * s * flap, 11 * s, o.c2 || o.c, side * 0.5);
      circle(ctx, side * 22 * s * flap, -14 * s, 4.5 * s, '#ffffff');
    }
    ellipse(ctx, 0, 0, 5 * s, 20 * s, '#17301f');
    line(ctx, 0, -18 * s, -12 * s, -32 * s, '#17301f', 2.5 * s);
    line(ctx, 0, -18 * s, 12 * s, -32 * s, '#17301f', 2.5 * s);
    circle(ctx, -13 * s, -33 * s, 3.5 * s, o.c);
    circle(ctx, 13 * s, -33 * s, 3.5 * s, o.c);
    ctx.restore();
  },
  bush(ctx, o) {
    const s = o.s;
    circle(ctx, o.x, o.y - 26 * s, 34 * s, o.c);
    circle(ctx, o.x - 32 * s, o.y - 16 * s, 24 * s, o.c);
    circle(ctx, o.x + 32 * s, o.y - 16 * s, 24 * s, o.c);
    circle(ctx, o.x - 12 * s, o.y - 40 * s, 18 * s, 'rgba(255,255,255,0.16)');
    for (const [fx, fy] of [[-26, -30], [4, -44], [28, -24], [-4, -18]]) {
      circle(ctx, o.x + fx * s, o.y + fy * s, 5 * s, '#ff7bac');
    }
  },
  bench(ctx, o) {
    const s = o.s;
    rect(ctx, o.x - 52 * s, o.y - 52 * s, 104 * s, 10 * s, o.c);
    rect(ctx, o.x - 52 * s, o.y - 36 * s, 104 * s, 10 * s, o.c);
    rect(ctx, o.x - 56 * s, o.y - 22 * s, 112 * s, 11 * s, o.c);
    rect(ctx, o.x - 48 * s, o.y - 54 * s, 8 * s, 54 * s, '#5b3a1e');
    rect(ctx, o.x + 40 * s, o.y - 54 * s, 8 * s, 54 * s, '#5b3a1e');
  },
  sign(ctx, o) {
    const s = o.s;
    rect(ctx, o.x - 5 * s, o.y - 66 * s, 10 * s, 66 * s, '#7a4a21');
    rrect(ctx, o.x - 46 * s, o.y - 104 * s, 92 * s, 44 * s, 8 * s, o.c2, o.c, 5 * s);
    tri(ctx, o.x + 46 * s, o.y - 104 * s, o.x + 46 * s, o.y - 60 * s, o.x + 66 * s, o.y - 82 * s, o.c2);
    circle(ctx, o.x - 24 * s, o.y - 82 * s, 9 * s, '#e4572e');
    rect(ctx, o.x - 6 * s, o.y - 88 * s, 34 * s, 6 * s, '#7a4a21');
    rect(ctx, o.x - 6 * s, o.y - 76 * s, 24 * s, 6 * s, '#7a4a21');
  },
  birdhouse(ctx, o) {
    const s = o.s;
    rect(ctx, o.x - 4 * s, o.y, 8 * s, 96 * s, '#7a4a21');
    rect(ctx, o.x - 26 * s, o.y - 52 * s, 52 * s, 54 * s, o.c);
    tri(ctx, o.x - 34 * s, o.y - 50 * s, o.x + 34 * s, o.y - 50 * s, o.x, o.y - 86 * s, o.c2);
    circle(ctx, o.x, o.y - 30 * s, 11 * s, '#2b2118');
    rect(ctx, o.x - 12 * s, o.y - 14 * s, 24 * s, 5 * s, '#7a4a21');
  },
  kite(ctx, o, t) {
    const s = o.s;
    const bob = Math.sin(t * 1.6 + o.x) * 5;
    ctx.save(); ctx.translate(o.x, o.y + bob); ctx.rotate(Math.sin(t + o.x) * 0.08);
    tri(ctx, 0, -44 * s, 34 * s, 0, 0, 52 * s, o.c);
    tri(ctx, 0, -44 * s, -34 * s, 0, 0, 52 * s, o.c2);
    line(ctx, 0, -44 * s, 0, 52 * s, 'rgba(0,0,0,0.25)', 2.5 * s);
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(o.x, o.y + 52 * s + bob);
    ctx.quadraticCurveTo(o.x - 26 * s, o.y + 96 * s, o.x - 6 * s, o.y + 138 * s);
    ctx.strokeStyle = 'rgba(23,48,31,0.55)'; ctx.lineWidth = 2.5; ctx.stroke();
    for (let i = 0; i < 3; i += 1) {
      const bx = o.x - (14 - i * 5) * s; const by = o.y + (76 + i * 26) * s;
      tri(ctx, bx, by, bx - 14 * s, by - 7 * s, bx - 14 * s, by + 7 * s, o.c2);
      tri(ctx, bx, by, bx + 14 * s, by - 7 * s, bx + 14 * s, by + 7 * s, o.c);
    }
  },
  balloon(ctx, o, t) {
    const s = o.s;
    const bob = Math.sin(t * 1.3 + o.x) * 6;
    ellipse(ctx, o.x, o.y + bob, 34 * s, 42 * s, o.c);
    ellipse(ctx, o.x - 12 * s, o.y - 14 * s + bob, 11 * s, 18 * s, 'rgba(255,255,255,0.4)');
    tri(ctx, o.x - 7 * s, o.y + 44 * s + bob, o.x + 7 * s, o.y + 44 * s + bob, o.x, o.y + 56 * s + bob, o.c);
    ctx.beginPath();
    ctx.moveTo(o.x, o.y + 56 * s + bob);
    ctx.quadraticCurveTo(o.x + 18 * s, o.y + 92 * s, o.x + 2 * s, o.y + 128 * s);
    ctx.strokeStyle = 'rgba(23,48,31,0.55)'; ctx.lineWidth = 2.5; ctx.stroke();
  },
  umbrella(ctx, o) {
    const s = o.s;
    line(ctx, o.x, o.y, o.x + 6 * s, o.y - 96 * s, '#7a4a21', 6 * s);
    for (let i = 0; i < 6; i += 1) {
      const a1 = Math.PI + (i / 6) * Math.PI;
      const a2 = Math.PI + ((i + 1) / 6) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(o.x + 6 * s, o.y - 96 * s);
      ctx.arc(o.x + 6 * s, o.y - 96 * s, 78 * s, a1, a2);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? o.c : (o.c2 || '#ffffff');
      ctx.fill();
    }
    circle(ctx, o.x + 6 * s, o.y - 178 * s, 6 * s, '#e4572e');
    ellipse(ctx, o.x - 30 * s, o.y - 2 * s, 52 * s, 10 * s, '#ff8fab');
    ellipse(ctx, o.x - 30 * s, o.y - 4 * s, 52 * s, 8 * s, '#ffffff');
  },
  boat(ctx, o, t) {
    const s = o.s;
    const bob = Math.sin(t * 1.8 + o.x) * 3;
    ctx.save(); ctx.translate(o.x, o.y + bob);
    ctx.beginPath();
    ctx.moveTo(-78 * s, -18 * s); ctx.lineTo(78 * s, -18 * s);
    ctx.lineTo(52 * s, 22 * s); ctx.lineTo(-52 * s, 22 * s);
    ctx.closePath(); ctx.fillStyle = o.c; ctx.fill();
    rect(ctx, -78 * s, -26 * s, 156 * s, 10 * s, o.c2);
    rect(ctx, -4 * s, -96 * s, 8 * s, 72 * s, '#7a4a21');
    tri(ctx, 6 * s, -94 * s, 6 * s, -30 * s, 56 * s, -30 * s, '#ffffff');
    tri(ctx, -6 * s, -88 * s, -6 * s, -30 * s, -44 * s, -30 * s, '#ffe8ec');
    tri(ctx, 4 * s, -96 * s, 4 * s, -78 * s, 30 * s, -87 * s, '#e63946');
    ctx.restore();
  },
  lily(ctx, o) {
    const s = o.s;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y);
    ctx.arc(o.x, o.y, 40 * s, 0.35, Math.PI * 2 - 0.35);
    ctx.closePath(); ctx.fillStyle = o.c; ctx.fill();
    ellipse(ctx, o.x + 34 * s, o.y + 14 * s, 22 * s, 12 * s, o.c);
    for (let p = 0; p < 6; p += 1) {
      const a = (p / 6) * Math.PI * 2;
      ellipse(ctx, o.x - 8 * s + Math.cos(a) * 11 * s, o.y - 8 * s + Math.sin(a) * 8 * s, 10 * s, 6 * s, o.c2, a);
    }
    circle(ctx, o.x - 8 * s, o.y - 8 * s, 6 * s, '#ffd93b');
  },
  reeds(ctx, o) {
    const s = o.s;
    for (let i = -2; i <= 2; i += 1) {
      const bx = o.x + i * 13 * s;
      const lean = i * 7 * s;
      line(ctx, bx, o.y, bx + lean, o.y - (74 + (2 - Math.abs(i)) * 14) * s, o.c, 5 * s);
      ellipse(ctx, bx + lean, o.y - (80 + (2 - Math.abs(i)) * 14) * s, 6 * s, 15 * s, '#8b5e34');
    }
    ellipse(ctx, o.x, o.y + 2 * s, 42 * s, 8 * s, 'rgba(42,111,151,0.35)');
  },
  tent(ctx, o) {
    const s = o.s;
    tri(ctx, o.x - 88 * s, o.y, o.x + 88 * s, o.y, o.x, o.y - 118 * s, o.c);
    tri(ctx, o.x, o.y - 118 * s, o.x + 88 * s, o.y, o.x + 30 * s, o.y, 'rgba(0,0,0,0.14)');
    tri(ctx, o.x - 30 * s, o.y, o.x + 30 * s, o.y, o.x, o.y - 74 * s, o.c2);
    tri(ctx, o.x, o.y - 74 * s, o.x + 30 * s, o.y, o.x, o.y, 'rgba(0,0,0,0.18)');
    line(ctx, o.x, o.y - 118 * s, o.x, o.y - 142 * s, '#7a4a21', 4 * s);
    tri(ctx, o.x, o.y - 142 * s, o.x, o.y - 124 * s, o.x + 30 * s, o.y - 133 * s, '#ffd93b');
    line(ctx, o.x - 88 * s, o.y, o.x - 112 * s, o.y + 6 * s, '#7a4a21', 3 * s);
    line(ctx, o.x + 88 * s, o.y, o.x + 112 * s, o.y + 6 * s, '#7a4a21', 3 * s);
  },
  hive(ctx, o) {
    const s = o.s;
    rect(ctx, o.x - 26 * s, o.y - 8 * s, 52 * s, 8 * s, '#7a4a21');
    rect(ctx, o.x - 4 * s, o.y - 96 * s, 8 * s, 30 * s, '#7a4a21');
    for (let i = 0; i < 4; i += 1) {
      const w = (56 - i * 7) * s;
      rrect(ctx, o.x - w / 2, o.y - 22 * s - i * 17 * s, w, 17 * s, 8 * s, i % 2 ? '#f4a261' : o.c, o.c2, 2.5 * s);
    }
    ellipse(ctx, o.x, o.y - 34 * s, 11 * s, 8 * s, '#5b3a1e');
    circle(ctx, o.x + 38 * s, o.y - 62 * s, 6 * s, '#ffd93b');
    ellipse(ctx, o.x + 38 * s, o.y - 70 * s, 8 * s, 5 * s, 'rgba(255,255,255,0.8)');
    circle(ctx, o.x - 42 * s, o.y - 84 * s, 6 * s, '#ffd93b');
    ellipse(ctx, o.x - 42 * s, o.y - 92 * s, 8 * s, 5 * s, 'rgba(255,255,255,0.8)');
  },
  well(ctx, o) {
    const s = o.s;
    rect(ctx, o.x - 42 * s, o.y - 44 * s, 84 * s, 44 * s, o.c);
    ellipse(ctx, o.x, o.y - 44 * s, 42 * s, 12 * s, '#5d6d7e');
    ellipse(ctx, o.x, o.y - 44 * s, 32 * s, 8 * s, '#2a6f97');
    rect(ctx, o.x - 48 * s, o.y - 104 * s, 9 * s, 66 * s, '#7a4a21');
    rect(ctx, o.x + 39 * s, o.y - 104 * s, 9 * s, 66 * s, '#7a4a21');
    tri(ctx, o.x - 60 * s, o.y - 100 * s, o.x + 60 * s, o.y - 100 * s, o.x, o.y - 140 * s, o.c2);
    line(ctx, o.x, o.y - 100 * s, o.x, o.y - 62 * s, '#3d2b1f', 3 * s);
    rect(ctx, o.x - 12 * s, o.y - 62 * s, 24 * s, 18 * s, '#b5651d');
  },
  pumpkin(ctx, o) {
    const s = o.s;
    ellipse(ctx, o.x, o.y - 22 * s, 36 * s, 27 * s, o.c);
    ellipse(ctx, o.x, o.y - 22 * s, 20 * s, 27 * s, 'rgba(0,0,0,0.10)');
    ellipse(ctx, o.x, o.y - 22 * s, 9 * s, 26 * s, 'rgba(255,255,255,0.16)');
    rect(ctx, o.x - 5 * s, o.y - 58 * s, 10 * s, 14 * s, '#2f7a3d');
    ellipse(ctx, o.x + 20 * s, o.y - 48 * s, 16 * s, 8 * s, '#2f9e44', -0.5);
  },
};

// ---------------------------------------------------------------- scene
function drawBackground(ctx, level, t) {
  const w = PANELS[0].width;
  const h = PANELS[0].height;
  const grad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  grad.addColorStop(0, level.sky[0]);
  grad.addColorStop(1, level.sky[1]);
  rect(ctx, 0, 0, w, h, grad);

  const rand = seededRandom(level.seed);
  if (level.night) {
    for (let i = 0; i < 90; i += 1) {
      const sx = rand() * w; const sy = rand() * h * 0.55;
      const tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
      circle(ctx, sx, sy, 1.4 + rand() * 1.8, `rgba(255,248,220,${0.35 + tw * 0.6})`);
    }
  } else {
    for (let i = 0; i < 14; i += 1) {
      const bx = rand() * w; const by = 40 + rand() * 150;
      ctx.strokeStyle = 'rgba(23,48,31,0.35)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(bx - 8, by, 8, Math.PI * 1.15, Math.PI * 1.85);
      ctx.arc(bx + 8, by, 8, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
  }

  // Rolling hills, then the meadow.
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.bezierCurveTo(140, 262, 260, 322, 380, 292);
  ctx.bezierCurveTo(470, 270, 540, 306, w, 284);
  ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
  ctx.fillStyle = level.hillFar; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 386);
  ctx.bezierCurveTo(150, 330, 300, 392, 430, 362);
  ctx.bezierCurveTo(510, 344, 560, 368, w, 356);
  ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
  ctx.fillStyle = level.hillNear; ctx.fill();
  rect(ctx, 0, 420, w, h - 420, level.ground);
  ctx.beginPath();
  ctx.moveTo(0, 420);
  ctx.bezierCurveTo(160, 398, 420, 442, w, 414);
  ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
  ctx.fillStyle = level.ground; ctx.fill();

  // Winding path.
  ctx.beginPath();
  ctx.moveTo(258, h);
  ctx.bezierCurveTo(280, 492, 330, 470, 312, 428);
  ctx.lineTo(356, 428);
  ctx.bezierCurveTo(376, 474, 356, 506, 392, h);
  ctx.closePath();
  ctx.fillStyle = level.path; ctx.fill();

  if (level.pond) {
    ellipse(ctx, 298, 502, 272, 58, '#4aa8c9');
    ellipse(ctx, 298, 494, 258, 50, '#63bcd9');
    const rip = seededRandom(level.seed + 5);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 12; i += 1) {
      const rx = 70 + rip() * 460; const ry = 468 + rip() * 62;
      ctx.beginPath(); ctx.ellipse(rx, ry, 16 + rip() * 22, 4.5, 0, 0.2, Math.PI - 0.2); ctx.stroke();
    }
  }

  // Grass tufts and tiny meadow dots — seeded, so identical in both panels.
  const grass = seededRandom(level.seed + 9);
  for (let i = 0; i < 130; i += 1) {
    const gx = grass() * w; const gy = 428 + grass() * (h - 436);
    line(ctx, gx, gy, gx - 3, gy - 9, level.groundDark, 2);
    line(ctx, gx + 4, gy, gx + 7, gy - 8, level.groundDark, 2);
  }
  const dots = seededRandom(level.seed + 13);
  const dotColors = ['#ffffff', '#ffd93b', '#ff7bac'];
  for (let i = 0; i < 46; i += 1) {
    circle(ctx, dots() * w, 436 + dots() * (h - 448), 2.6, dotColors[i % 3]);
  }

  if (level.night) {
    const flies = seededRandom(level.seed + 21);
    for (let i = 0; i < 22; i += 1) {
      const fx = flies() * w; const fy = 300 + flies() * 210;
      const glow = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.8 + i * 2.3));
      circle(ctx, fx + Math.sin(t + i) * 7, fy + Math.cos(t * 0.8 + i) * 5, 3,
        `rgba(255,233,120,${glow})`);
    }
  }
}

function drawPanel(ctx, world, panelIndex, t) {
  const panel = PANELS[panelIndex];
  const level = world.level;
  ctx.save();
  rrect(ctx, panel.x - 5, panel.y - 5, panel.width + 10, panel.height + 10, 18, COLORS.panelFrame);
  ctx.beginPath();
  ctx.roundRect(panel.x, panel.y, panel.width, panel.height, 14);
  ctx.clip();
  ctx.translate(panel.x, panel.y);

  drawBackground(ctx, level, t);

  const diffByObject = new Map(level.diffs.map((diff) => [diff.obj, diff]));
  const ordered = level.objects
    .map((obj, index) => ({ obj, index }))
    .sort((a, b) => a.obj.y - b.obj.y);
  for (const { obj, index } of ordered) {
    let drawn = obj;
    if (panelIndex === 1 && diffByObject.has(index)) {
      const diff = diffByObject.get(index);
      if (diff.type === 'missing') continue;
      drawn = { ...obj, ...diff.alt };
      if (diff.type === 'shift') {
        drawn = { ...obj, x: obj.x + (diff.alt.dx || 0), y: obj.y + (diff.alt.dy || 0) };
      }
    }
    const painter = PAINTERS[drawn.k];
    if (painter) painter(ctx, drawn, t);
  }

  // Found markers: pulsing rings in BOTH panels.
  const pulse = 1 + Math.sin(t * RULES.markerPulseSpeed) * 0.07;
  for (const index of world.found) {
    const diff = level.diffs[index];
    drawMarker(ctx, diff.x, diff.y, diff.r * 0.92 * pulse, COLORS.accent);
    if (diff.type === 'shift') {
      drawMarker(ctx, diff.x + (diff.alt.dx || 0), diff.y + (diff.alt.dy || 0),
        diff.r * 0.92 * pulse, COLORS.accent, true);
    }
  }
  // Reveal the rest when a level ends.
  if (world.screen === SCREEN.LEVEL_END || world.screen === SCREEN.GAME_END) {
    level.diffs.forEach((diff, index) => {
      if (!world.found.has(index)) drawMarker(ctx, diff.x, diff.y, diff.r * 0.92, '#2a6f97', true);
    });
  }
  // Hint ring.
  if (world.hintIndex >= 0 && world.elapsed < world.hintUntil && world.screen === SCREEN.PLAY) {
    const diff = level.diffs[world.hintIndex];
    const grow = 1 + Math.sin(t * 7) * 0.16;
    ctx.save();
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, diff.r * 1.12 * grow, 0, Math.PI * 2);
    ctx.strokeStyle = COLORS.accentSoft; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = 'rgba(23,48,31,0.65)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }
  // Wrong-guess X marks.
  for (const mark of world.wrongMarks) {
    if (mark.panel !== panelIndex || mark.until <= world.elapsed) continue;
    const fade = Math.min(1, (mark.until - world.elapsed) / 0.35);
    ctx.save(); ctx.globalAlpha = fade;
    line(ctx, mark.x - 18, mark.y - 18, mark.x + 18, mark.y + 18, COLORS.bad, 8);
    line(ctx, mark.x + 18, mark.y - 18, mark.x - 18, mark.y + 18, COLORS.bad, 8);
    ctx.restore();
  }
  // Score popup.
  if (world.lastFound && world.elapsed - world.lastFound.at < 1.1 && panelIndex === 0) {
    const diff = level.diffs[world.lastFound.index];
    const rise = (world.elapsed - world.lastFound.at) * 42;
    text(ctx, `+${world.lastFound.gained}`, diff.x, diff.y - diff.r - 16 - rise,
      '800 27px "Trebuchet MS", Verdana, sans-serif', COLORS.good);
  }
  // Crosshair (and its faint mirror in the other panel).
  if (world.screen === SCREEN.PLAY && world.crosshair.visible) {
    const { x, y } = world.crosshair;
    const mine = world.crosshair.panel === panelIndex;
    ctx.save();
    ctx.globalAlpha = mine ? 0.95 : 0.4;
    ctx.beginPath(); ctx.arc(x, y, 21, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 2.4; ctx.stroke();
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      line(ctx, x + dx * 13, y + dy * 13, x + dx * 30, y + dy * 30, COLORS.ink, 3.4);
    }
    circle(ctx, x, y, 3.2, COLORS.accent);
    ctx.restore();
  }
  ctx.restore();

  // Panel label tab.
  rrect(ctx, panel.x + 16, panel.y + 12, 148, 30, 15, 'rgba(23,48,31,0.82)');
  text(ctx, panel.label, panel.x + 90, panel.y + 28, FONT.tiny, COLORS.paper);
}

function drawMarker(ctx, x, y, r, color, dashed = false) {
  ctx.save();
  if (dashed) ctx.setLineDash([9, 7]);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 9; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- buttons
export function buttonRects(world) {
  const buttons = [];
  if (world.screen === SCREEN.PLAY || world.screen === SCREEN.PAUSE) {
    const labels = [
      ['hint', `Hint (H) · ${world.hintsLeft}`],
      ['pause', world.screen === SCREEN.PAUSE ? 'Resume (P)' : 'Pause (P)'],
      ['restart', 'Restart (R)'],
      ['menu', 'Menu'],
    ];
    labels.forEach(([id, label], i) => {
      buttons.push({ id, label, x: 700 + i * 138, y: 696, w: 128, h: 44 });
    });
  } else if (world.screen === SCREEN.MENU) {
    LEVELS.forEach((level, i) => {
      buttons.push({
        id: `level${i}`,
        label: `${i + 1}. ${level.name}`,
        sub: `${level.diffs.length} differences · ${formatTime(level.time)}`,
        locked: i >= world.unlocked,
        x: 340 + (i % 2) * 310, y: 434 + Math.floor(i / 2) * 84, w: 292, h: 70,
      });
    });
    buttons.push({ id: 'play', label: '▶  Play from Level 1', x: 490, y: 356, w: 300, h: 62, primary: true });
  } else if (world.screen === SCREEN.LEVEL_END) {
    const won = world.levelResult && world.levelResult.won;
    buttons.push({ id: won ? 'next' : 'retry', label: won ? 'Next level ▶' : 'Try again', x: 400, y: 604, w: 220, h: 56, primary: true });
    buttons.push({ id: 'menu', label: 'Menu', x: 660, y: 604, w: 220, h: 56 });
  } else if (world.screen === SCREEN.GAME_END) {
    buttons.push({ id: 'play', label: 'Play again', x: 400, y: 540, w: 220, h: 56, primary: true });
    buttons.push({ id: 'menu', label: 'Menu', x: 660, y: 540, w: 220, h: 56 });
  }
  return buttons;
}

function drawButtons(ctx, world, hoverId) {
  for (const button of buttonRects(world)) {
    const hover = hoverId === button.id && !button.locked;
    const fill = button.locked ? '#9db3a4' : button.primary ? COLORS.accent : hover ? '#ffe9b8' : COLORS.paper;
    const ink = button.primary ? '#ffffff' : COLORS.ink;
    rrect(ctx, button.x, button.y, button.w, button.h, 14, fill, COLORS.panelFrame, 3);
    if (button.sub) {
      text(ctx, button.locked ? `🔒 ${button.label}` : button.label,
        button.x + button.w / 2, button.y + 24, FONT.body, ink);
      text(ctx, button.locked ? 'Clear the level before to unlock' : button.sub,
        button.x + button.w / 2, button.y + 50, FONT.small, button.locked ? '#42584a' : '#4a6b54');
    } else {
      text(ctx, button.label, button.x + button.w / 2, button.y + button.h / 2,
        button.primary ? FONT.heading : FONT.body, ink);
    }
  }
}

// ---------------------------------------------------------------- HUD
function drawHud(ctx, world) {
  rect(ctx, 0, 0, VIEW.width, 112, COLORS.hudBg);
  rect(ctx, 0, 108, VIEW.width, 4, COLORS.accentSoft);
  text(ctx, '🌿 Twin Gardens', 28, 38, '800 34px Georgia, serif', COLORS.paper, 'left');
  text(ctx, `Level ${world.levelIndex + 1}/${LEVELS.length} · ${world.level.name}`,
    28, 80, FONT.body, '#bfe3c8', 'left');

  // The big remaining counter, dead centre.
  const left = world.leftCount;
  rrect(ctx, 508, 10, 264, 92, 20, left === 0 ? COLORS.good : COLORS.accent, '#ffffff', 3);
  text(ctx, `${left} LEFT`, 640, 40, '800 42px "Trebuchet MS", Verdana, sans-serif', '#ffffff');
  text(ctx, `found ${world.foundCount} of ${world.level.diffs.length}`, 640, 70, FONT.small, '#ffe9d6');
  // Progress pips under the counter: filled = found, hollow = still hidden.
  const total = world.level.diffs.length;
  const pipGap = 22;
  const pipStart = 640 - ((total - 1) * pipGap) / 2;
  for (let i = 0; i < total; i += 1) {
    const px = pipStart + i * pipGap;
    circle(ctx, px, 90, 5.5, i < world.foundCount ? COLORS.accentSoft : 'rgba(255,248,231,0.25)');
    ctx.beginPath(); ctx.arc(px, 90, 5.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,248,231,0.8)'; ctx.lineWidth = 1.6; ctx.stroke();
  }

  const timeDanger = world.timeLeft <= 20 && world.screen === SCREEN.PLAY;
  text(ctx, `⏱ ${formatTime(world.timeLeft)}`, 1252, 36, FONT.hudBig,
    timeDanger ? '#ff8fa3' : COLORS.paper, 'right');
  text(ctx, `Score ${world.totalScore + (world.screen === SCREEN.LEVEL_END || world.screen === SCREEN.GAME_END ? 0 : world.levelScore)}`,
    1252, 72, FONT.hud, COLORS.accentSoft, 'right');
  const mistakes = '✕'.repeat(world.mistakes) + '·'.repeat(Math.max(0, RULES.maxMistakes - world.mistakes));
  text(ctx, `Mistakes ${mistakes}  Hints ${world.hintsLeft}`, 1252, 98, FONT.small, '#bfe3c8', 'right');
  if (world.streak >= 2 && world.screen === SCREEN.PLAY) {
    text(ctx, `🔥 streak ×${world.streak}`, 812, 38, FONT.hud, COLORS.accentSoft, 'left');
  }
}

function drawFooter(ctx, world) {
  rect(ctx, 0, 684, VIEW.width, VIEW.height - 684, '#e9f2df');
  const message = world.elapsed < world.messageUntil ? world.message : '';
  text(ctx, message || 'Click a difference in either garden.',
    28, 716, FONT.body, COLORS.ink, 'left');
  text(ctx, 'WASD / arrows + Enter also guesses · H hint · P pause · R restart · wrong guess −5s',
    28, 752, FONT.small, '#4a6b54', 'left');
}

// ---------------------------------------------------------------- overlays
function overlayCard(ctx, w, h) {
  rect(ctx, 0, 112, VIEW.width, VIEW.height - 112, 'rgba(16,34,22,0.45)');
  const x = (VIEW.width - w) / 2;
  const y = 112 + (VIEW.height - 112 - h) / 2;
  rrect(ctx, x, y, w, h, 24, COLORS.paper, COLORS.panelFrame, 4);
  return { x, y };
}

function drawMenu(ctx, world) {
  const { x, y } = overlayCard(ctx, 760, 636);
  text(ctx, '🌿 Twin Gardens 🌿', VIEW.width / 2, y + 58, FONT.title, COLORS.ink);
  text(ctx, 'Spot the difference', VIEW.width / 2, y + 102, FONT.heading, COLORS.accent);
  text(ctx, 'Two gardens look the same — but they are not. Click every difference',
    VIEW.width / 2, y + 140, FONT.body, '#35523f');
  text(ctx, `before the clock runs out. ${LEVELS.length} gardens · ${TOTAL_DIFFS} differences in all.`,
    VIEW.width / 2, y + 168, FONT.body, '#35523f');
  text(ctx, 'Mouse click, or WASD / arrows + Enter · H hint · P pause · R restart · 1–6 pick a garden',
    VIEW.width / 2, y + 198, FONT.small, '#4a6b54');
  void x;
}

function drawLevelEnd(ctx, world) {
  const result = world.levelResult;
  const { y } = overlayCard(ctx, 640, 540);
  const won = result.won;
  text(ctx, won ? '🎉 Garden cleared!' : '🌧 Not this time', VIEW.width / 2, y + 58, FONT.title, COLORS.ink);
  text(ctx, `${world.level.name} — ${result.reason}`, VIEW.width / 2, y + 102, FONT.body, '#35523f');
  const rows = [
    [`Differences found`, `${world.foundCount} / ${world.level.diffs.length}`],
    [`Mistakes`, `${world.mistakes}`],
    [`Time bonus`, won ? `+${result.timeBonus}` : '—'],
    [`Perfect bonus`, result.perfect ? '+500' : '—'],
    [`Level score`, `${result.score}`],
    [`Total score`, `${world.totalScore}`],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 158 + i * 38;
    text(ctx, label, VIEW.width / 2 - 190, ry, FONT.body, '#35523f', 'left');
    text(ctx, value, VIEW.width / 2 + 190, ry, FONT.hud, COLORS.ink, 'right');
  });
  if (!won) {
    text(ctx, 'Blue rings show the differences you missed.', VIEW.width / 2, y + 398, FONT.small, '#2a6f97');
  }
}

function drawGameEnd(ctx, world) {
  const { y } = overlayCard(ctx, 680, 500);
  text(ctx, '🏆 Twin Gardens Master!', VIEW.width / 2, y + 70, FONT.title, COLORS.ink);
  text(ctx, 'Every garden cleared — sharp eyes!', VIEW.width / 2, y + 118, FONT.heading, COLORS.accent);
  const rows = [
    ['Gardens cleared', `${world.levelsCleared} / ${LEVELS.length}`],
    ['Differences spotted', `${TOTAL_DIFFS}`],
    ['Best streak', `×${world.bestStreak}`],
    ['Final score', `${world.totalScore}`],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 178 + i * 46;
    text(ctx, label, VIEW.width / 2 - 200, ry, FONT.body, '#35523f', 'left');
    text(ctx, value, VIEW.width / 2 + 200, ry, FONT.hudBig, COLORS.ink, 'right');
  });
}

function drawPause(ctx) {
  const { y } = overlayCard(ctx, 520, 300);
  text(ctx, '⏸ Paused', VIEW.width / 2, y + 84, FONT.title, COLORS.ink);
  text(ctx, 'The gardens are waiting. Press P to keep looking.',
    VIEW.width / 2, y + 140, FONT.body, '#35523f');
  text(ctx, 'H hint · R restart · Esc resume', VIEW.width / 2, y + 182, FONT.small, '#4a6b54');
}

export function render(ctx, world, hoverId = null) {
  const t = world.elapsed;
  rect(ctx, 0, 0, VIEW.width, VIEW.height, '#dcefd2');
  drawHud(ctx, world);
  drawPanel(ctx, world, 0, t);
  drawPanel(ctx, world, 1, t);
  if (world.screen === SCREEN.PLAY || world.screen === SCREEN.PAUSE) drawFooter(ctx, world);
  else rect(ctx, 0, 684, VIEW.width, VIEW.height - 684, '#e9f2df');
  if (world.screen === SCREEN.MENU) drawMenu(ctx, world);
  else if (world.screen === SCREEN.PAUSE) drawPause(ctx);
  else if (world.screen === SCREEN.LEVEL_END) drawLevelEnd(ctx, world);
  else if (world.screen === SCREEN.GAME_END) drawGameEnd(ctx, world);
  drawButtons(ctx, world, hoverId);
}
