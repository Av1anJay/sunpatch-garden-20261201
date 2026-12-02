// Sunpatch Garden tuning: every number and colour in one place.
// Fixed 1280x720 logical garden; renderer scales to window.

export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;

export const GARDEN = {
  cols: 6, rows: 4,
  originX: 190, originY: 150,
  cellW: 150, cellH: 108,
  gapX: 14, gapY: 14,
};

export const PLAYER = { radius: 20, speed: 280 };
export const WATER = { max: 100, perPlot: 12, refillRate: 40 };

export const CROPS = {
  carrot:    { name: 'Carrot',    key: '1', days: 3, seedPrice: 8,  sellPrice: 22, seasons: ['Spring', 'Summer'], color: '#ff8c42', leaf: '#3fae4a' },
  tomato:    { name: 'Tomato',    key: '2', days: 5, seedPrice: 14, sellPrice: 48, seasons: ['Summer'],           color: '#e8443a', leaf: '#2f8f3e' },
  sunflower: { name: 'Sunflower', key: '3', days: 4, seedPrice: 12, sellPrice: 40, seasons: ['Spring', 'Summer'], color: '#ffd23f', leaf: '#4caf50' },
  pumpkin:   { name: 'Pumpkin',   key: '4', days: 7, seedPrice: 20, sellPrice: 90, seasons: ['Autumn', 'Summer'], color: '#f07d1a', leaf: '#357a38' },
  strawberry:{ name: 'Strawberry',key: '5', days: 4, seedPrice: 16, sellPrice: 55, seasons: ['Spring'],           color: '#e83e6b', leaf: '#43a047' },
  corn:      { name: 'Corn',      key: '6', days: 6, seedPrice: 18, sellPrice: 70, seasons: ['Summer', 'Autumn'], color: '#f7c948', leaf: '#558b2f' },
};
export const CROP_IDS = ['carrot', 'tomato', 'sunflower', 'pumpkin', 'strawberry', 'corn'];

export const SEASONS = ['Spring', 'Summer', 'Autumn'];
export const DAYS_PER_SEASON = 28;
export const DAY_SECONDS = 150;

export const WEATHERS = ['Sunny', 'Cloudy', 'Rainy'];

export const PALETTE = {
  backdrop: '#1e3a24',
  grass: '#5da85f', grassDark: '#4c9950', path: '#d9c48f',
  soilDry: '#b08954', soilWet: '#6f4f2e', soilEdge: '#8a6a3f',
  wood: '#9c6b3c', woodDark: '#7a5228',
  panel: 'rgba(24,44,28,0.92)', panelEdge: '#8fd18a',
  text: '#f4ffe9', muted: '#b8d8ae', gold: '#ffd23f', water: '#4fc3f7',
  canBody: '#3f9be0', canTrim: '#2b6ea8',
  hat: '#f2d16b', shirt: '#e86a5e', skin: '#f2c49b', pants: '#4a6fa5',
  springTint: '#a8e063', summerTint: '#ffd23f', autumnTint: '#ff9a3c',
  danger: '#ff6b5e', good: '#7dff9a',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const BEST_KEY = 'sunpatch-garden.best';
