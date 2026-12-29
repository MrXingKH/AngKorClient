const ICO = {
  play: '<rect x="2" y="7" width="20" height="11" rx="4"/><path d="M7 10v5M4.5 12.5h5"/><circle cx="15.5" cy="11.5" r=".7"/><circle cx="18" cy="14" r=".7"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7.5" stroke-dasharray="3.2 2.65"/>',
  rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
  cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>', upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
  arrowsH: '<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>', arrowsV: '<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  hdd: '<rect x="3" y="13" width="18" height="7" rx="2"/><path d="M3 13l3-8h12l3 8M7 16.5h.01"/>',
  coffee: '<path d="M4 9h13v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM17 11h1.5a2.5 2.5 0 0 1 0 5H17M7 3v3M11 3v3M15 3v3"/>',
  file: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>', terminal: '<path d="M4 6l6 6-6 6M12 19h8"/>',
  warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  search: '<circle cx="11" cy="11" r="7.5"/><path d="m20 20-4.2-4.2"/>', eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/>', refresh: '<path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M5.64 5.64A9 9 0 0 1 20 12"/><path d="M18.36 18.36A9 9 0 0 1 4 12"/>',
  close: '<path d="M5 5l14 14M19 5L5 19"/>', check: '<path d="M4 12l5 5L20 6"/>', save: '<path d="M5 3h12l4 4v14H3V3z"/><path d="M7 3v6h10V3M7 21v-8h10v8"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  square: '<rect x="5" y="5" width="14" height="14" rx="1.5"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  rows: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  puzzle: '<path d="M10 4a2 2 0 1 1 4 0v1h4v4h1a2 2 0 1 1 0 4h-1v5h-5v-1a2 2 0 1 0-4 0v1H4v-5h1a2 2 0 1 0 0-4H4V5h6z"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-9 9"/>',
  sparkles: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
  box: '<path d="M12 3l9 4.5v9L12 21l-9-4.5v-9zM3 7.5l9 4.5 9-4.5M12 12v9"/>',
  chevD: '<path d="M6 9l6 6 6-6"/>', chevU: '<path d="M6 15l6-6 6 6"/>', chevR: '<path d="M9 6l6 6-6 6"/>', chevL: '<path d="M15 6l-6 6 6 6"/>',
  tri: '<path d="M7 4l13 8-13 8z"/>', dots: '<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>',
  msg: '<path d="M4 5h16v11H9l-5 4z"/>',
  discord: '<path fill="currentColor" stroke="none" d="M19.7 5.3A16 16 0 0 0 15.8 4l-.5 1a14 14 0 0 1 3.3 1.6A13 13 0 0 0 4 6.6 14 14 0 0 1 7.3 5l-.5-1A16 16 0 0 0 3 5.3C.6 8.8 0 12.2.3 15.7a16 16 0 0 0 4.8 2.4l1-1.6-1.5-.8.4-.3a11 11 0 0 0 14 0l.4.3-1.5.8 1 1.6a16 16 0 0 0 4.8-2.4c.4-4.1-.7-7.5-3-10.4ZM8.5 13.8c-.9 0-1.6-.8-1.6-1.8s.7-1.8 1.6-1.8 1.6.8 1.6 1.8-.7 1.8-1.6 1.8Zm7 0c-.9 0-1.6-.8-1.6-1.8s.7-1.8 1.6-1.8 1.6.8 1.6 1.8-.7 1.8-1.6 1.8Z"/>',
  cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.5 12h11L21 7H6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c2.5.5 4 2.3 4 5.5"/>',
  userPlus: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M19 8v6M16 11h6"/>',
  logout: '<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', rotate: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  gold: '<path d="M12 2l3 7 7 .8-5.2 4.7 1.6 7.2L12 18l-6.4 3.7 1.6-7.2L2 9.8 9 9z"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/>',
  lotus: '<path d="M12 20C3 18 4 11 8 10c1 4 2 6 4 7 1-4 3-7 3-11 5 4 5 10-3 14z"/><path d="M12 19c-5-5-4-10 0-14 4 4 5 9 0 14zM4 21h16"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"/>',
  moon: '<path d="M20 15.4A8.5 8.5 0 0 1 8.6 4 8.5 8.5 0 1 0 20 15.4z"/><path d="m17 4 .8 1.8L20 6.5l-2.2.7L17 9l-.8-1.8-2.2-.7 2.2-.7z"/>',
  leaf: '<path d="M20 4C10 4 4 8 4 15a5 5 0 0 0 5 5c7 0 11-6 11-16z"/><path d="M4 20c4-5 8-8 13-11"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8z"/><circle cx="12" cy="12" r="1"/>',
  mountain: '<path d="m2 19 7-11 4 6 3-4 6 9z"/><path d="m7 11 2 2 2-1M14 12l2 2 2-1"/>',
  wave: '<path d="M2 15c3-4 5-4 8 0s5 4 8 0 5-4 6-2M2 20c3-4 5-4 8 0s5 4 8 0 5-4 6-2"/>',
  lantern: '<path d="M9 5h6M12 5V3M7 8h10l-1 11H8zM9 11h6M9 15h6M12 19v3M9 22h6"/>',
  butterfly: '<path d="M12 12C8 3 3 5 4 10c1 3 4 4 8 3-7 1-8 7-4 8 3 1 4-3 4-7M12 12c4-9 9-7 8-2-1 3-4 4-8 3 7 1 8 7 4 8-3 1-4-3-4-7M12 7V5"/>',
  feather: '<path d="M20 4C12 4 6 10 5 20c10-1 16-7 16-16zM4 21l11-11M9 16l-1-4M13 12l4-1"/>',
  bird: '<path d="M3 16c5-1 7-5 9-9 3 3 5 4 9 4-2 6-7 10-14 9zM3 16l-1-4 5 2M14 14h.01"/>',
  shell: '<path d="M4 19a8 8 0 0 1 16 0zM12 19v-8M7 19l2-7M17 19l-2-7M4 20h16"/>',
  sprout: '<path d="M12 21v-9M12 14C4 14 4 8 5 5c5 0 8 3 7 9M12 11c0-6 4-9 8-8 1 5-2 8-8 8M5 21h14"/>',
  river: '<path d="M4 3c8 5-8 8 0 13s-3 6 0 8M12 3c8 5-8 8 0 13s-3 6 0 8M20 3c8 5-8 8 0 13s-3 6 0 8"/>',
  crown: '<path d="m3 8 5 4 4-7 4 7 5-4-2 12H5zM5 22h14"/>',
  crystal: '<path d="m8 3 8 0 6 7-10 11L2 10zM8 3l4 18M16 3l-4 18M2 10h20"/>',
  kite: '<path d="m12 2 9 10-9 8-9-8zM12 2v18M3 12h18M12 20l4 3-2 1 4 2"/>',
  cloud: '<path d="M7 18a5 5 0 0 1-.2-10A6 6 0 0 1 18 9a4.5 4.5 0 0 1 0 9zM8 21l-1 2M13 21l-1 2M18 21l-1 2"/>',
  firefly: '<ellipse cx="12" cy="13" rx="3" ry="5"/><path d="M9 11C4 5 2 10 8 14M15 11c5-6 7-1 1 3M12 18v3M9 5l-2-2M15 5l2-2"/>',
  flower: '<path d="M12 12c-6-8-10 0-2 2-8 2-4 10 2 2 2 8 10 4 2-2 8-2 4-10-2-2zM12 16v6M8 22h8"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15M6 16l3-3 3 1 4-6 3 1"/>',
  book: '<path d="M4 5a3 3 0 0 1 3-3h13v18H7a3 3 0 0 0-3 3zM4 5v18M8 6h8M8 10h7"/>',
  key: '<circle cx="8" cy="9" r="5"/><path d="m12 13 9 9M17 18l3-3M19 20l3-3"/>',
  boat: '<path d="M3 15h18l-3 6H7zM12 3v12M13 5l6 9h-6zM10 7l-4 7h4M5 23c2-2 4 2 7 0s5 2 7 0"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7 4c0 4 2 6 5 8-3 2-5 4-5 8M17 4c0 4-2 6-5 8 3 2 5 4 5 8M9 6h6M9 18h6"/>',
  drum: '<path d="M6 7h12l-1 14H7zM6 7c1-4 11-4 12 0-1 4-11 4-12 0zM8 12h8M8 17h8"/>',
  rainbow: '<path d="M3 19a9 9 0 0 1 18 0M7 19a5 5 0 0 1 10 0M2 21h4M18 21h4"/>',
  palm: '<path d="M12 22V10M12 10C5 10 3 6 3 4c5 0 8 2 9 6M12 10c3-7 7-7 10-6-1 4-4 6-10 6M12 9c-1-5 1-8 4-9 2 4 1 7-4 9M12 12c-5-4-9-3-11-1 3 4 7 5 11 1M7 22h10"/>',
  drop: '<path d="M12 2C9 8 5 12 5 16a7 7 0 0 0 14 0c0-4-4-8-7-14zM9 16c0-2 1-4 3-6"/>',
  mask: '<path d="M4 6c5-3 11-3 16 0v7c-1 5-5 8-8 9-3-1-7-4-8-9zM6 12c2-2 4-2 6 0-2 2-4 2-6 0zM12 12c2-2 4-2 6 0-2 2-4 2-6 0zM9 17h6"/>',
  bell: '<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>'
};
const ico = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24">${ICO[n] || ''}</svg>`;
const LOADERS = { vanilla: 'Vanilla', fabric: 'Fabric', neoforge: 'NeoForge', forge: 'Forge', quilt: 'Quilt' };
const PIC_COLORS = ['#d4af37,#b8860b', '#e5484d,#8a1c2b', '#3fd35e,#176b34', '#4aa8ff,#1f3fbf', '#c084fc,#6b21a8', '#ff8a4a,#b83d0c', '#2dd4bf,#0f766e', '#f472b6,#9d174d',
  '#ff3b76,#b81248', '#ff7a32,#c3420d', '#ffd34f,#d18b12', '#92e34b,#398c24', '#26bd70,#087044', '#24c5c6,#087c89', '#54b5ff,#245fc9', '#6758ff,#3828ad',
  ];
