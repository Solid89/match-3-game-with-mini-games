// The hundred areas of the lane, ten levels each. Every area has a place (its painting and colors) and a name.
export const PLACES = {
  frost: ['Frostfair', 'Snowdrop Corner', 'Icicle Row', 'Mitten Hill', 'Silverpine', 'Winterlace', 'The Last Snowfall'],
  orchard: ['Orchard Hollow', 'Applecart Bend', 'Cider Mill', 'Ladder Lane', 'Blossom End', 'Pippin Green', 'Honeybee Row'],
  cherry: ['Thimblewood', 'Petal Steps', 'Cherry Hem', 'Rosy Thatch', 'Pink Chimney Close', 'Ribbon Grove', 'The Blushing Wood'],
  village: ['Needle Street', 'Fox Statue Square', 'Bow Window Walk', 'Bobbin Corner', 'Lamplighter Lane', 'Cobble Cross', 'High Hat Row'],
  kitchen: ['The Copper Kitchen', 'Jam Jar Yard', 'Teacake Table', 'Kettle Nook', 'Cinnamon Shelf', 'The Long Oven'],
  bedroom: ['Quilted Rooms', 'Feather Loft', 'Moonlit Pillow', 'Lavender Drawer', 'The Sleepy Attic', 'Patchwork Dreams'],
  sitting: ['Hearthside', 'Armchair Alley', 'The Storybook Room', 'Cushion Corner', 'Emberglow', 'The Velvet Sofa'],
  dressing: ['The Dressing Room', 'Hatbox Hall', 'Looking Glass Lane', 'Petticoat Place', 'Gown Gallery', 'The Grand Fitting'],
  entry: ['The Berry Door', 'Umbrella Stand', 'Welcome Mat Way', 'Lantern Porch', 'Coat Hook Hall', 'The Open Door'],
  yard: ['Picket Fence Path', 'Mailbox Meadow', 'Daisy Gate', 'Cottage Row', 'Teal Shutters', 'Hollyhock Hill'],
  garden: ['Trampoline Green', 'Sunflower Side', 'Bunting Garden', 'Birdbath Bend', 'Shed End', 'Lavender Border'],
  desk: ['The Letter Desk', 'Wax Seal Wharf', 'Inkwell Inn', 'Secret Drawer', 'Button Jar Junction', 'The Lost Letter'],
  fair: ['The Fairground', 'Carousel Circle', 'Prize Tent', 'Ribbon Run', 'Toffee Apple Turn', 'Grand Parade'],
  night: ['Lantern Bridge', 'Midnight Market', 'Starlit Canal', 'Glowworm Gate', 'Velvet Evening', 'The Moon Arch'],
  falls: ['Teal River', 'Waterfall Watch', 'Mossy Stones', 'Misty Pines', 'Rainbow Ford', 'Riverbend'],
  studio: ['The Sewing Studio', 'Dress Form Row', 'Thread Shelf', 'Pincushion Place', 'Scissor Street', 'The Atelier'] };
// Board colors for each place: two tile colors, the light and dark of the frame, and the color behind everything
export const LOOK = {
  frost: ['#dfe9f2', '#cddcea', '#f6fbff', '#c4d6e8', '#33507a'], orchard: ['#efe2bd', '#e4d3a4', '#fff4d6', '#dcc083', '#5c3a18'], cherry: ['#f5dbe2', '#ecc9d4', '#fff0f4', '#e6b3c4', '#6b2350'], falls: ['#d3e8e2', '#bfdbd5', '#effaf6', '#a9cfc7', '#12494f'],
  village: ['#e4d8c8', '#dccdb9', '#fff7e6', '#ecd8b6', '#5a2638'], garden: ['#e0ecc9', '#d0e0b3', '#f8ffe8', '#bfd49a', '#2c5130'], desk: ['#f1dfc0', '#e6cfa7', '#fff3da', '#d2aa74', '#4a2410'], fair: ['#f7e3c4', '#f0d0c0', '#fff6e4', '#e8b0a4', '#6b1b3c'],
  night: ['#d9cfe9', '#c8bbde', '#f3ecff', '#a998cb', '#261542'], studio: ['#eadccf', '#dfcbbd', '#fff5ec', '#d3b49f', '#4b2430'], sitting: ['#dbe6df', '#c9d9d1', '#f5fbf4', '#a8c2b8', '#23484a'], kitchen: ['#f3e0c8', '#dbe3cf', '#fff6e6', '#d9b48a', '#5b2f1c'],
  bedroom: ['#e8dcea', '#d9c9de', '#fbf4fd', '#c4add0', '#46264f'], dressing: ['#f3dde4', '#dfe3e0', '#fff4f7', '#dbaec0', '#5e1f47'], entry: ['#e6dfd6', '#d6ccc2', '#fbf6ee', '#c7b4a4', '#54182c'], yard: ['#f4e4e0', '#dfe9d6', '#fffaf4', '#cbd6b6', '#2f5237'] };
const FIRST = ['frost', 'orchard', 'cherry'], KEYS = ['village', 'garden', 'kitchen', 'night', 'yard', 'desk', 'falls', 'dressing', 'fair', 'sitting', 'orchard', 'studio', 'frost', 'entry', 'cherry', 'bedroom'];
export const AREAS = (() => { const used = {}, out = [], add = k => { const i = used[k] = (used[k] ?? -1) + 1; if (!PLACES[k][i]) return; out.push({ place: k, name: PLACES[k][i] }); }; FIRST.forEach(add); for (let i = 0; out.length < 100; i++) add(KEYS[i % KEYS.length]); return out; })();
export const areaOf = n => AREAS[Math.floor((n - 1) / 10)];
// The new thing that comes with each of these levels. Everything is taught on a practice board first.
export const NEW_AT = { 21: 'patch', 31: 'key', 51: 'fox', 81: 'order', 121: 'belt', 161: 'yarn', 211: 'creep', 261: 'tick', 321: 'up', 391: 'flip', 461: 'flit', 541: 'tied', 631: 'side', 731: 'wind' };
