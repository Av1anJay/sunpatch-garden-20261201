// Sunpatch Garden renderer: beds, crops at every stage, gardener with
// watering can in hand, seed + harvest inventory, season calendar.

import { CROPS, CROP_IDS, DAY_SECONDS, DAYS_PER_SEASON, FIELD, FONT, PALETTE, SEASONS } from './config.js';
import { stageOf, TOOL_HARVEST, TOOL_SEED, TOOL_WATER } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_SHOP = 'shop';
export const SCREEN_OVER = 'over';

const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'RIPE!', 'Wilted'];

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const fonts = new Map();

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width; canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align) {
    if (!fonts.has(size)) fonts.set(size, `700 ${size}px ${FONT}`);
    context.font = fonts.get(size);
    context.fillStyle = color;
    context.textAlign = align || 'left';
    context.textBaseline = 'middle';
    context.fillText(value, x, y);
  }

  function roundRect(x, y, w, h, r) {
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + w, y, x + w, y + h, r);
    context.arcTo(x + w, y + h, x, y + h, r);
    context.arcTo(x, y + h, x, y, r);
    context.arcTo(x, y, x + w, y, r);
    context.closePath();
  }

  function drawCrop(plot, cx, cy) {
    const stage = stageOf(plot);
    if (stage < 0) return;
    const crop = CROPS[plot.crop];
    if (stage === 0) {
      // Seed: little mound + dots
      context.fillStyle = '#5d4226';
      context.beginPath(); context.ellipse(cx, cy + 8, 16, 7, 0, 0, Math.PI * 2); context.fill();
      context.fillStyle = '#f2e3b3';
      for (let i = -1; i <= 1; i += 1) { context.beginPath(); context.arc(cx + i * 9, cy + 5, 2.5, 0, Math.PI * 2); context.fill(); }
      return;
    }
    if (stage === 4) {
      context.strokeStyle = '#8a7a4a'; context.lineWidth = 3;
      context.beginPath(); context.moveTo(cx, cy + 12); context.quadraticCurveTo(cx + 10, cy - 6, cx + 16, cy + 2); context.stroke();
      context.fillStyle = '#a08a4f';
      context.beginPath(); context.ellipse(cx + 16, cy + 4, 8, 4, 0.6, 0, Math.PI * 2); context.fill();
      return;
    }
    const stemH = stage === 1 ? 14 : stage === 2 ? 30 : 40;
    context.strokeStyle = crop.leaf; context.lineWidth = stage === 1 ? 2.5 : 4;
    context.beginPath(); context.moveTo(cx, cy + 14); context.lineTo(cx, cy + 14 - stemH); context.stroke();
    // Leaves
    context.fillStyle = crop.leaf;
    const leafY = cy + 14 - stemH * 0.55;
    context.beginPath(); context.ellipse(cx - 11, leafY, 10, 5, -0.5, 0, Math.PI * 2); context.fill();
    context.beginPath(); context.ellipse(cx + 11, leafY - 4, 10, 5, 0.5, 0, Math.PI * 2); context.fill();
    if (stage === 1) {
      context.beginPath(); context.ellipse(cx, cy + 14 - stemH - 4, 7, 4, 0, 0, Math.PI * 2); context.fill();
      return;
    }
    if (stage === 2) {
      context.beginPath(); context.ellipse(cx, cy + 14 - stemH - 2, 11, 7, 0, 0, Math.PI * 2); context.fill();
      // Bud / young fruit hint
      context.fillStyle = crop.color; context.globalAlpha = 0.55;
      context.beginPath(); context.arc(cx + 7, cy + 8, 5, 0, Math.PI * 2); context.fill();
      context.globalAlpha = 1;
      return;
    }
    // Stage 3: ripe — big recognisable produce per crop
    if (plot.crop === 'carrot') {
      context.fillStyle = '#3fae4a';
      context.beginPath(); context.ellipse(cx - 6, cy - 16, 5, 12, -0.4, 0, Math.PI * 2); context.fill();
      context.beginPath(); context.ellipse(cx + 6, cy - 16, 5, 12, 0.4, 0, Math.PI * 2); context.fill();
      context.fillStyle = crop.color;
      context.beginPath(); context.moveTo(cx - 8, cy - 4); context.lineTo(cx + 8, cy - 4); context.lineTo(cx, cy + 18); context.closePath(); context.fill();
    } else if (plot.crop === 'tomato') {
      context.fillStyle = crop.color;
      context.beginPath(); context.arc(cx - 8, cy + 2, 10, 0, Math.PI * 2); context.fill();
      context.beginPath(); context.arc(cx + 9, cy + 6, 9, 0, Math.PI * 2); context.fill();
      context.beginPath(); context.arc(cx, cy - 10, 9, 0, Math.PI * 2); context.fill();
      context.fillStyle = 'rgba(255,255,255,0.5)';
      context.beginPath(); context.arc(cx - 11, cy - 1, 3, 0, Math.PI * 2); context.fill();
    } else if (plot.crop === 'sunflower') {
      context.fillStyle = crop.color;
      for (let i = 0; i < 10; i += 1) {
        const a = (i / 10) * Math.PI * 2;
        context.beginPath(); context.ellipse(cx + Math.cos(a) * 13, cy - 22 + Math.sin(a) * 13, 7, 4, a, 0, Math.PI * 2); context.fill();
      }
      context.fillStyle = '#6b4a1f';
      context.beginPath(); context.arc(cx, cy - 22, 9, 0, Math.PI * 2); context.fill();
    } else if (plot.crop === 'strawberry') {
      // Low bushy plant dotted with ripe berries
      context.fillStyle = crop.leaf;
      context.beginPath(); context.ellipse(cx - 12, cy + 6, 11, 8, -0.3, 0, Math.PI * 2); context.fill();
      context.beginPath(); context.ellipse(cx + 12, cy + 6, 11, 8, 0.3, 0, Math.PI * 2); context.fill();
      context.beginPath(); context.ellipse(cx, cy + 2, 13, 9, 0, 0, Math.PI * 2); context.fill();
      context.fillStyle = crop.color;
      for (const [bx, by] of [[-11, 8], [0, 12], [11, 8], [-5, 2], [6, 3]]) {
        context.beginPath(); context.arc(cx + bx, cy + by, 5, 0, Math.PI * 2); context.fill();
        context.fillStyle = '#ffd9e2';
        context.beginPath(); context.arc(cx + bx - 1.5, cy + by - 1.5, 1.3, 0, Math.PI * 2); context.fill();
        context.fillStyle = crop.color;
      }
      context.fillStyle = '#ffffff';
      context.beginPath(); context.arc(cx - 8, cy - 4, 3, 0, Math.PI * 2); context.fill();
      context.beginPath(); context.arc(cx + 9, cy - 5, 3, 0, Math.PI * 2); context.fill();
    } else if (plot.crop === 'corn') {
      // Tall stalk with a golden cob
      context.strokeStyle = crop.leaf; context.lineWidth = 5;
      context.beginPath(); context.moveTo(cx, cy + 14); context.lineTo(cx, cy - 34); context.stroke();
      context.fillStyle = crop.leaf;
      context.beginPath(); context.ellipse(cx - 13, cy - 6, 12, 5, -0.6, 0, Math.PI * 2); context.fill();
      context.beginPath(); context.ellipse(cx + 13, cy - 16, 12, 5, 0.6, 0, Math.PI * 2); context.fill();
      context.fillStyle = crop.color;
      context.beginPath(); context.ellipse(cx + 8, cy - 14, 6, 13, 0.35, 0, Math.PI * 2); context.fill();
      context.strokeStyle = '#d9a51f'; context.lineWidth = 1.5;
      for (let k = -2; k <= 2; k += 1) {
        context.beginPath(); context.moveTo(cx + 4, cy - 14 + k * 5); context.lineTo(cx + 13, cy - 14 + k * 5 - 2); context.stroke();
      }
      context.fillStyle = '#e8d27a';
      context.beginPath(); context.ellipse(cx, cy - 38, 4, 8, 0, 0, Math.PI * 2); context.fill();
    } else {
      // pumpkin
      context.fillStyle = crop.color;
      context.beginPath(); context.ellipse(cx, cy + 4, 18, 13, 0, 0, Math.PI * 2); context.fill();
      context.strokeStyle = '#c45f0d'; context.lineWidth = 2;
      context.beginPath(); context.ellipse(cx, cy + 4, 9, 12, 0, 0, Math.PI * 2); context.stroke();
      context.fillStyle = '#357a38';
      context.fillRect(cx - 3, cy - 12, 6, 7);
    }
    // Ripe glow ring
    context.strokeStyle = 'rgba(255,210,63,0.85)'; context.lineWidth = 2.5;
    context.beginPath(); context.arc(cx, cy, 26 + Math.sin(Date.now() / 300) * 2, 0, Math.PI * 2); context.stroke();
  }

  function drawGardener(state) {
    const p = state.player;
    const bob = Math.sin(p.walkPhase) * 2;
    const x = p.x; const y = p.y + bob;
    // Shadow
    context.fillStyle = 'rgba(0,0,0,0.22)';
    context.beginPath(); context.ellipse(x, y + 22, 18, 6, 0, 0, Math.PI * 2); context.fill();
    // Legs / pants
    context.fillStyle = PALETTE.pants;
    context.fillRect(x - 9, y + 8, 7, 14); context.fillRect(x + 2, y + 8, 7, 14);
    // Shirt body
    context.fillStyle = PALETTE.shirt;
    roundRect(x - 13, y - 14, 26, 24, 7); context.fill();
    // Head + straw hat
    context.fillStyle = PALETTE.skin;
    context.beginPath(); context.arc(x, y - 22, 10, 0, Math.PI * 2); context.fill();
    context.fillStyle = PALETTE.hat;
    context.beginPath(); context.ellipse(x, y - 28, 17, 5, 0, 0, Math.PI * 2); context.fill();
    context.fillRect(x - 9, y - 36, 18, 9);
    // Arm toward facing side holding the watering can IN HAND
    const hx = x + p.facing * 20; const hy = y + 2;
    context.strokeStyle = PALETTE.skin; context.lineWidth = 5;
    context.beginPath(); context.moveTo(x + p.facing * 10, y - 6); context.lineTo(hx, hy); context.stroke();
    // Watering can: body, spout, handle
    context.save();
    context.translate(hx, hy);
    if (p.watering > 0) context.rotate(p.facing * -0.45);
    context.fillStyle = PALETTE.canBody;
    roundRect(-11, -4, 22, 16, 4); context.fill();
    context.fillStyle = PALETTE.canTrim;
    context.beginPath();
    context.moveTo(p.facing * 9, 0); context.lineTo(p.facing * 22, -7); context.lineTo(p.facing * 24, -3); context.lineTo(p.facing * 10, 5);
    context.closePath(); context.fill();
    context.strokeStyle = PALETTE.canTrim; context.lineWidth = 3;
    context.beginPath(); context.arc(-p.facing * 6, -7, 7, Math.PI, Math.PI * 2); context.stroke();
    // Water level stripe
    context.fillStyle = PALETTE.water;
    context.fillRect(-9, 6, 18, 4);
    context.restore();
    // Droplets while watering
    if (p.watering > 0) {
      context.fillStyle = PALETTE.water;
      for (let i = 0; i < 7; i += 1) {
        const dx = hx + p.facing * (20 + i * 5) + Math.sin(Date.now() / 60 + i) * 3;
        const dy = hy + 2 + i * 4 + (Date.now() / 40 + i * 7) % 14;
        context.beginPath(); context.arc(dx, dy, 2.2, 0, Math.PI * 2); context.fill();
      }
    }
    // Basket on other arm when harvest tool selected
    if (state.tool === TOOL_HARVEST) {
      const bx = x - p.facing * 18; const by = y + 8;
      context.fillStyle = '#b98a4a';
      context.beginPath(); context.moveTo(bx - 10, by); context.lineTo(bx + 10, by); context.lineTo(bx + 7, by + 11); context.lineTo(bx - 7, by + 11); context.closePath(); context.fill();
      context.fillStyle = '#e8443a'; context.beginPath(); context.arc(bx - 3, by - 1, 4, 0, Math.PI * 2); context.fill();
      context.fillStyle = '#ff8c42'; context.beginPath(); context.arc(bx + 4, by - 1, 4, 0, Math.PI * 2); context.fill();
    }
  }

  function drawCalendar(state) {
    // Season calendar strip across the top: 3 seasons x 28 days, marker = today.
    const x0 = 190; const y0 = 14; const w = 900; const h = 62;
    context.fillStyle = PALETTE.panel; roundRect(x0, y0, w, h, 12); context.fill();
    context.strokeStyle = PALETTE.panelEdge; context.lineWidth = 2; roundRect(x0, y0, w, h, 12); context.stroke();
    text('SEASON CALENDAR', x0 + 14, y0 + 16, 12, PALETTE.muted, 'left');
    const seasonColors = [PALETTE.springTint, PALETTE.summerTint, PALETTE.autumnTint];
    const segW = (w - 28) / 3;
    for (let s = 0; s < 3; s += 1) {
      const sx = x0 + 14 + s * segW;
      context.fillStyle = s === state.seasonIdx ? seasonColors[s] : 'rgba(255,255,255,0.14)';
      roundRect(sx, y0 + 26, segW - 8, 14, 5); context.fill();
      text(SEASONS[s], sx + (segW - 8) / 2, y0 + 33, 12, s === state.seasonIdx ? '#1e3a24' : PALETTE.muted, 'center');
      // Day ticks
      for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
        const tx = sx + 4 + (d / DAYS_PER_SEASON) * (segW - 16);
        const isToday = s === state.seasonIdx && d === state.day - 1;
        const past = s < state.seasonIdx || (s === state.seasonIdx && d < state.day - 1);
        context.fillStyle = isToday ? '#ffffff' : past ? seasonColors[s] : 'rgba(255,255,255,0.25)';
        context.beginPath(); context.arc(tx, y0 + 50, isToday ? 4.5 : 2.2, 0, Math.PI * 2); context.fill();
      }
    }
    const label = `${SEASONS[state.seasonIdx]} · Day ${state.day} / ${DAYS_PER_SEASON}`;
    text(label, x0 + w - 14, y0 + 16, 14, PALETTE.text, 'right');
  }

  function drawHud(state, best) {
    drawCalendar(state);
    // Left rail: coins, water, weather, clock
    context.fillStyle = PALETTE.panel; roundRect(14, 14, 162, 250, 12); context.fill();
    context.strokeStyle = PALETTE.panelEdge; context.lineWidth = 2; roundRect(14, 14, 162, 250, 12); context.stroke();
    text('SUNPATCH', 95, 34, 16, PALETTE.gold, 'center');
    text('GARDEN', 95, 52, 16, PALETTE.gold, 'center');
    context.fillStyle = PALETTE.gold; context.beginPath(); context.arc(34, 84, 9, 0, Math.PI * 2); context.fill();
    text(`${state.coins} coins`, 50, 84, 16, PALETTE.text, 'left');
    text(`Weather: ${state.weather}`, 95, 112, 13, state.weather === 'Rainy' ? PALETTE.water : PALETTE.muted, 'center');
    // Water meter
    text('Watering can', 95, 138, 12, PALETTE.muted, 'center');
    context.fillStyle = 'rgba(255,255,255,0.15)'; roundRect(28, 148, 134, 16, 7); context.fill();
    context.fillStyle = PALETTE.water; roundRect(28, 148, 134 * (state.water / 100), 16, 7); context.fill();
    text(`${Math.round(state.water)}%`, 95, 156, 12, '#0b2a3a', 'center');
    // Day clock
    const frac = state.dayTime / DAY_SECONDS;
    text('Daylight', 95, 182, 12, PALETTE.muted, 'center');
    context.fillStyle = 'rgba(255,255,255,0.15)'; roundRect(28, 192, 134, 12, 6); context.fill();
    context.fillStyle = PALETTE.gold; roundRect(28, 192, 134 * frac, 12, 6); context.fill();
    text(`Harvested: ${state.totalHarvested}`, 95, 222, 13, PALETTE.text, 'center');
    text(`Best: ${best}`, 95, 242, 12, PALETTE.muted, 'center');
    // Well marker
    context.fillStyle = '#7a5228'; roundRect(30, 320, 120, 70, 10); context.fill();
    context.fillStyle = PALETTE.water; roundRect(42, 332, 96, 26, 8); context.fill();
    text('WELL — refill', 90, 372, 12, PALETTE.text, 'center');
    // Tool indicator
    const toolName = state.tool === TOOL_SEED ? `Seed: ${CROPS[state.seedChoice].name} (1-6)` : state.tool === TOOL_WATER ? 'Watering can (Q)' : 'Harvest basket (E)';
    context.fillStyle = PALETTE.panel; roundRect(14, 410, 162, 64, 12); context.fill();
    context.strokeStyle = PALETTE.gold; context.lineWidth = 2; roundRect(14, 410, 162, 64, 12); context.stroke();
    text('IN HAND', 95, 428, 11, PALETTE.muted, 'center');
    text(toolName, 95, 450, 13, PALETTE.text, 'center');
    // Daily order board: wanted crops, progress ticks, bonus coins.
    if (state.order) {
      const oy = 486; const oh = 142;
      context.fillStyle = PALETTE.panel; roundRect(14, oy, 162, oh, 12); context.fill();
      context.strokeStyle = '#ffb703'; context.lineWidth = 2; roundRect(14, oy, 162, oh, 12); context.stroke();
      text('DAILY ORDER', 95, oy + 18, 12, '#ffb703', 'center');
      let ly = oy + 42;
      for (const id of Object.keys(state.order.needs)) {
        const need = state.order.needs[id];
        const got = state.order.got[id] || 0;
        context.fillStyle = CROPS[id].color; context.beginPath(); context.arc(32, ly, 7, 0, Math.PI * 2); context.fill();
        text(`${CROPS[id].name} ${got}/${need}`, 46, ly, 12, got >= need ? PALETTE.good : PALETTE.text, 'left');
        if (got >= need) text('✓', 160, ly, 14, PALETTE.good, 'right');
        ly += 24;
      }
      text(`Bonus +${state.order.bonus}c`, 95, ly + 4, 13, PALETTE.gold, 'center');
      text(`Orders done: ${state.ordersDone}`, 95, ly + 24, 11, PALETTE.muted, 'center');
    }
    // Message toast
    if (state.messageTime > 0 && state.message) {
      context.fillStyle = 'rgba(0,0,0,0.55)'; roundRect(290, 84, 700, 34, 10); context.fill();
      text(state.message, 640, 101, 15, PALETTE.text, 'center');
    }
  }

  function drawInventory(state) {
    // Bottom inventory bar: seeds (left) + harvest basket (right) + controls hint.
    const y0 = 636; const h = 70;
    context.fillStyle = PALETTE.panel; roundRect(14, y0, 1252, h, 12); context.fill();
    context.strokeStyle = PALETTE.panelEdge; context.lineWidth = 2; roundRect(14, y0, 1252, h, 12); context.stroke();
    text('SEEDS', 24, y0 + 16, 11, PALETTE.muted, 'left');
    let x = 24;
    for (const id of CROP_IDS) {
      const c = CROPS[id];
      const selected = state.tool === TOOL_SEED && state.seedChoice === id;
      context.fillStyle = selected ? 'rgba(255,210,63,0.28)' : 'rgba(255,255,255,0.08)';
      roundRect(x, y0 + 24, 104, 38, 8); context.fill();
      if (selected) { context.strokeStyle = PALETTE.gold; context.lineWidth = 2; roundRect(x, y0 + 24, 104, 38, 8); context.stroke(); }
      context.fillStyle = c.color; context.beginPath(); context.arc(x + 14, y0 + 43, 7, 0, Math.PI * 2); context.fill();
      text(`${c.key} ${c.name}`, x + 26, y0 + 36, 11, PALETTE.text, 'left');
      text(`x${state.seeds[id]} · ${c.days}d · ${c.sellPrice}c`, x + 26, y0 + 52, 10, PALETTE.muted, 'left');
      x += 110;
    }
    text('HARVEST BASKET · B sells', 700, y0 + 16, 11, PALETTE.muted, 'left');
    x = 700;
    for (const id of CROP_IDS) {
      const c = CROPS[id];
      context.fillStyle = 'rgba(255,255,255,0.08)'; roundRect(x, y0 + 24, 62, 38, 8); context.fill();
      context.fillStyle = c.color; context.beginPath(); context.arc(x + 13, y0 + 43, 6, 0, Math.PI * 2); context.fill();
      text(`x${state.harvest[id]}`, x + 24, y0 + 43, 12, PALETTE.text, 'left');
      x += 68;
    }
    text('WASD move · Click use tool · Q water · E harvest · B shop · N sleep', 1252, y0 + 16, 11, PALETTE.muted, 'right');
    text(`Coins ${state.coins}`, 1252, y0 + 43, 13, PALETTE.gold, 'right');
  }

  function drawDecor(state) {
    // Drifting clouds in the sky strip between calendar and beds.
    context.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 3; i += 1) {
      const cx = ((i * 430 + Date.now() / 90) % (FIELD.width + 220)) - 110;
      const cy = 96 + (i % 2) * 14;
      context.beginPath(); context.ellipse(cx, cy, 44, 13, 0, 0, Math.PI * 2); context.fill();
      context.beginPath(); context.ellipse(cx + 30, cy + 4, 32, 10, 0, 0, Math.PI * 2); context.fill();
      context.beginPath(); context.ellipse(cx - 32, cy + 5, 28, 9, 0, 0, Math.PI * 2); context.fill();
    }
    // Wildflower dots on the grass (fixed scatter, beds stay the hero).
    const flowerColors = ['#ffd9e2', '#ffffff', '#ffe066', '#c3a6ff'];
    for (let i = 0; i < 22; i += 1) {
      const fx = (i * 211 + 40) % FIELD.width;
      const fy = 120 + ((i * 157) % 500);
      if (fx > 180 && fx < 1190 && fy > 140 && fy < 600) continue; // keep beds clear
      context.fillStyle = flowerColors[i % flowerColors.length];
      context.beginPath(); context.arc(fx, fy, 3, 0, Math.PI * 2); context.fill();
      context.fillStyle = '#ffb703';
      context.beginPath(); context.arc(fx, fy, 1.2, 0, Math.PI * 2); context.fill();
    }
    // Greenhouse on the right grass strip: glass panes, roof, plants inside.
    const gx = 1202; const gy = 452; const gw = 64; const gh = 132;
    context.fillStyle = 'rgba(0,0,0,0.18)';
    context.beginPath(); context.ellipse(gx + gw / 2, gy + gh + 6, gw / 2 + 6, 8, 0, 0, Math.PI * 2); context.fill();
    context.fillStyle = 'rgba(180,230,255,0.55)';
    roundRect(gx, gy + 26, gw, gh - 26, 4); context.fill();
    context.beginPath();
    context.moveTo(gx - 4, gy + 28); context.lineTo(gx + gw / 2, gy); context.lineTo(gx + gw + 4, gy + 28); context.closePath(); context.fill();
    context.strokeStyle = '#e8f6ff'; context.lineWidth = 2;
    roundRect(gx, gy + 26, gw, gh - 26, 4); context.stroke();
    context.beginPath();
    context.moveTo(gx - 4, gy + 28); context.lineTo(gx + gw / 2, gy); context.lineTo(gx + gw + 4, gy + 28); context.stroke();
    context.beginPath(); context.moveTo(gx + gw / 2, gy + 26); context.lineTo(gx + gw / 2, gy + gh); context.stroke();
    context.beginPath(); context.moveTo(gx, gy + 66); context.lineTo(gx + gw, gy + 66); context.stroke();
    context.beginPath(); context.moveTo(gx, gy + 102); context.lineTo(gx + gw, gy + 102); context.stroke();
    context.fillStyle = '#2f8f3e';
    context.beginPath(); context.ellipse(gx + 16, gy + 88, 9, 13, 0, 0, Math.PI * 2); context.fill();
    context.beginPath(); context.ellipse(gx + 48, gy + 84, 8, 11, 0, 0, Math.PI * 2); context.fill();
    context.fillStyle = '#e8443a';
    context.beginPath(); context.arc(gx + 16, gy + 84, 3.5, 0, Math.PI * 2); context.fill();
    context.beginPath(); context.arc(gx + 48, gy + 80, 3.5, 0, Math.PI * 2); context.fill();
    text('GREENHOUSE', gx + gw / 2, gy + gh + 18, 9, 'rgba(244,255,233,0.85)', 'center');
    // Stepping stones along the path.
    context.fillStyle = 'rgba(160,145,110,0.8)';
    for (let i = 0; i < 9; i += 1) {
      context.beginPath(); context.ellipse(240 + i * 110, 617 + (i % 2) * 5, 26, 8, 0, 0, Math.PI * 2); context.fill();
    }
  }

  function drawButterflies() {
    // Butterflies wandering over the beds (drawn above everything).
    const wingColors = ['#ff9f43', '#f8f9fa', '#c3a6ff'];
    for (let i = 0; i < 3; i += 1) {
      const t = Date.now() / 1000;
      const bx = 640 + Math.sin(t * 0.35 + i * 2.1) * 380 + Math.sin(t * 1.3 + i) * 30;
      const by = 330 + Math.cos(t * 0.5 + i * 1.7) * 150 + Math.sin(t * 2.2 + i * 3) * 12;
      const flap = Math.abs(Math.sin(Date.now() / 110 + i * 2)) * 0.7 + 0.3;
      context.fillStyle = wingColors[i];
      context.beginPath(); context.ellipse(bx - 6 * flap, by, 7 * flap, 4.5, -0.4, 0, Math.PI * 2); context.fill();
      context.beginPath(); context.ellipse(bx + 6 * flap, by, 7 * flap, 4.5, 0.4, 0, Math.PI * 2); context.fill();
      context.fillStyle = '#3a2c1c';
      context.beginPath(); context.ellipse(bx, by, 1.8, 4, 0, 0, Math.PI * 2); context.fill();
    }
  }

  function drawGarden(state, hoverPlot) {
    // Grass + path
    context.fillStyle = PALETTE.grass; context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.grassDark;
    for (let i = 0; i < 26; i += 1) {
      const gx = (i * 173) % FIELD.width; const gy = (i * 131) % FIELD.height;
      context.beginPath(); context.ellipse(gx, gy, 34, 14, 0, 0, Math.PI * 2); context.fill();
    }
    context.fillStyle = PALETTE.path;
    context.fillRect(0, 598, FIELD.width, 38);
    // Season tint wash
    const tints = ['rgba(168,224,99,0.10)', 'rgba(255,210,63,0.10)', 'rgba(255,154,60,0.14)'];
    context.fillStyle = tints[state.seasonIdx]; context.fillRect(0, 0, FIELD.width, FIELD.height);
    drawDecor(state);
    if (state.weather === 'Rainy') {
      context.strokeStyle = 'rgba(140,200,255,0.55)'; context.lineWidth = 2;
      for (let i = 0; i < 50; i += 1) {
        const rx = (i * 97 + Date.now() / 4) % FIELD.width;
        const ry = (i * 61 + Date.now() / 2) % FIELD.height;
        context.beginPath(); context.moveTo(rx, ry); context.lineTo(rx - 4, ry + 14); context.stroke();
      }
    }
    // Beds
    for (const p of state.plots) {
      const wet = p.wateredToday || state.weather === 'Rainy';
      // Wood frame
      context.fillStyle = PALETTE.wood; roundRect(p.x - 6, p.y - 6, p.w + 12, p.h + 12, 10); context.fill();
      context.fillStyle = PALETTE.woodDark; roundRect(p.x - 6, p.y - 6, p.w + 12, 10, 5); context.fill();
      // Soil rows
      context.fillStyle = wet && p.crop ? PALETTE.soilWet : PALETTE.soilDry;
      roundRect(p.x, p.y, p.w, p.h, 7); context.fill();
      context.fillStyle = 'rgba(0,0,0,0.14)';
      for (let rI = 0; rI < 3; rI += 1) context.fillRect(p.x + 8, p.y + 16 + rI * 30, p.w - 16, 7);
      const cx = p.x + p.w / 2; const cy = p.y + p.h / 2 + 4;
      drawCrop(p, cx, cy);
      // Labels: crop + stage + moisture
      if (p.crop) {
        const st = stageOf(p);
        const label = `${CROPS[p.crop].name} · ${STAGE_NAMES[st]}`;
        context.fillStyle = 'rgba(0,0,0,0.55)'; roundRect(p.x + 8, p.y + p.h - 24, p.w - 16, 18, 6); context.fill();
        text(label, cx, p.y + p.h - 15, 11, st === 3 ? PALETTE.gold : PALETTE.text, 'center');
        // Growth bar
        context.fillStyle = 'rgba(255,255,255,0.25)'; roundRect(p.x + 10, p.y + 6, p.w - 20, 7, 3); context.fill();
        context.fillStyle = st === 4 ? PALETTE.danger : PALETTE.good;
        roundRect(p.x + 10, p.y + 6, (p.w - 20) * Math.min(1, p.growth), 7, 3); context.fill();
        // Thirst drop
        if (!wet && st < 3 && st >= 0) {
          context.fillStyle = PALETTE.water;
          context.beginPath(); context.arc(p.x + p.w - 16, p.y + 22, 6, 0, Math.PI * 2); context.fill();
          text('!', p.x + p.w - 16, p.y + 22, 11, '#0b2a3a', 'center');
        }
        if (p.sparkle > 0) {
          context.strokeStyle = 'rgba(79,195,247,0.8)'; context.lineWidth = 3;
          context.beginPath(); context.arc(cx, cy, 20 + (1 - p.sparkle) * 16, 0, Math.PI * 2); context.stroke();
        }
      } else {
        text('empty bed', cx, cy, 13, 'rgba(60,40,18,0.75)', 'center');
      }
      if (hoverPlot === p) {
        context.strokeStyle = '#ffffff'; context.lineWidth = 3;
        roundRect(p.x - 8, p.y - 8, p.w + 16, p.h + 16, 12); context.stroke();
      }
    }
    drawGardener(state);
    drawButterflies();
    // Particles + popups
    for (const pt of state.particles) {
      context.globalAlpha = Math.max(0, pt.life);
      context.fillStyle = pt.color;
      context.beginPath(); context.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); context.fill();
    }
    context.globalAlpha = 1;
    for (const pp of state.popups) {
      context.globalAlpha = Math.min(1, pp.life);
      text(pp.text, pp.x, pp.y, 16, pp.color, 'center');
    }
    context.globalAlpha = 1;
  }

  function drawPanel(title, lines, prompt) {
    const w = 720; const h = 110 + lines.length * 30 + 60;
    const x = (FIELD.width - w) / 2; const y = (FIELD.height - h) / 2;
    context.fillStyle = 'rgba(10,24,14,0.72)'; context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel; roundRect(x, y, w, h, 18); context.fill();
    context.strokeStyle = PALETTE.panelEdge; context.lineWidth = 3; roundRect(x, y, w, h, 18); context.stroke();
    text(title, FIELD.width / 2, y + 48, 40, PALETTE.gold, 'center');
    lines.forEach((line, i) => text(line, FIELD.width / 2, y + 96 + i * 30, 17, PALETTE.text, 'center'));
    text(prompt, FIELD.width / 2, y + h - 34, 18, PALETTE.good, 'center');
  }

  function drawShop(state) {
    const w = 760; const h = 496;
    const x = (FIELD.width - w) / 2; const y = (FIELD.height - h) / 2;
    context.fillStyle = 'rgba(10,24,14,0.72)'; context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel; roundRect(x, y, w, h, 18); context.fill();
    context.strokeStyle = PALETTE.gold; context.lineWidth = 3; roundRect(x, y, w, h, 18); context.stroke();
    text('Garden Shop', FIELD.width / 2, y + 40, 32, PALETTE.gold, 'center');
    text(`Coins: ${state.coins} · ${SEASONS[state.seasonIdx]} Day ${state.day} · in-season crops sell +35%`, FIELD.width / 2, y + 72, 15, PALETTE.muted, 'center');
    CROP_IDS.forEach((id, i) => {
      const c = CROPS[id];
      const ry = y + 92 + i * 54;
      context.fillStyle = 'rgba(255,255,255,0.07)'; roundRect(x + 40, ry, w - 80, 46, 10); context.fill();
      context.fillStyle = c.color; context.beginPath(); context.arc(x + 66, ry + 23, 12, 0, Math.PI * 2); context.fill();
      text(`${c.name} — ${c.days} days · loves ${c.seasons.join(' + ')}`, x + 88, ry + 15, 15, PALETTE.text, 'left');
      text(`Seeds x${state.seeds[id]} · Basket x${state.harvest[id]} · Sell ${c.sellPrice}c`, x + 88, ry + 34, 13, PALETTE.muted, 'left');
      text(`[${c.key}] Buy seed ${c.seedPrice}c`, x + w - 56, ry + 23, 14, PALETTE.gold, 'right');
    });
    text('[Enter] Sell whole basket · [B / Esc] Back to garden', FIELD.width / 2, y + h - 30, 15, PALETTE.good, 'center');
  }

  function draw(state, screen, best, hoverPlot) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop; context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawGarden(state, hoverPlot);
    drawHud(state, best);
    drawInventory(state);
    if (screen === SCREEN_TITLE) {
      drawPanel('Sunpatch Garden', [
        'Plant, water, harvest — grow through Spring, Summer and Autumn.',
        'Beds show every stage: Seed → Sprout → Growing → RIPE!',
        'Fill daily orders for bonus coins — plant what the season rewards.',
        'WASD move · Mouse + click use tool · 1-6 seeds · Q watering can',
        'E harvest basket · B shop · N sleep to next day · M mute',
        `Best score: ${best}`,
      ], 'Press Space or click to start gardening');
    } else if (screen === SCREEN_PAUSED) {
      drawPanel('Paused', ['The garden waits for you.'], 'Press P to resume');
    } else if (screen === SCREEN_SHOP) {
      drawShop(state);
    } else if (screen === SCREEN_OVER) {
      const s = state.daySummary;
      drawPanel('Season Complete!', [
        `Crops harvested: ${state.totalHarvested} · Earned: ${state.totalEarned} coins`,
        `Coins left: ${state.coins} · Final score: ${state.score}`,
        s ? `Last day: ${s.grew} grew, ${s.ready} ripe, ${s.wilted} wilted` : '',
        `Best score: ${best}`,
      ], 'Press Space or click to garden again');
    } else if (state.daySummary && state.dayTime < 6 && screen === SCREEN_PLAY) {
      const s = state.daySummary;
      context.fillStyle = 'rgba(0,0,0,0.5)'; roundRect(440, 560, 400, 52, 12); context.fill();
      text(`${s.season} Day ${s.day} done: ${s.grew} grew · ${s.ready} ripe · ${s.wilted} wilted`, 640, 586, 14, PALETTE.text, 'center');
    }
  }

  function toWorld(cssX, cssY) {
    const ratio = window.devicePixelRatio || 1;
    return { x: (cssX * ratio - view.x) / view.scale, y: (cssY * ratio - view.y) / view.scale };
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toWorld };
}
