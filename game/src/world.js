// Sunpatch Garden rules: beds, crops, soil moisture, seasons, economy.
// No drawing, no browser. step() advances one fixed step and returns events.

import { CROPS, CROP_IDS, DAY_SECONDS, DAYS_PER_SEASON, GARDEN, PLAYER, SEASONS, WATER, WEATHERS } from './config.js';
import { pick } from './random.js';

export const EVENT_PLANT = 1;
export const EVENT_WATER = 2;
export const EVENT_HARVEST = 4;
export const EVENT_DAY = 8;
export const EVENT_SELL = 16;
export const EVENT_BUY = 32;
export const EVENT_WILT = 64;
export const EVENT_ORDER = 128;

export const TOOL_SEED = 'seed';
export const TOOL_WATER = 'water';
export const TOOL_HARVEST = 'harvest';

function makePlot(col, row) {
  return {
    col, row,
    x: GARDEN.originX + col * (GARDEN.cellW + GARDEN.gapX),
    y: GARDEN.originY + row * (GARDEN.cellH + GARDEN.gapY),
    w: GARDEN.cellW, h: GARDEN.cellH,
    crop: null,       // crop id or null
    growth: 0,        // 0..1 progress; stage derived
    wateredToday: false,
    dryDays: 0,
    wilted: false,
    sparkle: 0,
  };
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  if (plot.wilted) return 4;
  if (plot.growth >= 1) return 3;
  if (plot.growth >= 0.55) return 2;
  if (plot.growth >= 0.2) return 1;
  return 0;
}

