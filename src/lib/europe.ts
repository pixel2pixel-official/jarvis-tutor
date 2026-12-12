// Mapa pixel de Europa (96×54 celdas) generado a partir de Natural Earth (world-atlas, 1:50m).
// Letras: '.' mar · 'l' tierra · E Inglaterra (Gran Bretaña al sur de 55,3°) · F Francia · I Italia · S Península Ibérica · G Alemania/Flandes
export const EU_W = 96;
export const EU_H = 54;
export const EU_LON0 = -12;
export const EU_LON1 = 44;
export const EU_LAT1 = 58.5;
export const EU_LAT0 = 37.08;
export const EUROPE: string[] = [
  '.........l..lll................llll.....lllllllll.........ll...lllllllllllllllllllllllllllllllll',
  '............ll...........................llllllll.............llllllllllllllllllllllllllllllllll',
  '.........l.lllllll...................ll..llllllll...l.....ll..llllllllllllllllllllllllllllllllll',
  '..........lllllll...................ll....llllllll.......lll..llllllllllllllllllllllllllllllllll',
  '..........llllll....................ll....lllllll........lllllllllllllllllllllllllllllllllllllll',
  '...........lllll...................llll...llllll.........lllllllllllllllllllllllllllllllllllllll',
  '..........l.lllll..................lll..ll.ll............lllllllllllllllllllllllllllllllllllllll',
  '...........l.lllll.................ll.l.ll.ll............lllllllllllllllllllllllllllllllllllllll',
  '......ll.E..EEEEEE.................ll.l.......l..........lllllllllllllllllllllllllllllllllllllll',
  '......lEEEE....EEE..................GG..l.........lll..lllllllllllllllllllllllllllllllllllllllll',
  '......lElEE....EEEEE...............GGGG...GG....llllllllllllllllllllllllllllllllllllllllllllllll',
  '...lllllll......EEEE................GGGGGGGGGlllllllllllllllllllllllllllllllllllllllllllllllllll',
  '...lllllll.....EEEEEE............GGGGGGGGGGGGlllllllllllllllllllllllllllllllllllllllllllllllllll',
  '.....lllll...EEEEEEEE.........GGGGGGGGGGGGGGGlllllllllllllllllllllllllllllllllllllllllllllllllll',
  '....llllll....EEEEEEEEE......GGGGGGGGGGGGGGGGlllllllllllllllllllllllllllllllllllllllllllllllllll',
  '....llllll...EEEEEEEEEE.....GGGGGGGGGGGGGGGGGGllllllllllllllllllllllllllllllllllllllllllllllllll',
  '...llll.....EEEEEEEEEEE.....GGGGGGGGGGGGGGGGGGllllllllllllllllllllllllllllllllllllllllllllllllll',
  '....l.........EEEEEEEE......GGGGGGGGGGGGGGGGGGllllllllllllllllllllllllllllllllllllllllllllllllll',
  '.............EEEEEEEEEE..GGGGGGGGGGGGGGGGGGGGGllllllllllllllllllllllllllllllllllllllllllllllllll',
  '.............EEEEE.....FFGGGGGGGGGGGGGGGGGGGllllllllllllllllllllllllllllllllllllllllllllllllllll',
  '............EE.........FFFFGGGGGGGGGGGGGGGllllllllllllllllllllllllllllllllllllllllllllllllllllll',
  '.......................FFFFFFGGGGGGGGGGGGGllllllllllllllllllllllllllllllllllllllllllllllllllllll',
  '.................F...FFFFFFFFFGGGGGGGGGGGGllllllllllllllllllllllllllllllllllllllllllllllllllllll',
  '..................FFFFFFFFFFFFFFFGGGGGGGGGGlllllllllllllllllllllllllllllllllllllllllllllllllllll',
  '..................FFFFFFFFFFFFFFFFGGGGGGGGGGllllllllllllllllllllllllllllllllllllllllllllllllllll',
  '............FFFFFFFFFFFFFFFFFFFFFFGGGGGGGGGGllllllllllllllllllllllllllllllllllllllllllllllllllll',
  '.............FFFFFFFFFFFFFFFFFFFFFGGGGGGGGGlllllllllllllllllllllllllllllllllllllllllllllllllllll',
  '................FFFFFFFFFFFFFFFFFFGllGGGGlGlllllllllllllllllllllllllllllllllllllllllllllllllllll',
  '.................FFFFFFFFFFFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllll.llllllll',
  '.................FFFFFFFFFFFFFFFllllllIIIIllllllllllllllllllllllllllllllllllllllllll..llllllllll',
  '..................FFFFFFFFFFFFFFllllIlIIIIIIlllllllllllllllllllllllllllll..llllll.....llllllllll',
  '...................FFFFFFFFFFFFFFlIIIIIIIIIIlllllllllllllllllllllllllllll.....ll......llllllllll',
  '...................FFFFFFFFFFFFFIIIIIIIIIII.lllllllllllllllllllllllllll......llll....lllllllllll',
  '...................FFFFFFFFFFFFFFIIIIIIIII..l.lllllllllllllllllllllllll......llllll.llllllllllll',
  '..................FFFFFFFFFFFFFFFIIIIIIIII....lllllllllllllllllllllllll.......ll.....lllllllllll',
  '..................FFFFFFFFFFFFFFIIIIIIIIII....llllllllllllllllllllllll........l.......llllllllll',
  '..................FFFFFFFFFFFFFFFFI...IIII.....lllllllllllllllllllllll..................llllllll',
  '.......S..S.......FFFFFFFFFFFFFFF.....IIIIII....llllllllllllllllllllll...................lllllll',
  '.....SSSSSSSSSSSSSFFFFFFFF....FF.......IIIII......lllllllllllllllllll.....................llllll',
  '.....SSSSSSSSSSSSSSFFFFFFF.............IIIII.......lllllllllllllllll.......................lllll',
  '......SSSSSSSSSSSSSSSSSSFS.........FF...IIIII........lllllllllllllll........................llll',
  '.....SSSSSSSSSSSSSSSSSSSSS.........FF....IIIII.......llllllllllllllll...........l...........llll',
  '.....SSSSSSSSSSSSSSSSSSSS...........F.....IIIIII......lllllllllllllll.......lllll...........llll',
  '......SSSSSSSSSSSSSSSSSS....................IIIII.....llllllllllllllll....llllllllll.......lllll',
  '......SSSSSSSSSSSSSSSS.............II........IIIIII...llllllll...lll...lllllllllllllllllllllllll',
  '.....SSSSSSSSSSSSSSSS..............II.........IIIIII..lllll.l...l...l.llllllllllllllllllllllllll',
  '.....SSSSSSSSSSSSSSSS......S.......II..........II..I...llll..l....llllllllllllllllllllllllllllll',
  '.....SSSSSSSSSSSSSSS.....S.........II...........I.....llllll.....lllllllllllllllllllllllllllllll',
  '.....SSSSSSSSSSSSSSS...............II...........II......lllll....lllllllllllllllllllllllllllllll',
  '....SSSSSSSSSSSSSSSSS...........................I.......lll.l......lllllllllllllllllllllllllllll',
  '......SSSSSSSSSSSSSS............................I........lllll.....lllllllllllllllllllllllllllll',
  '.....SSSSSSSSSSSSSS.......................II..II.........ll.lll....lllllllllllllllllllllllllllll',
  '.....SSSSSSSSSSSSSS.......................IIIII..........lll...l..llllllllllllllllllllllllllllll',
  '.....SSSSSSSSSSSSS..........................III...........ll........llllllllllllllllllllllllllll',
];

