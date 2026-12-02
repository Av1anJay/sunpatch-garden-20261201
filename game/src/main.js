// Sunpatch Garden boot + loop. ?shot=cover|title|watering|harvest stages scenes.

import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_BUY, EVENT_DAY, EVENT_HARVEST, EVENT_ORDER, EVENT_PLANT, EVENT_SELL, EVENT_WATER, EVENT_WILT, TOOL_HARVEST, TOOL_SEED, TOOL_WATER } from './world.js';
import { ACTION_CONFIRM, ACTION_HARVEST_TOOL, ACTION_MUTE, ACTION_NEXTDAY, ACTION_PAUSE, ACTION_SEED_1, ACTION_SEED_2, ACTION_SEED_3, ACTION_SEED_4, ACTION_SEED_5, ACTION_SEED_6, ACTION_SHOP, ACTION_WATER_TOOL, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_SHOP, SCREEN_TITLE } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; }
}
function saveBest(v) {
  try { window.localStorage.setItem(BEST_KEY, String(v)); } catch { /* private mode */ }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, null);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(m) { status.textContent = m; }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    audio.unlock(); audio.startMusic();
    announce('Spring Day 1. Plant seeds with keys 1 to 6 and click a bed.');
  }

  function endSeason() {
    screen = SCREEN_OVER;
    if (world.state.score > best) { best = world.state.score; saveBest(best); }
    audio.over();
    announce(`Season complete. Score ${world.state.score}.`);
  }

  function handleActions() {
    const a = input.takeActions();
    const st = world.state;
    if (a & ACTION_MUTE) { audio.unlock(); announce(audio.toggleMute() ? 'Muted.' : 'Sound on.'); }
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      if (a & ACTION_CONFIRM) startGame();
      return;
    }
    if (a & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); return; }
      if (screen === SCREEN_PAUSED) { screen = SCREEN_PLAY; announce('Playing.'); return; }
      if (screen === SCREEN_SHOP) { screen = SCREEN_PLAY; return; }
    }
    if (screen === SCREEN_PAUSED) return;
    if (a & ACTION_SHOP) { screen = screen === SCREEN_SHOP ? SCREEN_PLAY : SCREEN_SHOP; return; }
    if (screen === SCREEN_SHOP) {
      if (a & ACTION_SEED_1) { if (world.buySeed('carrot') & EVENT_BUY) audio.buy(); }
      if (a & ACTION_SEED_2) { if (world.buySeed('tomato') & EVENT_BUY) audio.buy(); }
      if (a & ACTION_SEED_3) { if (world.buySeed('sunflower') & EVENT_BUY) audio.buy(); }
      if (a & ACTION_SEED_4) { if (world.buySeed('pumpkin') & EVENT_BUY) audio.buy(); }
      if (a & ACTION_SEED_5) { if (world.buySeed('strawberry') & EVENT_BUY) audio.buy(); }
      if (a & ACTION_SEED_6) { if (world.buySeed('corn') & EVENT_BUY) audio.buy(); }
      if (a & ACTION_CONFIRM) { if (world.sellAll() & EVENT_SELL) audio.coin(); }
      return;
    }
    // Play screen tool selection
    if (a & ACTION_SEED_1) { st.tool = TOOL_SEED; st.seedChoice = 'carrot'; }
    if (a & ACTION_SEED_2) { st.tool = TOOL_SEED; st.seedChoice = 'tomato'; }
    if (a & ACTION_SEED_3) { st.tool = TOOL_SEED; st.seedChoice = 'sunflower'; }
    if (a & ACTION_SEED_4) { st.tool = TOOL_SEED; st.seedChoice = 'pumpkin'; }
    if (a & ACTION_SEED_5) { st.tool = TOOL_SEED; st.seedChoice = 'strawberry'; }
    if (a & ACTION_SEED_6) { st.tool = TOOL_SEED; st.seedChoice = 'corn'; }
    if (a & ACTION_WATER_TOOL) st.tool = TOOL_WATER;
    if (a & ACTION_HARVEST_TOOL) st.tool = TOOL_HARVEST;
    if (a & ACTION_NEXTDAY) {
      const ev = world.endDay();
      if (ev & EVENT_DAY) audio.day();
      if (ev & EVENT_WILT) audio.wilt();
      if (st.seasonOver) endSeason();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    const ptr = input.pointer();
    const wptr = renderer.toWorld(ptr.x, ptr.y);
    const clicked = input.takeClick();
    let hover = null;
    if (screen === SCREEN_PLAY) {
      hover = world.plotAt(wptr.x, wptr.y);
      while (accumulator >= STEP) {
        const events = world.step(STEP, input.moveVector(), { x: wptr.x, y: wptr.y, clicked });
        if (events & EVENT_PLANT) audio.plant();
        if (events & EVENT_WATER) audio.water();
        if (events & EVENT_HARVEST) audio.harvest();
        if (events & EVENT_ORDER) audio.coin();
        if (events & EVENT_DAY) audio.day();
        if (events & EVENT_WILT) audio.wilt();
        if (world.state.seasonOver) { endSeason(); break; }
        accumulator -= STEP;
        // Only the first step consumes the click.
        if (clicked) break;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best, hover);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); }
  });

  announce('Sunpatch Garden. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
