// Screenshot scenes for Sunpatch Garden: staged real game states.
// cover = lush mid-season garden with every growth stage visible,
// title = title panel, watering = can in hand mid-pour, harvest = ripe + basket.

import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { TOOL_HARVEST, TOOL_SEED, TOOL_WATER } from './world.js';

function setPlot(plot, crop, growth, watered) {
  plot.crop = crop; plot.growth = growth; plot.wateredToday = !!watered;
  plot.dryDays = 0; plot.wilted = false; plot.sparkle = 0;
}

function lushGarden(state) {
  const p = state.plots;
  // Row 0: carrots across stages + strawberries
  setPlot(p[0], 'carrot', 0.05, true);
  setPlot(p[1], 'carrot', 0.35, true);
  setPlot(p[2], 'carrot', 0.7, false);
  setPlot(p[3], 'carrot', 1, true);
  setPlot(p[4], 'strawberry', 0.5, true);
  setPlot(p[5], 'strawberry', 1, true);
  // Row 1: tomatoes + corn
  setPlot(p[6], 'tomato', 0.1, false);
  setPlot(p[7], 'tomato', 0.45, true);
  setPlot(p[8], 'tomato', 0.8, true);
  setPlot(p[9], 'tomato', 1, false);
  setPlot(p[10], 'corn', 0.6, true);
  setPlot(p[11], 'corn', 0.25, false);
  // Row 2: mix + one wilted + empty
  setPlot(p[12], 'sunflower', 0.65, true);
  setPlot(p[13], 'pumpkin', 1, true);
  setPlot(p[14], 'strawberry', 0.3, false);
  setPlot(p[15], 'corn', 1, true);
  p[16].crop = 'carrot'; p[16].growth = 0.4; p[16].wilted = true; p[16].dryDays = 2;
  p[17].crop = null; p[17].growth = 0;
  // Row 3: fresh plantings
  setPlot(p[18], 'carrot', 0.08, true);
  setPlot(p[19], 'sunflower', 0.15, false);
  setPlot(p[20], 'tomato', 0.55, true);
  setPlot(p[21], 'pumpkin', 0.85, true);
  setPlot(p[22], 'corn', 0.9, true);
  setPlot(p[23], 'sunflower', 1, false);
  state.seasonIdx = 1; state.day = 12; state.dayTime = 45;
  state.weather = 'Sunny';
  state.coins = 214;
  state.seeds = { carrot: 4, tomato: 2, sunflower: 5, pumpkin: 1, strawberry: 3, corn: 2 };
  state.harvest = { carrot: 3, tomato: 2, sunflower: 1, pumpkin: 0, strawberry: 2, corn: 1 };
  state.totalHarvested = 9; state.totalEarned = 286;
  state.water = 68;
  state.order = { needs: { tomato: 3, strawberry: 2 }, got: { tomato: 2, strawberry: 1 }, bonus: 120 };
  state.ordersDone = 2;
  state.message = 'Summer Day 12 — tomatoes are RIPE! Click them with the basket (E).';
  state.messageTime = 99;
}

export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  if (name === 'title') {
    lushGarden(state);
    state.tool = TOOL_SEED; state.seedChoice = 'carrot';
    state.player.x = 640; state.player.y = 600; state.player.facing = 1;
    return { screen: SCREEN_TITLE, best: 1240 };
  }
  if (name === 'watering') {
    lushGarden(state);
    state.tool = TOOL_WATER;
    state.player.x = 470; state.player.y = 430; state.player.facing = 1; state.player.watering = 0.6;
    state.plots[8].sparkle = 0.7; state.plots[8].wateredToday = true;
    state.message = 'Watering tomatoes — wet soil grows overnight. Refill at the well!';
    state.messageTime = 99;
    return { screen: SCREEN_PLAY, best: 1240 };
  }
  if (name === 'harvest') {
    lushGarden(state);
    state.tool = TOOL_HARVEST;
    state.player.x = 820; state.player.y = 430; state.player.facing = -1;
    state.harvest = { carrot: 5, tomato: 4, sunflower: 3, pumpkin: 2, strawberry: 3, corn: 2 };
    state.coins = 342; state.totalHarvested = 17;
    state.order = { needs: { tomato: 3, strawberry: 2 }, got: { tomato: 3, strawberry: 1 }, bonus: 120 };
    state.message = 'Basket full! One more strawberry completes the order (+120c).';
    state.messageTime = 99;
    return { screen: SCREEN_PLAY, best: 1240 };
  }
  if (name === 'over') {
    lushGarden(state);
    state.seasonOver = true; state.score = 1480; state.totalEarned = 940; state.totalHarvested = 31; state.coins = 230;
    state.daySummary = { grew: 12, ready: 5, wilted: 1, weather: 'Sunny', day: 28, season: 'Autumn' };
    return { screen: SCREEN_OVER, best: 1480 };
  }
  // cover (default): the hero garden shot
  lushGarden(state);
  state.tool = TOOL_WATER;
  state.player.x = 560; state.player.y = 460; state.player.facing = 1; state.player.watering = 0.5;
  state.plots[14].sparkle = 0.6;
  return { screen: SCREEN_PLAY, best: 1240 };
}