export function createWorld(random) {
  const plots = [];
  for (let r = 0; r < GARDEN.rows; r += 1) {
    for (let c = 0; c < GARDEN.cols; c += 1) plots.push(makePlot(c, r));
  }

  const state = {
    plots,
    player: { x: 640, y: 600, vx: 0, vy: 0, facing: 1, walkPhase: 0, watering: 0 },
    tool: TOOL_SEED,
    seedChoice: 'carrot',
    water: WATER.max,
    coins: 120,
    seeds: { carrot: 6, tomato: 3, sunflower: 3, pumpkin: 2, strawberry: 2, corn: 2 },
    harvest: { carrot: 0, tomato: 0, sunflower: 0, pumpkin: 0, strawberry: 0, corn: 0 },
    seasonIdx: 0,
    day: 1,
    dayTime: 0,
    weather: 'Sunny',
    totalHarvested: 0,
    totalEarned: 0,
    message: 'Pick a seed (1-6), click a bed to plant. Q = watering can.',
    messageTime: 6,
    particles: [],
    popups: [],
    daySummary: null,
    seasonOver: false,
    score: 0,
    order: null,      // daily order: { needs, got, bonus }
    ordersDone: 0,
  };

  function season() { return SEASONS[state.seasonIdx]; }

  function reset() {
    for (const p of plots) { p.crop = null; p.growth = 0; p.wateredToday = false; p.dryDays = 0; p.wilted = false; p.sparkle = 0; }
    state.player.x = 640; state.player.y = 600; state.player.vx = 0; state.player.vy = 0;
    state.tool = TOOL_SEED; state.seedChoice = 'carrot';
    state.water = WATER.max; state.coins = 120;
    state.seeds = { carrot: 6, tomato: 3, sunflower: 3, pumpkin: 2, strawberry: 2, corn: 2 };
    state.harvest = { carrot: 0, tomato: 0, sunflower: 0, pumpkin: 0, strawberry: 0, corn: 0 };
    state.seasonIdx = 0; state.day = 1; state.dayTime = 0;
    state.weather = 'Sunny';
    state.totalHarvested = 0; state.totalEarned = 0;
    state.message = 'Pick a seed (1-6), click a bed to plant. Q = watering can.';
    state.messageTime = 6;
    state.particles.length = 0; state.popups.length = 0;
    state.daySummary = null; state.seasonOver = false; state.score = 0;
    state.ordersDone = 0;
    makeOrder();
  }

  // Daily order: two crops wanted, bonus coins on completion.
  function makeOrder() {
    const ids = [...CROP_IDS];
    const first = ids.splice(Math.floor(random() * ids.length), 1)[0];
    const second = ids.splice(Math.floor(random() * ids.length), 1)[0];
    const needs = {};
    needs[first] = 2 + Math.floor(random() * 2);   // 2-3
    needs[second] = 2 + Math.floor(random() * 2);  // 2-3
    let value = 0;
    for (const id of Object.keys(needs)) value += needs[id] * CROPS[id].sellPrice;
    state.order = { needs, got: {}, bonus: Math.round(value * 0.6) + 20 };
  }

  function orderProgress(id) {
    if (!state.order || !state.order.needs[id]) return;
    const got = (state.order.got[id] || 0) + 1;
    if (got > state.order.needs[id]) return;
    state.order.got[id] = got;
    const done = Object.keys(state.order.needs).every((k) => (state.order.got[k] || 0) >= state.order.needs[k]);
    if (done) {
      const bonus = state.order.bonus;
      state.coins += bonus; state.totalEarned += bonus;
      state.score = state.totalEarned + state.totalHarvested * 10;
      state.ordersDone += 1;
      popup(640, 150, `Order complete! +${bonus} coins`, '#ffd23f');
      say(`Order complete! +${bonus} bonus coins. A new order is on the board.`);
      makeOrder();
      return EVENT_ORDER;
    }
    return 0;
  }

  function plotAt(x, y) {
    for (const p of plots) {
      if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) return p;
    }
    return null;
  }

  function burst(x, y, color, n) {
    for (let i = 0; i < n; i += 1) {
      const a = random() * Math.PI * 2;
      const s = 30 + random() * 90;
      state.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.5 + random() * 0.5, maxLife: 1, color, size: 2 + random() * 3 });
    }
    if (state.particles.length > 400) state.particles.splice(0, state.particles.length - 400);
  }

  function popup(x, y, text, color) {
    state.popups.push({ x, y, text, color, life: 1.4 });
    if (state.popups.length > 20) state.popups.shift();
  }

  function say(text) { state.message = text; state.messageTime = 5; }

  function seasonBonus(cropId) {
    return CROPS[cropId].seasons.includes(season()) ? 1.35 : 0.7;
  }

  function applyTool(x, y) {
    const p = plotAt(x, y);
    if (!p) return 0;
    const cx = p.x + p.w / 2; const cy = p.y + p.h / 2;
    if (state.tool === TOOL_SEED) {
      if (p.crop) { say('That bed is planted. Water it (Q) or harvest when ripe.'); return 0; }
      const id = state.seedChoice;
      if (state.seeds[id] <= 0) { say(`No ${CROPS[id].name} seeds — press B to buy more.`); return 0; }
      state.seeds[id] -= 1;
      p.crop = id; p.growth = 0.02; p.wateredToday = false; p.dryDays = 0; p.wilted = false;
      burst(cx, cy, '#8a6a3f', 8);
      popup(cx, cy - 20, `${CROPS[id].name} planted`, '#f4ffe9');
      say(`${CROPS[id].name} planted — water it today (Q, then click).`);
      return EVENT_PLANT;
    }
    if (state.tool === TOOL_WATER) {
      if (state.water < WATER.perPlot) { say('Watering can is empty — stand by the well (left) to refill.'); return 0; }
      state.water -= WATER.perPlot;
      p.wateredToday = true; p.sparkle = 1;
      state.player.watering = 0.7;
      burst(cx, cy - 10, '#4fc3f7', 14);
      popup(cx, cy - 24, 'Watered', '#4fc3f7');
      return EVENT_WATER;
    }
    // harvest tool (also the default click on a ripe crop)
    if (p.crop && stageOf(p) === 3) {
      const id = p.crop;
      const bonus = seasonBonus(id);
      const value = Math.round(CROPS[id].sellPrice * bonus);
      state.harvest[id] += 1;
      state.totalHarvested += 1;
      p.crop = null; p.growth = 0; p.wateredToday = false; p.dryDays = 0;
      burst(cx, cy, CROPS[id].color, 16);
      popup(cx, cy - 26, `+1 ${CROPS[id].name}`, CROPS[id].color);
      say(`Harvested ${CROPS[id].name}! Press B to sell the basket.`);
      void value;
      const orderEvent = orderProgress(id) || 0;
      return EVENT_HARVEST | orderEvent;
    }
    if (p.crop && p.wilted) {
      p.crop = null; p.growth = 0; p.wilted = false; p.dryDays = 0; p.wateredToday = false;
      popup(cx, cy - 20, 'Cleared', '#b8d8ae');
      say('Cleared the wilted crop. Plant something new.');
      return EVENT_HARVEST;
    }
    if (p.crop) { say('Not ripe yet — keep it watered and wait for tomorrow.'); return 0; }
    say('Empty bed — choose a seed (1-6) and click to plant.');
    return 0;
  }

  function sellAll() {
    let total = 0; let count = 0;
    for (const id of CROP_IDS) {
      const n = state.harvest[id];
      if (n > 0) { total += n * Math.round(CROPS[id].sellPrice * seasonBonus(id)); count += n; state.harvest[id] = 0; }
    }
    if (count === 0) { say('Basket is empty — harvest ripe crops first.'); return 0; }
    state.coins += total; state.totalEarned += total;
    state.score = state.totalEarned + state.totalHarvested * 10;
    say(`Sold ${count} crops for ${total} coins!`);
    popup(640, 120, `+${total} coins`, '#ffd23f');
    return EVENT_SELL;
  }

  function buySeed(id) {
    const price = CROPS[id].seedPrice;
    if (state.coins < price) { say(`Need ${price} coins for ${CROPS[id].name} seeds.`); return 0; }
    state.coins -= price; state.seeds[id] += 1;
    say(`Bought 1 ${CROPS[id].name} seed for ${price} coins.`);
    return EVENT_BUY;
  }

  function endDay() {
    let events = EVENT_DAY;
    let grew = 0; let wiltedNow = 0; let ready = 0;
    const raining = state.weather === 'Rainy';
    for (const p of plots) {
      if (!p.crop || p.wilted) { p.wateredToday = false; continue; }
      const watered = p.wateredToday || raining;
      if (watered) {
        const before = p.growth;
        p.growth = Math.min(1, p.growth + (1 / CROPS[p.crop].days) * (seasonBonus(p.crop) > 1 ? 1.15 : 0.85));
        p.dryDays = 0;
        if (p.growth > before) grew += 1;
        if (p.growth >= 1) ready += 1;
      } else {
        p.dryDays += 1;
        if (p.dryDays >= 2) { p.wilted = true; wiltedNow += 1; events |= EVENT_WILT; }
      }
      p.wateredToday = false; p.sparkle = 0;
    }
    state.daySummary = { grew, ready, wilted: wiltedNow, weather: state.weather, day: state.day, season: season() };
    state.day += 1; state.dayTime = 0;
    if (state.day > DAYS_PER_SEASON) {
      state.day = 1; state.seasonIdx += 1;
      if (state.seasonIdx >= SEASONS.length) {
        state.seasonOver = true;
        state.score = state.totalEarned + state.totalHarvested * 10 + state.coins;
        return events;
      }
    }
    state.weather = pick(random, WEATHERS);
    if (state.weather === 'Rainy') say('Rain today — every bed gets watered for free!');
    else if (ready > 0) say(`New day! ${ready} crop(s) ripe — click them with the basket (E).`);
    else say(`Day ${state.day} of ${season()}. Water your crops!`);
    return events;
  }

  function step(dt, move, pointer) {
    let events = 0;
    const pl = state.player;
    pl.vx = move.x * PLAYER.speed; pl.vy = move.y * PLAYER.speed;
    pl.x = Math.min(1240, Math.max(40, pl.x + pl.vx * dt));
    pl.y = Math.min(640, Math.max(120, pl.y + pl.vy * dt));
    if (move.x !== 0) pl.facing = move.x > 0 ? 1 : -1;
    if (move.x !== 0 || move.y !== 0) pl.walkPhase += dt * 10;
    if (pl.watering > 0) pl.watering = Math.max(0, pl.watering - dt);

    // Refill at the well (left edge).
    if (pl.x < 150 && pl.y > 250 && pl.y < 480 && state.water < WATER.max) {
      state.water = Math.min(WATER.max, state.water + WATER.refillRate * dt);
    }

    if (pointer && pointer.clicked) events |= applyTool(pointer.x, pointer.y);

    // Particles + popups.
    for (let i = state.particles.length - 1; i >= 0; i -= 1) {
      const pt = state.particles[i];
      pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 160 * dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.popups.length - 1; i >= 0; i -= 1) {
      const pp = state.popups[i];
      pp.life -= dt; pp.y -= 22 * dt;
      if (pp.life <= 0) state.popups.splice(i, 1);
    }
    for (const p of plots) if (p.sparkle > 0) p.sparkle = Math.max(0, p.sparkle - dt * 0.6);

    if (state.messageTime > 0) state.messageTime -= dt;

    if (!state.seasonOver) {
      state.dayTime += dt;
      if (state.dayTime >= DAY_SECONDS) events |= endDay();
    }
    return events;
  }

  reset();
  return { state, reset, step, plotAt, sellAll, buySeed, endDay, season, applyTool };
}
