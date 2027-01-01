/* Names and colours. No three.js here: the menu, the 2D picture and the class screen use them too. */
export const DRIVERS = [
  { id: 'maya', name: 'Maya', from: 'India', kart: '#ff8a3d', trim: '#fff1d6', w: { skin: 'c', hair: '#231712', cut: 'bunches', top: '#12a594' } },
  { id: 'leo', name: 'Leo', from: 'Brazil', kart: '#2fb457', trim: '#ffd23f', w: { skin: 'd', hair: '#1c1210', cut: 'curly', top: '#ffcf33' } },
  { id: 'aisha', name: 'Aisha', from: 'Kazakhstan', kart: '#22b3d6', trim: '#ffe27a', w: { skin: 'a', hair: '#1d1613', cut: 'pony', top: '#f45b7a' } },
  { id: 'noah', name: 'Noah', from: 'Kenya', kart: '#e8433f', trim: '#ffffff', w: { skin: 'e', hair: '#15100e', cut: 'plain', top: '#4a7fe0' } },
  { id: 'sofia', name: 'Sofia', from: 'Italy', kart: '#a562e8', trim: '#ffe0f2', w: { skin: 'b', hair: '#6b3a1e', cut: 'long', top: '#ffffff', glasses: '#4a2a7a' } },
  { id: 'daniel', name: 'Daniel', from: 'The UK', kart: '#3566d6', trim: '#ffd7a8', w: { skin: 'a', hair: '#c9742f', cut: 'spiky', top: '#7bc74d' } }
];
/* colours of a place: sky from high to low, ground, road, its edge, light */
export const LOOK = {
  park: { sky: ['#3f9fe8', '#bfe7ff'], ground: ['#83cf5e', '#72c152'], verge: '#a4dd77', road: '#7d8397', edge: ['#ffffff', '#ff6b5e'], sun: '#fff0cf', hemi: ['#dff2ff', '#9fcf7a'], cloud: '#ffffff' },
  wood: { sky: ['#4fb0dc', '#e4f6d8'], ground: ['#5da94a', '#4e9a43'], verge: '#8fc963', road: '#b48a5e', edge: ['#fff2d2', '#7a5236'], sun: '#ffeebd', hemi: ['#e8f8e4', '#6d9b52'], cloud: '#ffffff' },
  sea: { sky: ['#2f9fe6', '#d2f3ff'], ground: ['#f3dca0', '#ecd08c'], verge: '#f8e7ba', road: '#8b8fa3', edge: ['#ffffff', '#36a8e0'], sun: '#fff3d6', hemi: ['#e2f6ff', '#e9cf96'], cloud: '#ffffff', water: '#2fb4dc' },
  snow: { sky: ['#5b8fd8', '#fbe3e6'], ground: ['#f4f8ff', '#e4eefb'], verge: '#ffffff', road: '#8f9cb8', edge: ['#ffffff', '#e8433f'], sun: '#fff0dd', hemi: ['#eaf2ff', '#c3d2ec'], cloud: '#fff6f8' }
};
export const LANE = ['#2f8cf0', '#f2b01e', '#e8508f'];