/** Coordenadas de una ciudad (lon, lat) → celda del mapa (puede tener decimales) */
export function cell(lon: number, lat: number): [number, number] {
  return [((lon - EU_LON0) / (EU_LON1 - EU_LON0)) * EU_W, ((EU_LAT1 - lat) / (EU_LAT1 - EU_LAT0)) * EU_H];
}

export const PLACES: Record<string, [number, number]> = {
  London: [-0.1, 51.5], Paris: [2.35, 48.85], Orleans: [1.9, 47.9], Reims: [4.03, 49.25], Bruges: [3.2, 51.2],
  Lubeck: [10.7, 53.9], Hamburg: [10.0, 53.55], Venice: [12.3, 45.4], Genoa: [8.9, 44.4], Bologna: [11.3, 44.5],
  Oxford: [-1.25, 51.75], Cambridge: [0.12, 52.2], Salamanca: [-5.66, 40.96], Salerno: [14.77, 40.68], Caffa: [35.4, 45.03],
  Messina: [15.55, 38.19], Constantinople: [28.97, 41.01], Lisbon: [-9.14, 38.72], Troyes: [4.07, 48.3], Marseille: [5.37, 43.3],
  Barcelona: [2.17, 41.39], Valencia: [-0.38, 39.47], Rome: [12.5, 41.9], Florence: [11.25, 43.77], Strasbourg: [7.75, 48.58],
  Danzig: [18.65, 54.35], Riga: [24.1, 56.95], Seville: [-5.99, 37.39],
};