const ICON_TEXTURES = [
  { id: 'brick', name: 'Brick', background: 'repeating-linear-gradient(0deg,transparent 0 20px,#ffffff20 20px 22px),repeating-linear-gradient(90deg,transparent 0 38px,#0004 38px 40px),linear-gradient(135deg,#87594c,#57392f)' },
  { id: 'bamboo', name: 'Bamboo', background: 'repeating-linear-gradient(90deg,transparent 0 17px,#224b1c88 17px 20px),repeating-linear-gradient(0deg,transparent 0 35px,#d8d27b66 35px 38px),linear-gradient(90deg,#4c7729,#a6a044)' },
  { id: 'woven', name: 'Woven Gold', background: 'repeating-linear-gradient(0deg,transparent 0 15px,#fff2 15px 19px),repeating-linear-gradient(90deg,transparent 0 15px,#49381588 15px 19px),linear-gradient(135deg,#e1c36d,#9f772a)' },
  { id: 'dark-wood', name: 'Dark Oak', background: 'repeating-linear-gradient(0deg,transparent 0 20px,#0004 20px 22px),repeating-linear-gradient(90deg,#654525 0 36px,#825b32 36px 39px)' },
  { id: 'planks', name: 'Oak Planks', background: 'repeating-linear-gradient(0deg,transparent 0 19px,#fff2 19px 21px),repeating-linear-gradient(90deg,#a77b45 0 45px,#75512e 45px 48px)' },
  { id: 'striped-wood', name: 'Striped Wood', background: 'repeating-linear-gradient(0deg,#a87a42 0 6px,#684421 6px 9px)' },
  { id: 'birch', name: 'Birch Planks', background: 'repeating-linear-gradient(0deg,transparent 0 21px,#d5c8a8 21px 23px),repeating-linear-gradient(90deg,#d9c89f 0 42px,#b6a77f 42px 45px)' },
  { id: 'quartz', name: 'Quartz', background: 'repeating-linear-gradient(0deg,#ffffff22 0 2px,transparent 2px 24px),linear-gradient(135deg,#f3f0e2,#d6d2c3)' },
  { id: 'bookshelf', name: 'Bookshelf', background: 'repeating-linear-gradient(0deg,#704727 0 7px,#b88b53 7px 10px,#684223 10px 24px),repeating-linear-gradient(90deg,#c74442 0 8px,#315f7d 8px 15px,#d3ad49 15px 22px,#574080 22px 29px)' },
  { id: 'sandstone', name: 'Sandstone', background: 'repeating-linear-gradient(0deg,transparent 0 18px,#fff2 18px 20px),repeating-linear-gradient(90deg,transparent 0 38px,#9a7441 38px 40px),linear-gradient(135deg,#d6b77c,#a88954)' },
  { id: 'deepslate', name: 'Deepslate', background: 'repeating-linear-gradient(0deg,transparent 0 22px,#ffffff14 22px 24px),repeating-linear-gradient(90deg,transparent 0 38px,#0005 38px 40px),linear-gradient(135deg,#474652,#282832)' },
  { id: 'nether', name: 'Nether Bricks', background: 'repeating-linear-gradient(0deg,transparent 0 20px,#ff8a361c 20px 22px),repeating-linear-gradient(90deg,transparent 0 37px,#0005 37px 40px),linear-gradient(135deg,#9c351e,#5b211c)' },
  { id: 'iron', name: 'Iron Plates', background: 'radial-gradient(circle,#777 1px,transparent 2px) 0 0/14px 14px,linear-gradient(135deg,#d4d4d1,#85888a)' },
  { id: 'magma', name: 'Magma', background: 'repeating-linear-gradient(35deg,#f4a32b 0 8px,#b83a16 8px 13px,#6f1e20 13px 17px)' },
  { id: 'stone', name: 'Stone Bricks', background: 'repeating-linear-gradient(0deg,transparent 0 20px,#ffffff18 20px 22px),repeating-linear-gradient(90deg,transparent 0 38px,#0004 38px 40px),linear-gradient(135deg,#858581,#55565a)' },
  { id: 'moss', name: 'Mossy Stone', background: 'radial-gradient(circle at 30% 35%,#85a34a 0 3px,transparent 4px),radial-gradient(circle at 75% 70%,#667f38 0 4px,transparent 5px),repeating-linear-gradient(0deg,transparent 0 20px,#ffffff18 20px 22px),linear-gradient(135deg,#77786a,#434a3c)' },
  { id: 'copper', name: 'Copper', background: 'repeating-linear-gradient(0deg,transparent 0 20px,#ffffff24 20px 22px),repeating-linear-gradient(90deg,transparent 0 38px,#0003 38px 40px),linear-gradient(135deg,#c97742,#85503c)' },
  { id: 'prismarine', name: 'Prismarine', background: 'repeating-linear-gradient(0deg,transparent 0 20px,#ffffff22 20px 22px),repeating-linear-gradient(90deg,transparent 0 38px,#07585b88 38px 40px),linear-gradient(135deg,#4db4a0,#247477)' },
  { id: 'wool', name: 'Wool', background: 'radial-gradient(#ffffff25 1px,transparent 2px) 0 0/7px 7px,linear-gradient(135deg,#bd4b86,#743c6d)' },
  { id: 'emerald', name: 'Emerald', background: 'repeating-linear-gradient(45deg,#ffffff18 0 2px,transparent 2px 10px),linear-gradient(135deg,#51dc76,#13773c)' }
];
const ICON_SOLID_COLORS = ['#e5384f', '#f58220', '#f7c933', '#83d63e', '#16ae64', '#12b5b3', '#318fdf', '#514fe0', '#9d43e7', '#e4469b', '#5c6e8d', '#3d3b49', '#24242c'];
const CUSTOM_ICONS = [
  { id: 'sunrise', name: 'Sunrise', glyph: 'sun' }, { id: 'crescent', name: 'Crescent Moon', glyph: 'moon' },
  { id: 'lotus', name: 'Lotus', glyph: 'lotus' }, { id: 'compass-rose', name: 'Compass Rose', glyph: 'compass' },
  { id: 'star-map', name: 'Star Map', glyph: 'sparkles' }, { id: 'geode', name: 'Crystal', glyph: 'crystal' },
  { id: 'sprout', name: 'Sprout', glyph: 'sprout' }, { id: 'raincloud', name: 'Rain Cloud', glyph: 'cloud' },
  { id: 'breeze', name: 'Breeze', glyph: 'wave' }, { id: 'ember', name: 'Ember', glyph: 'gold' },
  { id: 'tide', name: 'Tide', glyph: 'river' }, { id: 'koi', name: 'Koi', glyph: 'drop' },
  { id: 'feather', name: 'Feather', glyph: 'feather' }, { id: 'songbird', name: 'Songbird', glyph: 'bird' },
  { id: 'tortoise', name: 'Tortoise', glyph: 'shield' }, { id: 'river-elephant', name: 'River Elephant', glyph: 'cloud' },
  { id: 'butterfly', name: 'Butterfly', glyph: 'butterfly' }, { id: 'shell', name: 'Seashell', glyph: 'shell' },
  { id: 'paper-lantern', name: 'Paper Lantern', glyph: 'lantern' }, { id: 'wayfarer-pouch', name: 'Wayfarer Pouch', glyph: 'folder' },
  { id: 'woven-bowl', name: 'Woven Bowl', glyph: 'box' }, { id: 'scroll', name: 'Scroll', glyph: 'file' },
  { id: 'field-journal', name: 'Field Journal', glyph: 'book' }, { id: 'sun-key', name: 'Sun Key', glyph: 'key' },
  { id: 'river-amulet', name: 'River Amulet', glyph: 'crystal' }, { id: 'wind-bell', name: 'Wind Bell', glyph: 'bell' },
  { id: 'sun-crown', name: 'Sun Crown', glyph: 'crown' }, { id: 'mountain-pass', name: 'Mountain Pass', glyph: 'mountain' },
  { id: 'aurora-portal', name: 'Aurora Portal', glyph: 'sparkles' }, { id: 'hourglass', name: 'Hourglass', glyph: 'hourglass' },
  { id: 'hand-drum', name: 'Hand Drum', glyph: 'drum' }, { id: 'paper-kite', name: 'Paper Kite', glyph: 'kite' },
  { id: 'snowflower', name: 'Snowflower', glyph: 'sparkles' }, { id: 'rainbow', name: 'Rainbow', glyph: 'rainbow' },
  { id: 'riverboat', name: 'River Boat', glyph: 'boat' }, { id: 'trail-map', name: 'Trail Map', glyph: 'map' },
  { id: 'river-stones', name: 'River Stones', glyph: 'drop' }, { id: 'firefly', name: 'Firefly', glyph: 'firefly' },
  { id: 'festival-mask', name: 'Festival Mask', glyph: 'mask' }, { id: 'tea-flower', name: 'Tea Flower', glyph: 'flower' },
  { id: 'cloud-orbit', name: 'Cloud Orbit', glyph: 'globe' }, { id: 'sun-palm', name: 'Palm Breeze', glyph: 'palm' },
  { id: 'dew-drop', name: 'Dew Drop', glyph: 'drop' }, { id: 'spiral-shell', name: 'Spiral Shell', glyph: 'shell' },
  { id: 'tea-vessel', name: 'Tea Vessel', glyph: 'coffee' }
];
const BUILD_ICON_NAMES = [
  'grass', 'backpack', 'beacon', 'blue-shark', 'bookshelf', 'brown-bear', 'cake', 'campfire',
  'cogwheel', 'command-block', 'cooking-pot', 'couch', 'crafting-table', 'creeper', 'enchanting-table',
  'ender-dragon', 'engine', 'furnace', 'gizmo', 'globe', 'grass-block', 'lantern', 'moobloom', 'orb',
  'oxygen-distributor', 'pancakes', 'pickaxe', 'poke-ball', 'redstone-block', 'sculk-sensor', 'skeleton',
  'skillet', 'slime-block', 'space-helmet', 'sticky-piston', 'sword', 'terminal', 'tiny-potato', 'tire',
  'tnt', 'wrench', 'zombie'
];
const BUILD_ICON_ENTRIES = BUILD_ICON_NAMES.map(name => ({
  id: `build-${name}`,
  name: name.split('-').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' '),
  src: name === 'grass' ? 'public/build-icons/grass.png' : `public/build-icons/mr/${name}.png`
}));
const ICON_CATALOG = [
  ...BUILD_ICON_ENTRIES.filter(icon => icon.id !== 'build-grass')
];
const ICON_BY_ID = new Map([...CUSTOM_ICONS, ...BUILD_ICON_ENTRIES].map(icon => [icon.id, icon]));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function setupTooltips() {
  const tooltip = document.createElement('div');
  tooltip.className = 'app-tooltip';
  tooltip.setAttribute('role', 'tooltip');
  document.body.appendChild(tooltip);

  let activeTarget = null;
  let showTimer = 0;
  let hideTimer = 0;

  const convertTitle = element => {
    if (!(element instanceof Element) || !element.hasAttribute('title')) return;
    const text = element.getAttribute('title');
    if (text) element.setAttribute('data-tooltip', text);
    element.removeAttribute('title');
  };
  const convertTree = node => {
    if (!(node instanceof Element)) return;
    convertTitle(node);
    node.querySelectorAll('[title]').forEach(convertTitle);
  };
  const observer = new MutationObserver(records => {
    records.forEach(record => {
      if (record.type === 'attributes') convertTitle(record.target);
      else record.addedNodes.forEach(convertTree);
    });
  });

  document.querySelectorAll('[title]').forEach(convertTitle);
  observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['title'] });

  const hide = () => {
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    activeTarget = null;
    tooltip.classList.remove('show');
  };
  const show = (target, delay) => {
    if (activeTarget === target) return;
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    activeTarget = target;
    showTimer = setTimeout(() => {
      if (!activeTarget || !activeTarget.isConnected) return hide();
      tooltip.textContent = activeTarget.dataset.tooltip || '';
      const rect = activeTarget.getBoundingClientRect();
      const tip = tooltip.getBoundingClientRect();
      const left = Math.max(8, Math.min(innerWidth - tip.width - 8, rect.left + (rect.width - tip.width) / 2));
      const below = rect.bottom + tip.height + 8 <= innerHeight;
      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${below ? rect.bottom + 8 : Math.max(8, rect.top - tip.height - 8)}px`;
      tooltip.classList.add('show');
    }, delay);
  };

  document.addEventListener('pointerover', event => {
    const target = event.target instanceof Element ? event.target.closest('[data-tooltip]') : null;
    if (target) show(target, 350);
  });
  document.addEventListener('pointerout', event => {
    const target = event.target instanceof Element ? event.target.closest('[data-tooltip]') : null;
    if (target && !target.contains(event.relatedTarget)) hideTimer = setTimeout(hide, 80);
  });
  document.addEventListener('focusin', event => {
    const target = event.target instanceof Element ? event.target.closest('[data-tooltip]') : null;
    if (target) show(target, 0);
  });
  document.addEventListener('focusout', event => {
    const target = event.target instanceof Element ? event.target.closest('[data-tooltip]') : null;
    if (target && !target.contains(event.relatedTarget)) hide();
  });
}
const T = {
  en: { play: 'PLAY', profiles: 'PROFILES', skins: 'SKINS', modpacks: 'MODPACKS', settings: 'SETTINGS', launch: 'LAUNCH GAME', yourAcc: 'YOUR ACCOUNTS', accounts: 'ACCOUNTS', manage: 'Manage accounts', add: 'Add Account', signout: 'Sign Out', lang: 'LANGUAGE', local: 'Local Account', ms: 'Microsoft Account', signin: 'Sign in', randomUsername: 'Random username', randomize: 'Randomize', randomHint: 'Khmer-inspired names use Minecraft-compatible letters.', username: 'Username', usernameHint: 'Minecraft Java usernames use 3-16 Latin letters, numbers, or underscores.', enterUsername: 'Enter username', addLocal: 'Add Local Account', dontOwnMinecraft: "Don't own Minecraft yet?", visitStore: 'Visit the official Minecraft store.', buyMinecraft: 'Buy Minecraft', signInMicrosoft: 'Sign in with Microsoft', usernameInvalid: 'Use 3-16 letters, numbers, or underscores.', usernameTaken: 'That username is already in use.', allNamesUsed: 'Could not find an unused suggestion.' },
  km: { play: 'លេង', profiles: 'ប្រូហ្វាល', skins: 'ស្គីន', modpacks: 'ម៉ូដផាក', settings: 'ការកំណត់', launch: 'ចាប់ផ្ដើមហ្គេម', yourAcc: 'គណនីរបស់អ្នក', accounts: 'គណនី', manage: 'គ្រប់គ្រងគណនី', add: 'បន្ថែមគណនី', signout: 'ចាកចេញ', lang: 'ភាសា', local: 'គណនីក្នុងម៉ាស៊ីន', ms: 'គណនី Microsoft', signin: 'ចូលគណនី', randomUsername: 'ឈ្មោះអ្នកប្រើចៃដន្យ', randomize: 'ចៃដន្យ', randomHint: 'ឈ្មោះបែបខ្មែរប្រើអក្សរដែល Minecraft គាំទ្រ។', username: 'ឈ្មោះអ្នកប្រើ', usernameHint: 'ឈ្មោះ Minecraft Java ត្រូវប្រើអក្សរឡាតាំង លេខ ឬ _ ចំនួន 3-16 តួ។', enterUsername: 'បញ្ចូលឈ្មោះអ្នកប្រើ', addLocal: 'បន្ថែមគណនីក្នុងម៉ាស៊ីន', dontOwnMinecraft: 'មិនទាន់មាន Minecraft មែនទេ?', visitStore: 'ចូលទៅហាង Minecraft ផ្លូវការ។', buyMinecraft: 'ទិញ Minecraft', signInMicrosoft: 'ចូលដោយ Microsoft', usernameInvalid: 'ប្រើអក្សរ លេខ ឬ _ ចំនួន 3-16 តួ។', usernameTaken: 'ឈ្មោះនេះមានអ្នកប្រើរួចហើយ។', allNamesUsed: 'រកឈ្មោះដែលមិនទាន់ប្រើមិនបានទេ។' }
};
const T_GAME_STARTING = { en: 'STARTING GAME...', km: 'កំពុងចាប់ផ្ដើម...' };
const App = {
  themes: {
    gold: { name: 'Classic Gold', o1: '#d9a323', o2: '#b9821c', rgb: '217,163,35' },
    red: { name: 'Crimson', o1: '#e5484d', o2: '#9f1d2a', rgb: '229,72,77' },
    blue: { name: 'Ocean Blue', o1: '#4aa8ff', o2: '#1f3fbf', rgb: '74,168,255' },
    green: { name: 'Emerald', o1: '#45d483', o2: '#176b34', rgb: '69,212,131' },
    purple: { name: 'Amethyst', o1: '#b879ff', o2: '#6b21a8', rgb: '184,121,255' },
    cyan: { name: 'Turquoise', o1: '#35d4d0', o2: '#0f766e', rgb: '53,212,208' },
    silver: { name: 'Silver', o1: '#cbd1dc', o2: '#747c8e', rgb: '203,209,220' }
  },
  pages: {}, cur: 'play', logs: [], onProgress: null, onClosed: null, cache: {},
  DEFAULTS: [
    { id: 'd-steve', name: 'Steve', user: 'MHF_Steve', model: 'classic' },
    { id: 'd-alex', name: 'Alex', user: 'MHF_Alex', model: 'slim' }
  ],
  S: Object.assign({ profiles: [], sel: 0, ram: 3, java: '', jvm: '', sockets: 6, full: false, w: 1280, h: 720, hide: false, hide3d: false,
    autostart: false, discordRichPresence: true, discordSetupName: false, discordTimePlayed: true, discordWebsite: true, discordJoin: true, motionBehavior: 'full', server: '', root: '', skins: [], skinSelByAccount: {}, skinIsolationVersion: 0, skinOverrides: {}, downloadHistory: [], skinSel: 'account', lang: 'en', skinMod: true, theme: 'gold', playBackgroundPreset: 'angkor', playBackgrounds: [], playBackgroundId: '' }, JSON.parse(localStorage.getItem('angkor') || '{}')),
  save() { localStorage.setItem('angkor', JSON.stringify(App.S)); },
  applyTheme(theme = App.S.theme) {
    const preset = App.themes[theme] || App.themes.gold;
    App.S.theme = preset === App.themes.gold && !App.themes[theme] ? 'gold' : theme;
    const channel = value => {
      const linear = Number(value) / 255;
      return linear <= 0.04045 ? linear / 12.92 : ((linear + 0.055) / 1.055) ** 2.4;
    };
    const luminance = preset.rgb.split(',').map(Number).reduce((sum, value, index) =>
      sum + channel(value) * [0.2126, 0.7152, 0.0722][index], 0);
    document.documentElement.style.setProperty('--o1', preset.o1);
    document.documentElement.style.setProperty('--o2', preset.o2);
    document.documentElement.style.setProperty('--accent-rgb', preset.rgb);
    document.documentElement.style.setProperty('--line', `rgba(${preset.rgb},.16)`);
    document.documentElement.style.setProperty('--accent-ink', luminance > 0.179 ? '#17140b' : '#f5f5f7');
    App._liveOutputTheme = { accent: preset.o1, secondary: preset.o2, rgb: preset.rgb, ink: luminance > 0.179 ? '#17140b' : '#f5f5f7' };
    if (typeof api !== 'undefined' && typeof api.updateLiveOutput === 'function')
      api.updateLiveOutput({ type: 'theme', theme: App._liveOutputTheme });
  },
  initAccountSkins() {
    const S = App.S, owns = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
    if (!Array.isArray(S.skins)) S.skins = [];
    if (!S.skinSelByAccount || typeof S.skinSelByAccount !== 'object' || Array.isArray(S.skinSelByAccount)) S.skinSelByAccount = {};
    if (S.skinIsolationVersion !== 1) {
      const owner = S.acc || null;
      S.skins.forEach(skin => { if (skin && typeof skin === 'object' && !owns(skin, 'accountId')) skin.accountId = owner; });
      if (owner && !owns(S.skinSelByAccount, owner)) S.skinSelByAccount[owner] = S.skinSel || 'account';
      S.skinIsolationVersion = 1;
    }
    if (S.acc) {
      if (!owns(S.skinSelByAccount, S.acc)) S.skinSelByAccount[S.acc] = 'account';
      S.skinSel = S.skinSelByAccount[S.acc] || 'account';
    }
  },
  selectAccount(id) {
    const S = App.S;
    if (!S.skinSelByAccount || typeof S.skinSelByAccount !== 'object') S.skinSelByAccount = {};
    if (S.acc) S.skinSelByAccount[S.acc] = S.skinSel || 'account';
    else if (id) {
      S.skins.forEach(skin => { if (skin.accountId == null) skin.accountId = id; });
      if (!Object.prototype.hasOwnProperty.call(S.skinSelByAccount, id)) S.skinSelByAccount[id] = S.skinSel || 'account';
    }
    S.acc = id;
    S.skinSel = id ? (S.skinSelByAccount[id] || 'account') : 'account';
  },
  setSkinSelection(id) {
    const S = App.S;
    S.skinSel = id;
    if (S.acc) {
      if (!S.skinSelByAccount || typeof S.skinSelByAccount !== 'object') S.skinSelByAccount = {};
      S.skinSelByAccount[S.acc] = id;
    }
  },
  t(k) { return (T[App.S.lang] || T.en)[k] || T.en[k]; },
  applyLang() { $$('[data-i]').forEach(e => e.textContent = App.t(e.dataset.i)); App.renderAcct(); },
  esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  picon(ic, s = 48) {
    ic = ic || { c: 0, g: 'box' };
    const colorIndex = Number.isInteger(ic.c) ? (ic.c % PIC_COLORS.length + PIC_COLORS.length) % PIC_COLORS.length : 0;
    const st = `width:${s}px;height:${s}px`;
    if (ic.img) return `<div class="pic pic-photo" style="${st}"><img src="${App.esc(ic.img)}" alt=""></div>`;
    const texture = ICON_TEXTURES.find(item => item.id === ic.texture);
    const hex = typeof ic.hex === 'string' && /^#[\da-f]{6}$/i.test(ic.hex) ? ic.hex : null;
    const background = ic.transparent ? 'transparent' : ic.texture === 'none' ? 'transparent' : texture ? texture.background : hex || `linear-gradient(135deg,${PIC_COLORS[colorIndex]})`;
    if (ic.none) return `<div class="pic pic-empty-symbol" style="${st};background:${background}"></div>`;
    const symbol = ICON_BY_ID.get(ic.customIcon);
    if (symbol && symbol.src) return `<div class="pic pic-asset" style="${st};background:${background}"><img src="${symbol.src}" alt="${App.esc(symbol.name)}"></div>`;
    if (symbol) return `<div class="pic pic-original" style="${st};background:${background}">${ico(symbol.glyph, 'custom-icon-svg')}</div>`;
    return `<div class="pic" style="${st};background:${background}">${ico(ic.g || 'box')}</div>`;
  },
  randomIcon() {
    const symbol = ICON_CATALOG[Math.floor(Math.random() * ICON_CATALOG.length)];
    return { c: Math.floor(Math.random() * PIC_COLORS.length), customIcon: symbol.id };
  },
  migrateMinecraftIcons() {
    const profiles = App.S.profiles;
    if (!Array.isArray(profiles)) return;
    let changed = false;
    profiles.forEach((profile, index) => {
      const icon = profile && profile.icon;
      if (!icon || typeof icon !== 'object' || !(icon.mcSrc || icon.mc || icon.mcAsset)) return;
      const oldId = String(icon.mcAsset || icon.mc || icon.mcSrc || index);
      let hash = 0;
      for (let i = 0; i < oldId.length; i++) hash = (hash * 31 + oldId.charCodeAt(i)) >>> 0;
      const color = Number.isInteger(icon.c) ? (icon.c % PIC_COLORS.length + PIC_COLORS.length) % PIC_COLORS.length : 0;
      profile.icon = { c: color, customIcon: CUSTOM_ICONS[hash % CUSTOM_ICONS.length].id };
      changed = true;
    });
    if (changed) App.save();
  },
  fmtDur(ms) { const m = Math.floor((ms || 0) / 60000); if (m < 1) return 'Less than a minute'; if (m < 60) return `${m} minute${m > 1 ? 's' : ''}`; const h = Math.floor(m / 60); return `${h} hour${h > 1 ? 's' : ''}`; },
  fmtAgo(ts) { if (!ts) return 'Never played'; const d = Math.floor((Date.now() - ts) / 864e5);
    return d < 1 ? 'Last played today' : d === 1 ? 'Last played yesterday' : d < 7 ? `Last played ${d} days ago` : d < 30 ? `Last played ${Math.floor(d / 7)} week${d >= 14 ? 's' : ''} ago` : 'Last played over a month ago'; },
  pager(cur, total) {
    if (total < 2) return '';
    const set = new Set([1, total, cur - 1, cur, cur + 1]);
    if (cur <= 3) { set.add(2); set.add(3); } if (cur >= total - 2) { set.add(total - 1); set.add(total - 2); }
    const arr = [...set].filter(n => n >= 1 && n <= total).sort((x, y) => x - y), out = [];
    arr.forEach((n, i) => { if (i && n - arr[i - 1] > 1) out.push('…'); out.push(n); });
    return (cur > 1 ? `<button data-pg="${cur - 1}">${ico('chevL')}</button>` : '') + out.map(v => v === '…' ? '<span style="color:var(--mut)">…</span>' : `<button data-pg="${v}" class="${v === cur ? 'on' : ''}">${v}</button>`).join('')
      + (cur < total ? `<button data-pg="${cur + 1}">${ico('chevR')}</button>` : '');
  },
  icons(root = document) { $$('[data-ico]', root).forEach(e => e.innerHTML = ico(e.dataset.ico)); },
  stagger(root = document) { $$('.pgrid>*,.sgrid>*,.cgrid>*,.row,.srv,.promo,.pcard,.vc,.sk-t,.mc,.served-entry,.played-entry,.cb-filter,.cp,.cth', root).forEach((e, i) => e.style.animation = `uiIn .32s cubic-bezier(.2,.75,.25,1) ${Math.min(i, 16) * 18}ms both`); },
  async go(p) {
    const view = $('#view');
    const underlay = $('.settings-underlay,.create-underlay', view)?.innerHTML || view.innerHTML;
    App.cur = p;
    document.body.classList.toggle('on-play', p === 'play');
    view.classList.toggle('settings-view', p === 'settings');
    view.classList.toggle('create-view', p === 'create');
    $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.p === (['create', 'content', 'instance', 'instance-settings'].includes(p) ? 'profiles' : p)));
    const page = await api.page(p);
    view.innerHTML = p === 'settings' && underlay
      ? `<div class="settings-underlay" aria-hidden="true" inert>${underlay}</div>${page}`
      : p === 'create' && underlay
        ? `<div class="create-underlay" aria-hidden="true" inert>${underlay}</div>${page}`
        : page;
    view.scrollTop = 0;
    App.icons(view); await App.pages[p](); App.refreshGame(); App.stagger(view);
  },
  acct() { return App.S.accounts.find(a => a.id === App.S.acc); },
  userName() { return App.acct()?.name || ''; },
  skinHead(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement('canvas'); canvas.width = canvas.height = 64;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(image, 8, 8, 8, 8, 0, 0, 64, 64);
        if (image.height !== 32) ctx.drawImage(image, 40, 8, 8, 8, 0, 0, 64, 64);
        resolve(canvas.toDataURL('image/png'));
      };
      image.onerror = () => reject(new Error('Could not decode the selected skin.'));
      image.src = src;
    });
  },
  renderAcct() {
    const account = App.acct(), n = account ? account.name : '';
    $('#acctName').textContent = n || App.t('signin');
    const im = $('#acctImg'); im.style.visibility = n ? 'visible' : 'hidden';
    const request = App._acctAvatarRequest = (App._acctAvatarRequest || 0) + 1;
    if (!account) { im.removeAttribute('src'); return; }
    im.src = `https://mc-heads.net/avatar/${encodeURIComponent(account.name)}/64`;
    App.activeSkin()
      .then(skin => {
        if (!skin || !skin.data) throw new Error('No selected skin texture.');
        return App.skinHead(skin.data);
      })
      .then(src => {
        if (request === App._acctAvatarRequest && App.acct()?.id === account.id) im.src = src;
      })
      .catch(error => {
        if (request !== App._acctAvatarRequest || App.acct()?.id !== account.id) return;
        console.warn('Could not render selected skin avatar:', error);
        im.src = `https://mc-heads.net/avatar/${encodeURIComponent(account.name)}/64`;
      });
  },
  toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(App._t); App._t = setTimeout(() => t.classList.remove('show'), 2600); },
  modal(html, cls = '') { const m = $('#modal'); m.innerHTML = `<div class="dlg ${cls}">${html}</div>`; m.classList.add('show'); App.icons(m); },
  close() { $('#modal').classList.remove('show'); },
  openIconEditor(icon, onSave) {
    let draft = { ...(icon || App.randomIcon()) }, uploadTarget = null;
    let backgroundTab = 'textures';
    const clamp = value => Math.max(0, Math.min(1, value));
    const hexToHsv = value => {
      const hex = /^#[\da-f]{6}$/i.test(value || '') ? value.slice(1) : 'e5384f';
      const r = parseInt(hex.slice(0, 2), 16) / 255, g = parseInt(hex.slice(2, 4), 16) / 255, b = parseInt(hex.slice(4, 6), 16) / 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min;
      let h = 0;
      if (delta) {
        if (max === r) h = 60 * (((g - b) / delta) % 6);
        else if (max === g) h = 60 * ((b - r) / delta + 2);
        else h = 60 * ((r - g) / delta + 4);
      }
      return { h: (h + 360) % 360, s: max ? delta / max : 0, v: max };
    };
    const hsvToHex = ({ h, s, v }) => {
      const f = n => {
        const k = (n + h / 60) % 6;
        return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
      };
      return '#' + [f(5), f(3), f(1)].map(channel => Math.round(channel * 255).toString(16).padStart(2, '0')).join('');
    };
    const close = () => { draft = null; uploadTarget = null; App.close(); };
    App.modal(`<div class="ie-head">
        <div class="ie-heading"><span class="ie-heading-icon">${ico('image')}</span><div><h3>SETUP ICON</h3><p>Pick a background and a symbol</p></div></div>
        <button type="button" class="ie-close" id="icon-close" aria-label="Close">${ico('close')}</button>
      </div>
      <div class="ie-layout">
        <aside class="ie-preview-panel">
          <div class="ie-preview-card"><div class="ie-preview" id="icon-preview"></div><button type="button" class="ie-upload" id="icon-upload" aria-label="Upload image" title="Upload image">${ico('upload')}</button></div>
          <button type="button" class="ie-randomize" id="icon-randomize">${ico('rotate')} Randomize</button>
          <small class="ie-error" id="icon-error" role="status"></small><input type="file" id="icon-file" accept="image/*" hidden>
        </aside>
        <section class="ie-options">
          <div class="ie-editor-scroll">
            <section class="ie-background-section">
              <div class="ie-section-head"><h4>BACKGROUND</h4><div class="ie-bg-tabs" role="tablist" aria-label="Background type">
                <button type="button" class="ie-bg-tab" data-bg-tab="textures" role="tab">TEXTURES</button>
                <button type="button" class="ie-bg-tab" data-bg-tab="colors" role="tab">COLORS</button>
                <button type="button" class="ie-bg-tab" data-bg-tab="custom" role="tab">CUSTOM</button>
              </div></div>
              <div id="icon-background-content"></div>
            </section>
            <section class="ie-symbol-section">
              <div class="ie-symbol-head"><h4>SYMBOL</h4>
                <button type="button" class="ie-search-toggle" id="icon-search-toggle" aria-label="Search symbols" aria-expanded="false">${ico('search')}</button>
                <input type="text" id="icon-search" placeholder="Search symbols..." autocomplete="off" hidden>
              </div>
              <div id="icon-symbols"></div>
            </section>
          </div>
        </section>
      </div>
      <div class="ie-footer"><div class="ie-hint"><span class="ie-hint-icon">i</span><span>Mix and match elements to create a custom icon.</span></div><div class="ie-footer-actions"><button type="button" class="btn" id="icon-cancel">${ico('chevL')} Back</button><button type="button" class="btn pri" id="icon-save">${ico('check')} Use icon</button></div></div>`, 'icon-editor');
    const renderPreview = () => {
      $('#icon-preview').innerHTML = `<div class="ie-preview-main">${App.picon(draft, 132)}</div><div class="ie-preview-sizes">${[38, 29, 21].map(size => App.picon(draft, size)).join('')}</div>`;
    };
    const renderBackground = () => {
      const content = $('#icon-background-content');
      $$('.ie-bg-tab').forEach(button => {
        const active = button.dataset.bgTab === backgroundTab;
        button.classList.toggle('on', active);
        button.setAttribute('aria-selected', String(active));
      });
      if (backgroundTab === 'textures') {
        const noneSelected = draft.texture === 'none';
        const disabled = draft.img ? 'disabled' : '';
        content.innerHTML = `<div class="ie-texture-grid">
          <button type="button" class="ie-bg-tile ie-no-bg${noneSelected ? ' on' : ''}" data-texture="" aria-label="No texture" title="No texture" ${disabled}><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="m6 6 12 12"/></svg></button>
          ${ICON_TEXTURES.map(texture => `<button type="button" class="ie-bg-tile${draft.texture === texture.id ? ' on' : ''}" data-texture="${texture.id}" aria-label="${texture.name}" title="${texture.name}" style="background:${texture.background}" ${disabled}></button>`).join('')}
        </div>`;
        $$('.ie-bg-tile', content).forEach(button => button.onclick = () => {
          if (draft.img) return;
          draft = { ...draft };
          draft.texture = button.dataset.texture || 'none';
          delete draft.hex;
          render();
        });
      } else if (backgroundTab === 'colors') {
        content.innerHTML = `<div class="ie-color-grid">${ICON_SOLID_COLORS.map((color, index) => `<button type="button" class="ie-solid-color${draft.hex === color ? ' on' : ''}" data-color="${color}" aria-label="Color ${index + 1}" title="${color}" style="background:${color}" ${draft.img ? 'disabled' : ''}></button>`).join('')}</div>`;
        $$('.ie-solid-color', content).forEach(button => button.onclick = () => {
          if (draft.img) return;
          draft = { ...draft, hex: button.dataset.color };
          delete draft.texture;
          render();
        });
      } else {
        const color = /^#[\da-f]{6}$/i.test(draft.hex || '') ? draft.hex : PIC_COLORS[(draft.c || 0) % PIC_COLORS.length].split(',')[0];
        content.innerHTML = `<div class="ie-custom-picker${draft.img ? ' is-disabled' : ''}">
          <div class="ie-sv-field" id="icon-sv-field" role="slider" tabindex="${draft.img ? '-1' : '0'}" aria-disabled="${Boolean(draft.img)}" aria-label="Custom color saturation and brightness"><span class="ie-picker-dot"></span></div>
          <div class="ie-custom-controls"><div class="ie-custom-swatch" id="icon-custom-swatch"></div>
            <input class="ie-hue-range" id="icon-hue" type="range" min="0" max="359" value="0" aria-label="Hue" ${draft.img ? 'disabled' : ''}>
            <label class="ie-hex-field">HEX <input type="text" id="icon-hex" maxlength="7" value="${color}" aria-label="Hex color" ${draft.img ? 'disabled' : ''}></label>
          </div>
        </div>`;
        const syncPicker = hsv => {
          const field = $('#icon-sv-field');
          field.style.setProperty('--picker-h', `${hsv.h}deg`);
          field.querySelector('.ie-picker-dot').style.left = `${hsv.s * 100}%`;
          field.querySelector('.ie-picker-dot').style.top = `${(1 - hsv.v) * 100}%`;
          $('#icon-hue').value = Math.round(hsv.h);
          $('#icon-custom-swatch').style.background = `hsl(${hsv.h} 100% 50%)`;
          $('#icon-hex').value = draft.hex || color;
        };
        const hsv = hexToHsv(color);
        syncPicker(hsv);
        const applyHex = value => {
          if (draft.img || !/^#[\da-f]{6}$/i.test(value)) return false;
          draft = { ...draft, hex: value.toLowerCase() };
          delete draft.texture;
          renderPreview();
          return true;
        };
        const field = $('#icon-sv-field');
        const selectColorAtPointer = event => {
          const rect = field.getBoundingClientRect();
          hsv.s = clamp((event.clientX - rect.left) / rect.width);
          hsv.v = 1 - clamp((event.clientY - rect.top) / rect.height);
          applyHex(hsvToHex(hsv));
          syncPicker(hsv);
        };
        field.onpointerdown = event => { field.setPointerCapture(event.pointerId); selectColorAtPointer(event); };
        field.onpointermove = event => { if (field.hasPointerCapture(event.pointerId)) selectColorAtPointer(event); };
        field.onkeydown = event => {
          if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
          event.preventDefault();
          hsv.s = clamp(hsv.s + (event.key === 'ArrowRight' ? .02 : event.key === 'ArrowLeft' ? -.02 : 0));
          hsv.v = clamp(hsv.v + (event.key === 'ArrowUp' ? .02 : event.key === 'ArrowDown' ? -.02 : 0));
          applyHex(hsvToHex(hsv));
          syncPicker(hsv);
        };
        $('#icon-hue').oninput = event => {
          hsv.h = Number(event.target.value);
          applyHex(hsvToHex(hsv));
          syncPicker(hsv);
        };
        $('#icon-hex').onchange = event => {
          const value = event.target.value.trim();
          if (applyHex(value)) Object.assign(hsv, hexToHsv(value));
          syncPicker(hsv);
        };
      }
    };
    const renderSymbols = () => {
      const query = $('#icon-search').value.trim().toLowerCase();
      const images = ICON_CATALOG.filter(entry => entry.src && entry.name.toLowerCase().includes(query));
      const renderTile = entry => {
        const tileIcon = { ...draft, customIcon: entry.id };
        delete tileIcon.img;
        delete tileIcon.none;
        tileIcon.transparent = true;
        return `<button type="button" class="ie-symbol-tile${draft.customIcon === entry.id ? ' on' : ''}" data-key="${entry.id}" aria-label="${App.esc(entry.name)}" title="${App.esc(entry.name)}">${App.picon(tileIcon, 56)}</button>`;
      };
      const noneIcon = { ...draft, none: true };
      delete noneIcon.img;
      const noneTile = `<button type="button" class="ie-symbol-tile ie-empty-symbol-tile${draft.none ? ' on' : ''}" data-key="none" aria-label="No symbol" title="No symbol">${App.picon(noneIcon, 56)}</button>`;
      const group = (title, content) => content ? `<h5 class="ie-group-title">${title}</h5><div class="ie-symbol-grid">${content}</div>` : '';
      $('#icon-symbols').innerHTML = query && !images.length
        ? '<div class="ie-empty">No matching symbols found.</div>'
        : group('BLOCKS', `${noneTile}${images.map(renderTile).join('')}`);
      $$('.ie-symbol-tile', $('#icon-symbols')).forEach(button => button.onclick = () => {
        if (button.dataset.key === 'none') {
          draft = { ...draft, none: true };
          delete draft.customIcon;
          delete draft.img;
        } else {
          draft = { ...draft, customIcon: button.dataset.key };
          delete draft.none;
          delete draft.img;
        }
        $('#icon-error').textContent = '';
        render();
      });
    };
    const render = () => {
      renderPreview();
      renderBackground();
      renderSymbols();
    };
    const failUpload = message => {
      if (uploadTarget && draft === uploadTarget && $('#icon-error')) $('#icon-error').textContent = message;
      else App.toast(message);
    };
    render();
    $$('.ie-bg-tab').forEach(button => button.onclick = () => { backgroundTab = button.dataset.bgTab; renderBackground(); });
    $('#icon-search-toggle').onclick = () => {
      const input = $('#icon-search'), expanded = !input.hidden;
      input.hidden = expanded;
      $('#icon-search-toggle').setAttribute('aria-expanded', String(!expanded));
      if (!expanded) input.focus();
      else { input.value = ''; renderSymbols(); }
    };
    $('#icon-search').oninput = () => { $('#icon-error').textContent = ''; renderSymbols(); };
    $('#icon-close').onclick = close;
    $('#icon-cancel').onclick = close;
    $('#icon-save').onclick = () => { onSave({ ...draft }); close(); };
    $('#icon-randomize').onclick = () => {
      const query = $('#icon-search').value.trim().toLowerCase(), colors = PIC_COLORS.map((_, i) => i).filter(i => i !== draft.c);
      const color = colors[Math.floor(Math.random() * colors.length)];
      const candidates = ICON_CATALOG.filter(item => item.name.toLowerCase().includes(query));
      if (!candidates.length) { $('#icon-error').textContent = 'No matching icons to randomize.'; return; }
      const choices = candidates.filter(item => item.id !== draft.customIcon), selected = (choices.length ? choices : candidates)[Math.floor(Math.random() * (choices.length || candidates.length))];
      draft = { c: color, customIcon: selected.id };
      $('#icon-error').textContent = '';
      render();
    };
    $('#icon-upload').onclick = () => {
      uploadTarget = draft;
      $('#icon-error').textContent = '';
      $('#icon-file').click();
    };
    $('#icon-file').onchange = event => {
      const file = event.target.files[0], target = uploadTarget; event.target.value = '';
      if (!file) return;
      const reader = new FileReader();
      reader.onerror = () => failUpload('Could not read this image.');
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => failUpload('This file is not a supported image.');
        image.onload = () => {
          const canvas = document.createElement('canvas'); canvas.width = canvas.height = 96;
          const context = canvas.getContext('2d');
          if (!context) { failUpload('Could not process this image.'); return; }
          const size = Math.min(image.width, image.height);
          context.drawImage(image, (image.width - size) / 2, (image.height - size) / 2, size, size, 0, 0, 96, 96);
          if (target && draft === target) { draft = { ...draft, img: canvas.toDataURL('image/png') }; uploadTarget = null; render(); $('#icon-error').textContent = ''; }
          else App.toast('The icon editor was closed before the image finished loading.');
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    };
  },
  async pickWorld(savesDir) {
    let worlds;
    try { worlds = (await api.listEntries(savesDir)).filter(item => item.dir); }
    catch (error) { App.toast('Could not list this profile’s worlds: ' + String(error.message || error)); return null; }
    if (!worlds.length) { App.toast('Create a world in this profile before installing a datapack.'); return null; }
    return new Promise(resolve => {
      App.modal(`<h3>Choose a world</h3><p class="note">Datapacks are installed into that world's datapacks folder.</p>
        <select id="world-choice" style="width:100%;margin-top:12px">${worlds.map(world => `<option value="${App.esc(world.name)}">${App.esc(world.name)}</option>`).join('')}</select>
        <div class="act" style="justify-content:flex-end;margin-top:16px"><button class="btn" id="world-cancel">Cancel</button><button class="btn pri" id="world-confirm">Choose world</button></div>`);
      $('#world-cancel').onclick = () => { App.close(); resolve(null); };
      $('#world-confirm').onclick = () => { const name = $('#world-choice').value; App.close(); resolve(name || null); };
    });
  },
  menu(html, el, right, width) {
    const p = $('#pop'); p.innerHTML = html; p.style.width = width ? width + 'px' : ''; p.style.display = 'block'; p.dataset.owner = el.id || '';
    const r = el.getBoundingClientRect();
    p.style.top = Math.min(r.bottom + 6, innerHeight - p.offsetHeight - 8) + 'px';
    p.style.left = Math.max(8, right ? r.right - p.offsetWidth : Math.min(r.left, innerWidth - p.offsetWidth - 8)) + 'px';
    return p;
  },
  hideMenu() { $('#pop').style.display = 'none'; },
  /* ---------- accounts ---------- */
  accMenu(anchor = $('#acct')) {
    const S = App.S;
    const p = App.menu(`<div class="h">${App.t('yourAcc')}</div>
      ${S.accounts.map(a => `<div class="ai ${a.id === S.acc ? 'on' : ''}" data-id="${a.id}"><img src="https://mc-heads.net/avatar/${encodeURIComponent(a.name)}/48" alt="${App.esc(a.name)} Minecraft avatar"><div><b>${App.esc(a.name)}</b><small>${a.type === 'microsoft' ? App.t('ms') : App.t('local')}</small></div>${a.id === S.acc ? '<i>' + ico('check') + '</i>' : ''}</div>`).join('')}
      <hr><div class="it" data-a="add">${ico('userPlus')} ${App.t('add')}</div>
      <hr><div class="h">${ico('globe')} ${App.t('lang')}</div><div class="lg"><button data-l="en" class="${S.lang === 'en' ? 'on' : ''}">US EN</button><button data-l="km" class="${S.lang === 'km' ? 'on' : ''}">KH ខ្មែរ</button></div>`, anchor, true);
    $$('.ai', p).forEach(e => e.onclick = () => { App.selectAccount(e.dataset.id); { const x = App.acct(); if (x && x.type === 'microsoft') api.silentMS(x.name).catch(() => {}); } App.save(); App.hideMenu(); App.renderAcct(); App.go(App.cur); });
    $$('[data-l]', p).forEach(b => b.onclick = () => { S.lang = b.dataset.l; App.save(); App.hideMenu(); App.applyLang(); App.go(App.cur); });
    $('[data-a="add"]', p).onclick = () => { App.hideMenu(); App.addAccount(); };
  },
  manageAccounts() {
    const S = App.S;
    const draw = () => {
      App.modal(`<h3>${App.t('manage')}</h3><div style="margin:12px 0">${S.accounts.map(a => `<div class="row" style="padding:10px 12px"><div class="tx"><b>${a.name}</b><small>${a.type === 'microsoft' ? App.t('ms') : App.t('local')}</small></div>
        <button class="btn red" data-d="${a.id}">Remove</button></div>`).join('') || '<p style="color:var(--mut)">No accounts.</p>'}</div>
        <div class="act" style="justify-content:flex-end"><button class="btn" id="mc">Close</button></div>`);
      $$('[data-d]').forEach(b => b.onclick = () => { const x = S.accounts.find(a => a.id === b.dataset.d); if (x && x.type === 'microsoft') api.forgetMS(x.name); S.accounts = S.accounts.filter(a => a.id !== b.dataset.d); if (S.acc === b.dataset.d) App.selectAccount(S.accounts[0]?.id); App.save(); App.renderAcct(); draw(); });
      $('#mc').onclick = () => { App.close(); App.go(App.cur); };
    };
    draw();
  },
  /* ---------- skins ---------- */
  isSlimPx(g) { const al = (x, y) => g.getImageData(x, y, 1, 1).data[3]; return al(47, 20) === 0 && al(55, 20) === 0; },
  validPng(src) { return new Promise(r => { const i = new Image(); i.onload = () => r(i.width >= 32 && i.height >= 16); i.onerror = () => r(false); i.src = src; }); },
  /* fresh results are reused for 6 h (Mojang allows 1 request per minute per profile); stale ones are used when the network fails */
  async fetchSkin(name, strict) {
    const k = (strict ? 's:' : '') + String(name).toLowerCase();
    if (App.cache[k]) return App.cache[k];
    let store = {}; try { store = JSON.parse(localStorage.getItem('angkor_skins') || '{}'); } catch {}
    const hit = store[k];
    if (hit && Date.now() - hit.t < 6 * 3600e3) return App.cache[k] = hit.r;
    let r = null; try { r = await api.fetchSkin(name, !!strict); } catch {}
    if (r && await App.validPng(r.data)) {
      const w = { data: r.data, model: r.model, uuid: r.id || null, cape: r.cape ? { id: 'public', data: r.cape, owned: false } : null };
      store[k] = { t: Date.now(), r: w };
      const keys = Object.keys(store); if (keys.length > 60) keys.sort((x, y) => store[x].t - store[y].t).slice(0, keys.length - 60).forEach(x => delete store[x]);
      try { localStorage.setItem('angkor_skins', JSON.stringify(store)); } catch {}
      return App.cache[k] = w;
    }
    return hit ? (App.cache[k] = hit.r) : null;
  },
  /* Generate small built-in skin textures so starter skins work without a network connection. */
  fallbackSkin(model = 'classic', theme = 'steve') {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d');
    const palettes = {
      steve: { skin: '#c68863', hair: '#4a2f1b', shirt: '#17a5b5', pants: '#3a3cae', shoes: '#55515a', eyes: '#3b2d8a' },
      alex: { skin: '#f0c99d', hair: '#d88732', shirt: '#70a95d', pants: '#765139', shoes: '#514239', eyes: '#5d9c48' },
    };
    const p = palettes[theme] || palettes.steve;
    const R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    R(p.skin, 0, 0, 32, 16);
    R(p.hair, 8, 0, 8, 8); R(p.hair, 0, 8, 8, 4); R(p.hair, 16, 8, 8, 4); R(p.hair, 24, 8, 8, 8);
    R(p.hair, 8, 8, 8, 2); R(p.skin, 8, 10, 8, 6);
    R('#fff', 9, 12, 3, 2); R('#fff', 14, 12, 3, 2); R(p.eyes, 11, 12, 1, 2); R(p.eyes, 15, 12, 1, 2);
    R('#7a4a3a', 11, 15, 4, 1);
    R(p.shirt, 20, 20, 8, 12); R(p.shirt, 32, 20, 8, 12); R(p.shirt, 16, 20, 4, 12); R(p.shirt, 28, 20, 4, 12);
    R(p.shirt, 44, 20, 4, 6); R(p.shirt, 52, 20, 4, 6);
    R(p.skin, 44, 26, 4, 6); R(p.skin, 52, 26, 4, 6);
    R(p.shirt, 36, 52, 4, 6); R(p.skin, 36, 58, 4, 6);
    R(p.pants, 4, 20, 4, 12); R(p.pants, 0, 20, 4, 12); R(p.pants, 20, 52, 4, 12); R(p.pants, 16, 52, 4, 12);
    R(p.shoes, 4, 29, 4, 3); R(p.shoes, 20, 61, 4, 3);
    R(p.shirt, 40, 16, 8, 4); R(p.shirt, 48, 48, 8, 4);
    return { data: c.toDataURL(), model, cape: null, fallback: true };
  },
  async skinById(id) {
    const S = App.S, a = App.acct(), sk = S.skins.find(x => x.id === id && x.accountId === (a ? a.id : null));
    if (sk) return sk;
    const override = S.skinOverrides && S.skinOverrides[id];
    if (override && override.accountId === (a ? a.id : null)) return override;
    if (id === 'account') {
      if (a && a.type === 'microsoft') {
        const r = (await api.accountSkin(a.name)) || (await App.fetchSkin(a.name));
        if (r) return r;
      } else {
        const r = await App.fetchSkin(a ? a.name : 'MHF_Steve');
        if (r) return r;
      }
      return App.fallbackSkin('classic');
    }
    const d = App.DEFAULTS.find(x => x.id === id) || App.DEFAULTS[0];
    const skin = await App.fetchSkin(d.user);
    return skin || { ...App.fallbackSkin(d.model, d.id === 'd-alex' ? 'alex' : 'steve'), fallback: false };
  },
  activeSkin() { return App.skinById(App.S.skinSel); },
  detect(src) {
    return new Promise(res => {
      const im = new Image();
      im.onload = () => {
        const old = im.width === im.height * 2, c = document.createElement('canvas'); c.width = 64; c.height = 64;
        const g = c.getContext('2d'); g.drawImage(im, 0, 0, 64, old ? 32 : 64);
        res(!old && App.isSlimPx(g) ? 'slim' : 'classic');
      };
      im.onerror = () => res('classic'); im.src = src;
    });
  },
  front(src, model, cb) {
    const im = new Image();
    im.onload = () => {
      const old = im.width === im.height * 2;
      const sc = document.createElement('canvas'); sc.width = 64; sc.height = 64;
      const sg = sc.getContext('2d'); sg.drawImage(im, 0, 0, 64, old ? 32 : 64);
      const c = document.createElement('canvas'); c.width = 16; c.height = 32;
      const g = c.getContext('2d');
      const slim = model === 'slim' || (model === 'auto' && !old && App.isSlimPx(sg)), aw = slim ? 3 : 4;
      const d = (x, y, w, h, dx, dy) => g.drawImage(sc, x, y, w, h, dx, dy, w, h);
      d(8, 8, 8, 8, 4, 0); d(20, 20, 8, 12, 4, 8); d(44, 20, aw, 12, 4 - aw, 8); d(4, 20, 4, 12, 8, 20);
      if (old) { d(44, 20, aw, 12, 12, 8); d(4, 20, 4, 12, 8, 20); d(40, 8, 8, 8, 4, 0); }
      else { d(36, 52, aw, 12, 12, 8); d(20, 52, 4, 12, 8, 20); d(40, 8, 8, 8, 4, 0); d(20, 36, 8, 12, 4, 8); d(44, 36, aw, 12, 4 - aw, 8);
        d(52, 52, aw, 12, 12, 8); d(4, 36, 4, 12, 4, 20); d(4, 52, 4, 12, 8, 20); }
      cb(c.toDataURL());
    };
    im.src = src;
  },
  /* full 360° draggable 3D player (CSS boxes) with optional cape; o.fit scales to the host size */
  skin3d(host, src, model, o = {}) {
    if (host._ro) host._ro.disconnect();
    const load = u => new Promise(r => { if (!u) return r(null); const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; });
    const build = () => {
      const bid = host._bid = (host._bid || 0) + 1;
      const s = o.scale ? o.scale : o.anchorTop != null ? Math.max(4, Math.min(o.max || 11, host.clientHeight / (o.per || 50)))
        : o.fit ? Math.max(3, Math.min(host.clientHeight / 34, host.clientWidth / 22, o.max || 99)) : (o.scale || 8);
      host._lh = host.clientHeight; host._lw = host.clientWidth;
      if (typeof o.onScale === 'function') o.onScale(s, host);
      Promise.all([load(src), load(o.cape)]).then(async ([im, cim]) => {
        if (!im) im = await load(App.fallbackSkin(model).data);
        if (!im || host._bid !== bid) return;
        host.innerHTML = '';
        const old = im.width === im.height * 2;
        const sc = document.createElement('canvas'); sc.width = 64; sc.height = 64;
        const g = sc.getContext('2d'); g.drawImage(im, 0, 0, 64, old ? 32 : 64);
        const slim = model === 'slim' || (model === 'auto' && !old && App.isSlimPx(g)), aw = slim ? 3 : 4;
        let csc = null;
        if (cim) { csc = document.createElement('canvas'); csc.width = 64; csc.height = 32; csc.getContext('2d').drawImage(cim, 0, 0, 64, 32); }
        const crop = (c, x, y, w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; k.getContext('2d').drawImage(c, x, y, w, h, 0, 0, w, h); return k.toDataURL(); };
        const st = document.createElement('div'); st.className = 'st'; host.appendChild(st);
        let player = st;
        if (o.idle) {
          const actor = document.createElement('div'); actor.className = 'skin-idle';
          player.appendChild(actor); player = actor;
        }
        const moving = [];
        if (o.bottom && o.fit) st.style.top = (host.clientHeight - 16.6 * s) + 'px';
        else if (o.anchorTop != null) { st.style.top = (o.anchorTop + 16.5 * s) + 'px'; host.style.perspectiveOrigin = `50% ${o.anchorTop + 16.5 * s}px`; }
        else if (o.offsetY != null) st.style.top = (host.clientHeight / 2 + o.offsetY) + 'px';
        const box = (W, H, D, u, v, cx, cy, grow = 0, src = sc, cz = 0, extra = '', motion = null) => {
          const el = document.createElement('div'); el.className = 'b3';
          el.style.transform = `translate3d(${cx * s}px,${cy * s}px,${cz * s}px) ${extra}`;
          if (motion) moving.push({ el, base: motion.base || 0, side: motion.side, limb: motion.limb, transform: el.style.transform,
            pre: `translate3d(${cx * s}px,${cy * s}px,${cz * s}px)` });
          const w = (W + grow) * s, h = (H + grow) * s, d = (D + grow) * s;
          const f = (x, y, fw, fh, pw, ph, t, cls) => { const i = document.createElement('i'); i.className = cls || '';
            i.style.cssText = `width:${pw}px;height:${ph}px;margin:${-ph / 2}px 0 0 ${-pw / 2}px;background-image:url(${crop(src, x, y, fw, fh)});transform:${t}`; el.appendChild(i); };
          f(u + D, v + D, W, H, w, h, `translateZ(${d / 2}px)`);
          f(u + D + W + D, v + D, W, H, w, h, `rotateY(180deg) translateZ(${d / 2}px)`, 'sd');
          f(u, v + D, D, H, d, h, `rotateY(-90deg) translateZ(${w / 2}px)`, 'sd');
          f(u + D + W, v + D, D, H, d, h, `rotateY(90deg) translateZ(${w / 2}px)`, 'sd');
          f(u + D, v, W, D, w, d, `rotateX(90deg) translateZ(${h / 2}px)`, 'tp');
          f(u + D + W, v, W, D, w, d, `rotateX(-90deg) translateZ(${h / 2}px)`, 'bt');
          player.appendChild(el);
        };
        const ax = 4 + aw / 2, P = o.pose || {};
        const head = (u, v, g) => box(8, 8, 8, u, v, 0, -8, g, sc, 0, `rotateX(${P.hx || 0}deg) rotateY(${P.hy || 0}deg) translateY(${-4 * s}px)`, { limb: 'head' });
        const arm = (u, v, cx, g, rx) => box(aw, 12, 4, u, v, cx, -8, g, sc, 0, `rotateX(${rx || 0}deg) translateY(${6 * s}px)`, { limb: 'arm', side: cx < 0 ? -1 : 1, base: rx || 0 });
        const leg = (u, v, cx, g, rx) => box(4, 12, 4, u, v, cx, 4, g, sc, 0, `rotateX(${rx || 0}deg) translateY(${6 * s}px)`, { limb: 'leg', side: cx < 0 ? -1 : 1, base: rx || 0 });
        head(0, 0, 0); box(8, 12, 4, 16, 16, 0, -2);
        arm(40, 16, -ax, 0, P.ra); leg(0, 16, -2, 0, P.rl);
        if (old) { arm(40, 16, ax, 0, P.la); leg(0, 16, 2, 0, P.ll); head(32, 0, 1); }
        else {
          arm(32, 48, ax, 0, P.la); leg(16, 48, 2, 0, P.ll); head(32, 0, 1); box(8, 12, 4, 16, 32, 0, -2, .5);
          arm(40, 32, -ax, .5, P.ra); arm(48, 48, ax, .5, P.la); leg(0, 32, -2, .5, P.rl); leg(0, 48, 2, .5, P.ll);
        }
        if (csc) box(10, 16, 1, 0, 0, 0, -8, 0, csc, -2.95, `rotateX(-6deg) translateY(${8 * s}px) rotateY(180deg)`);
        const base = o.angle ?? -28;
        let a = o.spring ? base : (host._a ?? base), drag = false, lx = 0;
        const upd = () => { host._a = a; st.style.transform = `rotateX(-8deg) rotateY(${a}deg)`; }; upd();
        if (!o.static) host.onpointerdown = e => { drag = true; lx = e.clientX; host.setPointerCapture(e.pointerId); host.classList.add('grab'); };
        if (!o.static) host.onpointermove = e => { if (drag) { a += (e.clientX - lx) * .8; lx = e.clientX; upd(); } };
        if (!o.static) host.onpointerup = host.onpointercancel = () => {
          drag = false; host.classList.remove('grab');
          if (o.spring) { const back = () => { if (drag || host._bid !== bid || !host.isConnected) return; const d = ((base - a + 540) % 360) - 180;
            if (Math.abs(d) < .4) { a = base; upd(); return; } a += d * .12; upd(); requestAnimationFrame(back); }; back(); }
        };
        const run = () => {
          if (host._run === bid) return; host._run = bid;
          let last = 0;
          const f = () => {
            if (!host.isConnected || host._bid !== bid) { host._run = 0; return; }
            if (!o.auto && !host._hover) { host._run = 0; return; }
            const now = performance.now(), elapsed = last ? Math.min(now - last, 50) : 0; last = now;
            if (!drag && elapsed) { a += elapsed * (o.auto ? .021 : .084); upd(); }
            requestAnimationFrame(f);
          };
          requestAnimationFrame(f);
        };
        if (o.auto) run();
        if (o.hover) { host.onmouseenter = () => { host._hover = true; run(); }; host.onmouseleave = () => { host._hover = false; }; }
        const canAnimate = !document.body.classList.contains('reduce-motion') && !matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (o.walk && moving.length && canAnimate) {
          let started = 0;
          const step = now => {
            if (!host.isConnected || host._bid !== bid) return;
            if (!started) started = now;
            const phase = (now - started) * .004;
            moving.forEach(part => {
              if (part.limb === 'head' || (o.life && part.limb === 'arm')) return;
              const phaseShift = part.limb === 'arm'
                ? (part.side < 0 ? 0 : Math.PI)
                : (part.side < 0 ? Math.PI : 0);
              const swing = Math.sin(phase + phaseShift) * 13;
              part.el.style.transform = part.transform.replace(/rotateX\([^)]*\)/, `rotateX(${part.base + swing}deg)`);
            });
            requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
        if (o.life && moving.length && canAnimate) {
          const t0 = performance.now();
          const pulse = (c, a, b) => {
            const p = Math.min(1, Math.max(0, (c - a) / (b - a)));
            return Math.sin(Math.PI * p * p * (3 - 2 * p));
          };
          const frame = now => {
            if (!host.isConnected || host._bid !== bid) return;
            const t = (now - t0) / 1000, c = t % 10;
            const look = pulse(c, 1.5, 3.8), tilt = pulse(c, 6, 8.6);
            moving.forEach(part => {
              if (part.limb === 'head') {
                const y = Math.sin(t * .6) * 4 + look * 20;
                const x = Math.sin(t * .9) * 2 + look * 4;
                const z = tilt * 14;
                part.el.style.transform = `${part.pre} rotateZ(${z}deg) rotateX(${x}deg) rotateY(${y}deg) translateY(${-4 * s}px)`;
              } else if (part.limb === 'arm') {
                const sway = Math.sin(t * 1.6 + (part.side < 0 ? 0 : Math.PI)) * 1.5;
                const lift = part.side < 0 ? tilt * 48 : 0;
                const gait = o.walk ? Math.sin(t * 4 + (part.side < 0 ? 0 : Math.PI)) * 13 : 0;
                part.el.style.transform = part.transform.replace(/rotateX\([^)]*\)/, `rotateX(${part.base + sway + gait + lift}deg)`);
              }
            });
            requestAnimationFrame(frame);
          };
          requestAnimationFrame(frame);
        }
      });
    };
    build();
    if (!o.scale && (o.fit || o.anchorTop != null)) {
      host._ro = new ResizeObserver(() => { clearTimeout(host._rt); host._rt = setTimeout(() => { if (host.isConnected && (Math.abs(host.clientHeight - host._lh) > 3 || Math.abs(host.clientWidth - host._lw) > 3)) build(); }, 150); });
      host._ro.observe(host);
    }
  },
  sortedVer(a, b) { const x = a.split('.').map(Number), y = b.split('.').map(Number);
    for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; },
  game: { state: 'idle', p: null, t0: 0, pct: 0 },
  runLog: {},
  downloadTasks: {},
  downloadGroups: { active: true, complete: true },
  formatDownloadSize(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) return '';
    if (bytes < 1024) return `${Math.round(bytes)} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  },
  formatDownloadEta(seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0) return '';
    const minutes = Math.floor(seconds / 60);
    return minutes ? `${minutes}m` : `${Math.ceil(seconds)}s`;
  },
  launchSub(p) { return p ? `${p.name} · ${LOADERS[p.loader || 'vanilla']} ${p.version}` : 'No profile — add one'; },
  fmtClock(ms) { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(r).padStart(2, '0'); },
  trackDownload(event) {
    if (!event || !event.id) return;
    const previous = App.downloadTasks[event.id] || {};
    const now = Date.now();
    const task = { ...previous, ...event, updatedAt: now };
    task.startedAt = event.state === 'start' ? now : previous.startedAt || now;
    if (Number.isFinite(event.received) && event.total > 0) {
      const elapsed = (now - (previous.sampleAt || previous.startedAt || now)) / 1000;
      const bytes = event.received - (Number.isFinite(previous.received) ? previous.received : 0);
      if (bytes > 0 && elapsed > 0) {
        const rate = bytes / elapsed;
        task.bytesPerSecond = previous.bytesPerSecond ? previous.bytesPerSecond * 0.65 + rate * 0.35 : rate;
      }
      task.sampleAt = now;
    }
    if (!Object.prototype.hasOwnProperty.call(event, 'detail')) delete task.detail;
    task.percent = Number.isFinite(event.percent) ? Math.max(0, Math.min(100, event.percent))
      : event.total > 0 && Number.isFinite(event.received) ? Math.max(0, Math.min(100, event.received / event.total * 100)) : null;
    if (event.state === 'done' || event.state === 'error') {
      const history = Array.isArray(App.S.downloadHistory) ? App.S.downloadHistory : [];
      const existing = history.find(item => item.taskId === event.id);
      const entry = {
        historyId: existing ? existing.historyId : `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        taskId: event.id, name: task.name || 'Download', category: task.category || 'Download', detail: task.detail || '',
        icon: task.icon || '', profileIcon: task.profileIcon || null, state: event.state, error: task.error || '', completedAt: Date.now()
      };
      if (existing) { Object.assign(existing, entry); history.splice(history.indexOf(existing), 1); history.unshift(existing); }
      else history.unshift(entry);
      App.S.downloadHistory = history.slice(0, 100);
      delete App.downloadTasks[event.id];
      App.save();
    } else App.downloadTasks[event.id] = task;
    App.renderDownloads();
  },
  formatTaskAge(timestamp) {
    const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
    if (minutes < 1) return 'now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    const weeks = Math.floor(days / 7);
    if (weeks < 5) return `${weeks}w ago`;
    const months = Math.floor(days / 30);
    return `${months}mo ago`;
  },
  toggleDownloadMenu() {
    const menu = $('#downloadMenu');
    if (menu.hidden) {
      menu.hidden = false;
      App.renderDownloads();
      App.positionDownloadMenu();
    } else App.closeDownloadMenu();
  },
  closeDownloadMenu() {
    const menu = $('#downloadMenu');
    if (menu) menu.hidden = true;
    const button = $('#downloadCenter');
    if (button) button.setAttribute('aria-expanded', 'false');
  },
  positionDownloadMenu() {
    const menu = $('#downloadMenu'), button = $('#downloadCenter');
    if (!menu || menu.hidden || !button) return;
    const rect = button.getBoundingClientRect();
    menu.style.top = `${Math.max(8, Math.min(rect.bottom + 8, window.innerHeight - menu.offsetHeight - 8))}px`;
    menu.style.right = `${Math.max(8, window.innerWidth - rect.right)}px`;
  },
  renderDownloads() {
    const active = Object.values(App.downloadTasks).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    const complete = Array.isArray(App.S.downloadHistory) ? App.S.downloadHistory : [];
    const button = $('#downloadCenter');
    if (button) {
      button.hidden = false;
      button.classList.toggle('has-error', active.some(task => task.state === 'error'));
      const badge = $('#downloadBadge');
      if (badge) { badge.hidden = active.length === 0; badge.textContent = active.length > 9 ? '9+' : String(active.length); }
      button.title = active.length ? `${active.length} active task${active.length === 1 ? '' : 's'}` : 'Download tasks';
    }
    const menu = $('#downloadMenu');
    if (!menu || menu.hidden) return;
    const renderTasks = (tasks, done) => tasks.map(task => {
      const taskId = done ? task.historyId : task.id;
      const sourceId = done ? task.taskId : task.id;
      const profileId = typeof sourceId === 'string' && sourceId.startsWith('minecraft-') ? sourceId.slice(10) : '';
      const profile = profileId && App.S.profiles.find(item => item.id === profileId);
      const profileIcon = task.profileIcon || (profile && profile.icon);
      const icon = profileIcon && typeof profileIcon === 'object'
        ? App.picon(profileIcon, 34)
        : task.icon ? `<img src="${App.esc(task.icon)}" alt="">` : `<span>${ico('download')}</span>`;
      const subtitle = done
        ? `${App.formatTaskAge(task.completedAt)} · ${task.detail || task.category || 'Download'}`
        : task.detail || `Downloading ${task.category && task.category !== 'Downloads' ? String(task.category).toLowerCase() : 'content'}`;
      const progress = !done ? `<div class="download-progress ${task.percent == null ? 'indeterminate' : ''}"><i style="width:${Math.round(task.percent || 0)}%"></i></div>` : '';
      const transfer = Number.isFinite(task.received) && task.total > 0
        ? `${App.formatDownloadSize(task.received)} / ${App.formatDownloadSize(task.total)}`
        : task.percent == null ? 'Preparing download' : `${Math.round(task.percent)}%`;
      const eta = task.bytesPerSecond > 0 && task.total > task.received
        ? App.formatDownloadEta((task.total - task.received) / task.bytesPerSecond) : '';
      return `<article class="download-task ${done && task.state === 'error' ? 'error' : ''}">
        <div class="download-task-icon">${icon}</div>
        <div class="download-task-content">
          <div class="download-task-heading"><div class="download-task-body"><b title="${App.esc(task.name || 'Download')}">${App.esc(task.name || 'Download')}</b><small>${App.esc(done && task.state === 'error' ? `Failed · ${task.error || subtitle}` : subtitle)}</small></div>
            ${done ? `<button class="download-remove" type="button" aria-label="Remove task" title="Remove task" data-remove-download="${App.esc(taskId)}">${ico('trash')}</button>` : ''}
          </div>
          ${progress}${!done ? `<div class="download-task-meta"><span>${App.esc(transfer)}</span><span>${eta ? `${App.esc(eta)} left` : ''}</span></div>` : ''}
        </div>
      </article>`;
    }).join('');
    const activeOpen = App.downloadGroups.active, completeOpen = App.downloadGroups.complete;
    menu.innerHTML = `<div class="download-menu-title">Tasks</div>
      ${active.length ? `<div class="download-group">
        <div class="download-group-head"><button type="button" data-download-group="active"><i class="${activeOpen ? 'open' : ''}">${ico('chevD')}</i><span>In progress</span><small>${active.length}</small></button></div>
        ${activeOpen ? `<div class="download-group-list">${renderTasks(active, false)}</div>` : ''}
      </div>` : ''}
      <div class="download-group">
        <div class="download-group-head"><button type="button" data-download-group="complete"><i class="${completeOpen ? 'open' : ''}">${ico('chevD')}</i><span>Complete</span><small>${complete.length}</small></button><button type="button" class="download-clear" ${complete.length ? '' : 'disabled'}>Clear all</button></div>
        ${completeOpen ? `<div class="download-group-list">${complete.length ? renderTasks(complete, true) : '<div class="download-empty">No completed tasks</div>'}</div>` : ''}
      </div>`;
    $$('[data-download-group]', menu).forEach(button => button.onclick = () => {
      App.downloadGroups[button.dataset.downloadGroup] = !App.downloadGroups[button.dataset.downloadGroup];
      App.renderDownloads();
    });
    $('.download-clear', menu).onclick = () => { App.S.downloadHistory = []; App.save(); App.renderDownloads(); };
    $$('[data-remove-download]', menu).forEach(button => button.onclick = () => {
      App.S.downloadHistory = complete.filter(task => task.historyId !== button.dataset.removeDownload);
      App.save(); App.renderDownloads();
    });
    const center = $('#downloadCenter');
    if (center) center.setAttribute('aria-expanded', String(!menu.hidden));
    App.positionDownloadMenu();
  },
  updateLauncherStatus(status) {
    if (!status || !status.state) return;
    const reload = $('#updateReload'), notice = $('#updateNotice');
    const ready = status.state === 'downloaded';
    if (reload) reload.hidden = !ready;
    if (!notice) return;
    if (ready) {
      const message = status.version
        ? `AngKorClient ${status.version} has finished downloading.`
        : 'AngKorClient has finished downloading an update.';
      $('#updateNoticeText').textContent = message;
      notice.hidden = App._updateNoticeDismissed === true;
    } else {
      notice.hidden = true;
      App._updateNoticeDismissed = false;
    }
  },
  async installLauncherUpdate() {
    if (App._installingUpdate) return;
    App._installingUpdate = true;
    const buttons = [$('#updateReload'), $('#updateNoticeInstall')];
    buttons.forEach(button => { if (button) button.disabled = true; });
    try {
      const result = await api.installUpdate();
      if (!result || !result.ok) App.toast(result && result.error || 'Could not install the update.');
    } catch (error) {
      App.toast(`Could not install the update: ${error.message || error}`);
    } finally {
      App._installingUpdate = false;
      buttons.forEach(button => { if (button) button.disabled = false; });
    }
  },
  async openUpdateChangelog() {
    try {
      const opened = await api.openUrl('https://github.com/MrXingKH/AngKorClient/releases');
      if (!opened) App.toast('Could not open the changelog.');
    } catch (error) {
      App.toast(`Could not open the changelog: ${error.message || error}`);
    }
  },
  async openLiveOutput() {
    const g = App.game, p = g.p;
    if (!p || g.state === 'idle') return;
    const lines = App.runLog[p.id] || [];
    const logsDir = `${App.S.root}/profiles/${p.id}/logs`;
    try {
      const result = await api.openLiveOutput({
        profileId: p.id, title: p.name, subtitle: `${LOADERS[p.loader || 'vanilla']} ${p.version}`,
        logsDir, latestLogPath: `${logsDir}/latest.log`, status: g.state, lines, theme: App._liveOutputTheme
      });
      if (!result || !result.ok) App.toast(result && result.error || 'Could not open live output.');
    } catch (error) { App.toast(`Could not open live output: ${error.message}`); }
  },
  /* keeps every game button in sync: Launch -> Starting -> Stop (with timer), on any page */
  refreshGame() {
    const g = App.game, S = App.S, cur = S.profiles[S.sel], same = c => g.state !== 'idle' && g.p && c && g.p.id === c.id;
    if (g.p && (App._detachedOutputProfileId !== g.p.id || App._detachedOutputStatus !== g.state)) {
      App._detachedOutputProfileId = g.p.id;
      App._detachedOutputStatus = g.state;
      api.updateLiveOutput({ type: 'status', profileId: g.p.id, status: g.state });
    }
    const liveButton = $('#liveOutput');
    if (liveButton) {
      liveButton.hidden = g.state === 'idle';
      liveButton.classList.toggle('starting', g.state === 'starting');
      $('.live-text', liveButton).textContent = g.state === 'starting' ? 'STARTING' : 'LIVE';
    }
    const liveStatus = $('#liveStatus');
    if (liveStatus) liveStatus.textContent = g.state === 'starting' ? 'Starting game...' : g.state === 'running' ? 'Game running' : 'Game stopped';
    const b = $('#launch');
    if (b) {
      b.closest('.lw').classList.toggle('run', g.state !== 'idle');
      b.closest('.lw').classList.toggle('is-progress', g.state === 'starting');
      if (g.state === 'running') {
        b.removeAttribute('aria-busy');
        const t = `${g.p.name} · ${App.fmtClock(Date.now() - g.t0)}`;
        if (b.classList.contains('stop')) $('small', b).textContent = t;
        else { b.className = 'launch stop'; b.disabled = false; b.innerHTML = `<span class="stopic"></span><span class="launch-copy"><b>STOP GAME</b><small>${App.esc(t)}</small></span>`; }
      } else if (g.state === 'starting') {
        const pct = Math.max(0, Math.min(100, Math.round(g.pct)));
        b.className = `launch launch-progress${pct ? '' : ' is-indeterminate'}`; b.disabled = true; b.setAttribute('aria-busy', 'true');
        b.innerHTML = `<i id="pb" style="width:${pct}%"></i><span class="launch-progress-copy"><span class="launch-progress-label">${T_GAME_STARTING[S.lang] || T_GAME_STARTING.en}</span><b class="launch-progress-percent">${pct}%</b></span>`;
      } else {
        b.removeAttribute('aria-busy');
        b.className = 'launch'; b.disabled = false;
        b.innerHTML = `<span class="launch-icon">${ico('tri')}</span><span class="launch-copy"><b>${App.t('launch')}</b><small id="sub">${App.esc(App.launchSub(cur))}</small></span><i id="pb"></i>`;
      }
    }
    const ip = $('#iplay'); if (ip) { ip.innerHTML = same(cur) ? `${ico('close')} Stop` : `${ico('tri')} Play`; ip.disabled = g.state === 'starting'; }
    $$('.pcard [data-a="play"]').forEach(btn => { const on = same(S.profiles[+btn.closest('.pcard').dataset.i]); btn.innerHTML = `${ico(on ? 'close' : 'tri')} ${on ? 'Stop' : 'Play'}`; });
    const nv = $('#nav a[data-p="play"]'); if (nv) nv.classList.toggle('live', g.state === 'running');
  },
  async launchGame(p, server, serverName) {
    const S = App.S, a = App.acct(), g = App.game;
    if (g.state !== 'idle') return App.toast('A game is already running.');
    if (!a) return App.addAccount();
    if (!p) { App.editIdx = -1; App.createBack = 'profiles'; return App.go('create'); }
    Object.assign(g, { state: 'starting', p, pct: 0, t0: 0 }); App.runLog[p.id] = [];
    App._detachedOutputProfileId = p.id;
    App._detachedOutputStatus = 'starting';
    api.updateLiveOutput({
      type: 'state', profileId: p.id, title: p.name,
      subtitle: `${LOADERS[p.loader || 'vanilla']} ${p.version}`,
      logsDir: `${S.root}/profiles/${p.id}/logs`, latestLogPath: `${S.root}/profiles/${p.id}/logs/latest.log`,
      status: 'starting', lines: [], theme: App._liveOutputTheme
    });
    App.refreshGame();
    let skin = null;
    try { const sk = await App.activeSkin(); if (sk && !sk.fallback) skin = { data: sk.data, model: sk.model === 'auto' ? await App.detect(sk.data) : sk.model, cape: sk.cape && sk.cape.data }; } catch {}
    const run = () => api.play({ skin, skinMod: true, server, serverName, mode: a.type, name: a.name, version: p.version, loader: p.loader, loaderVersion: p.loaderVersion, profileId: p.id,
      root: S.root, ram: p.ram || S.ram, java: p.instanceSettings?.java || S.java, jvm: p.instanceSettings?.jvm || S.jvm,
      env: p.instanceSettings?.env || '', sockets: S.sockets, w: p.instanceSettings?.w || S.w,
      h: p.instanceSettings?.h || S.h, full: typeof p.instanceSettings?.full === 'boolean' ? p.instanceSettings.full : S.full, hide: S.hide });
    let r = await run();
    if (!r.ok && a.type === 'microsoft' && /sign in/i.test(r.error)) { const l = await api.loginMS(); r = l.ok ? await run() : l; }
    if (g.state !== 'starting' || g.p !== p) return;                  // the game already closed while starting
    const downloadId = `minecraft-${p.id}`;
    if (!r.ok) {
      if (App.downloadTasks[downloadId]) App.trackDownload({ id: downloadId, name: p.name, category: 'Minecraft', state: 'error', error: r.error });
      api.updateLiveOutput({ type: 'status', profileId: p.id, status: 'stopped' });
      App._detachedOutputStatus = 'stopped';
      g.state = 'idle'; g.p = null; App.refreshGame(); return App.toast(String(r.error || 'Could not start the game').slice(0, 140));
    }
    if (App.downloadTasks[downloadId]) App.trackDownload({ id: downloadId, name: p.name, category: 'Minecraft', detail: 'Game files ready', state: 'done', percent: 100 });
    g.state = 'running'; g.t0 = Date.now(); App.running = { p, t: g.t0 }; p.lastPlayed = g.t0; App.save(); App.refreshGame();
  },
  async stopGame() { if (App.game.state === 'running') await api.stop(); },
  async start() {
    setupTooltips();
    const S = App.S;
    api.discordPresence({
      enabled: S.discordRichPresence,
      setupName: S.discordSetupName === true,
      timePlayed: S.discordTimePlayed !== false,
      website: S.discordWebsite !== false,
      join: S.discordJoin === true
    }).catch(error => console.warn('Could not apply Discord Rich Presence setting:', error));
    App.migrateMinecraftIcons();
    if (!Array.isArray(S.downloadHistory)) S.downloadHistory = [];
    App.icons();
    if (!S.accounts) {
      S.accounts = [];
      if (S.name) S.accounts.push({ id: 'a1', type: 'offline', name: S.name });
      if (S.msName) S.accounts.push({ id: 'a2', type: 'microsoft', name: S.msName });
      S.acc = S.accounts[S.mode === 'microsoft' ? S.accounts.length - 1 : 0]?.id;
    }
    if (!S.v2) { S.v2 = 1; if (S.skinSel === 'd-steve') S.skinSel = 'account'; }
    App.initAccountSkins();
    $$('#nav a[data-p]').forEach(a => a.onclick = () => App.go(a.dataset.p));
    $('#acct').onclick = e => { e.stopPropagation(); if (!S.accounts.length) App.addAccount(); else App.accMenu(); };
    $('#downloadCenter').onclick = () => App.toggleDownloadMenu();
    $('#updateReload').onclick = () => App.installLauncherUpdate();
    $('#updateNoticeInstall').onclick = () => App.installLauncherUpdate();
    $('#updateNoticeChangelog').onclick = () => App.openUpdateChangelog();
    $('#updateNoticeClose').onclick = () => {
      App._updateNoticeDismissed = true;
      $('#updateNotice').hidden = true;
    };
    $('#liveOutput').onclick = () => App.openLiveOutput();
    App.renderDownloads();
    document.addEventListener('mousedown', e => {
      if (!e.target.closest('#downloadMenu') && !e.target.closest('#downloadCenter')) App.closeDownloadMenu();
      if (!e.target.closest('#pop') && !e.target.closest('#acct') && !e.target.closest('[data-a="more"]')) App.hideMenu();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') App.closeDownloadMenu(); });
    window.addEventListener('resize', () => App.positionDownloadMenu());
    api.onLog(m => {
      App.logs.push(m);
      const id = App.game.p && App.game.p.id;
      if (id) {
        const L = App.runLog[id] = App.runLog[id] || [];
        L.push(m);
        if (L.length > 4000) L.splice(0, 500);
        api.updateLiveOutput({ type: 'line', profileId: id, line: String(m) });
      }
      const l = $('#log'); if (l) { l.textContent += m + '\n'; l.scrollTop = l.scrollHeight; }
      const ll = $('#llog');
      if (ll && ll.dataset.mode === 'live') { if (ll.dataset.ph) { ll.textContent = ''; ll.dataset.ph = ''; } ll.textContent += m + '\n'; ll.scrollTop = ll.scrollHeight; }
    });
    setInterval(() => { if (App.game.state === 'running') App.refreshGame(); }, 1000);
    api.onDownloadEvent(event => App.trackDownload(event));
    api.onProgress(p => {
      if (!p || !Number.isFinite(p.task) || !Number.isFinite(p.total) || p.total <= 0) return;
      App.game.pct = Math.max(0, Math.min(100, p.task / p.total * 100));
      const pb = $('#pb'); if (pb) pb.style.width = App.game.pct + '%';
      const launch = $('#launch');
      if (launch && App.game.state === 'starting') {
        const pct = Math.round(App.game.pct), label = $('.launch-progress-percent', launch);
        launch.classList.toggle('is-indeterminate', pct === 0);
        if (label) label.textContent = pct + '%';
      }
      const profile = App.game.p;
      if (profile) App.trackDownload({ id: `minecraft-${profile.id}`, name: profile.name, category: 'Minecraft',
        detail: `${p.task} / ${p.total} tasks`, icon: profile.icon && profile.icon.img || '', profileIcon: profile.icon || null,
        state: p.task >= p.total ? 'done' : 'progress', percent: App.game.pct });
    });
    api.onClosed(() => {
      if (App.running) { const r = App.running; r.p.playMs = (r.p.playMs || 0) + Date.now() - r.t; App.running = null; App.save(); }
      const profileId = App.game.p && App.game.p.id;
      if (profileId) {
        api.updateLiveOutput({ type: 'status', profileId, status: 'stopped' });
        App._detachedOutputStatus = 'stopped';
      }
      Object.assign(App.game, { state: 'idle', p: null }); App.refreshGame();
    });
    api.onMpProgress(p => {
      if (p && p.total) App.trackDownload({ id: p.id || 'modpack-install', name: p.name || 'Modpack install',
        category: p.category || 'Modpacks', detail: p.state === 'error' ? p.detail || '' : p.done >= p.total ? p.detail || 'New instance' : p.label || p.detail || '',
        icon: p.icon || '', state: p.state || (p.done >= p.total ? 'done' : 'progress'),
        percent: p.done / p.total * 100, error: p.error });
      if (App.onMp) App.onMp(p);
    });
    api.onUpdateStatus(status => {
      App.updateLauncherStatus(status);
      if (status.state === 'downloading' || status.state === 'progress') App.trackDownload({
        id: 'launcher-update', name: `AngKorClient update${status.version ? ` ${status.version}` : ''}`,
        state: 'progress', percent: status.percent
      });
      else if (status.state === 'downloaded') App.trackDownload({ id: 'launcher-update', name: 'AngKorClient update', state: 'done', percent: 100 });
      else if (status.state === 'error' && App.downloadTasks['launcher-update'])
        App.trackDownload({ id: 'launcher-update', name: 'AngKorClient update', state: 'error', error: status.message });
    });
    api.updateState().then(status => App.updateLauncherStatus(status)).catch(error => {
      console.warn('Could not read update status:', error);
    });
    api.onRepair(f => App.toast('A damaged file (' + f + ') was removed. Press Play again to repair it.'));
    const modrinthTags = await api.mrTags();
    App.versions = modrinthTags.ok
      ? [...new Set(modrinthTags.versions)].sort((a, b) => b.localeCompare(a, undefined, { numeric: true, sensitivity: 'base' }))
      : await api.versions();
    if (!S.root) S.root = await api.defRoot();
    App.save(); App.applyLang();
    { const cur = App.acct(); if (cur && cur.type === 'microsoft') api.silentMS(cur.name).catch(() => {}); }
    await Promise.race([App.activeSkin().catch(() => 0), new Promise(r => setTimeout(r, 4500))]);
    await App.go('play');
    api.appReady();
  }
};
if (Object.prototype.hasOwnProperty.call(App.S, 'cfKey')) {
  delete App.S.cfKey;
  App.save();
}
if (App.S.discordButtonsVersion !== 1) {
  App.S.discordJoin = true;
  App.S.discordButtonsVersion = 1;
  App.save();
}
if ('appearanceMode' in App.S || 'advancedRendering' in App.S) {
  delete App.S.appearanceMode;
  delete App.S.advancedRendering;
  App.save();
}
App.applyTheme();
App.applyMotion = () => document.body.classList.toggle('reduce-motion', App.S.motionBehavior === 'reduce');
App.applyMotion();
