// ──────────────────────────────────────────────────────────────
// Sprites pixel art para los vídeos de JARVIS.
// Cada sprite es una cuadrícula de letras: cada letra es un píxel
// con el color de la paleta; '.' es transparente.
// ──────────────────────────────────────────────────────────────

export interface Sprite { rows: string[]; pal: Record<string, string> }

const SKIN = '#f2c79b';
const INK = '#2b2118';

// ── Personas: cuerpo base 12×18 + gorros/pelo/delantal superpuestos ──
const BODY = [
  '............',
  '............',
  '...HHHHHH...',
  '...HSSSSH...',
  '...SESSES...',
  '...SSSSSS...',
  '....SMMS....',
  '.....SS.....',
  '...CCCCCC...',
  '..CCCCCCCC..',
  '.SCCCCCCCCS.',
  '.SCCCCCCCCS.',
  '..CDDDDDDC..',
  '..CCCCCCCC..',
  '..CCCCCCCC..',
  '...LL..LL...',
  '...LL..LL...',
  '..BBB..BBB..',
];

const OVER: Record<string, string[]> = {
  crown: ['...Y.YY.Y...', '...YYYYYY...', '...YRYYRY...'],
  straw: ['............', '....TTTT....', '.TTTTTTTTTT.'],
  cap: ['............', '...KKKKK....', '...KKKKKKK..'],
  beret: ['............', '..KKKKKKK...', '..KKKKKKKK..'],
  helmet: ['....GGGG....', '...GGGGGG...', '...GGGGGG...', '...GSSSSG...'],
  hood: ['............', '....OOOO....', '...OOOOOO...', '..OOSSSSOO..', '..OSESSESO..', '..OSSSSSSO..', '..OOSMMSOO..', '...OOSSOO...'],
  long: ['............', '............', '...HHHHHH...', '..HHSSSSHH..', '..HSESSESH..', '..HSSSSSSH..', '..HHSMMSHH..', '..HH.SS.HH..', '..HHCCCCHH..'],
  bob: ['............', '............', '..HHHHHHHH..', '..HHSSSSHH..', '..HSESSESH..', '..HSSSSSSH..'],
  veil: ['............', '....VVVV....', '...VVVVVV...', '..VVSSSSVV..', '..VSESSESV..', '..VSSSSSSV..', '..VVSMMSVV..', '..VV.SS.VV..'],
};
const APRON = ['', '', '', '', '', '', '', '', '', '....AAAA....', '...AAAAAA...', '...AAAAAA...', '...AAAAAA...', '...AAAAAA...', '...AAAAAA...'];
const SPOTS = ['', '', '', '', '...X....X...', '', '', '', '', '....X...X...', '.X.......X..', '......X.....', '', '...X........'];
const BIG = ['', '', '', '', '', '', '', '', '..CCCCCCCC..', '.CCCCCCCCCC.', 'SCCCCCCCCCCS', 'SCCCCCCCCCCS', '.CDDDDDDDDC.', '.CCCCCCCCCC.', '.CCCCCCCCCC.'];
const CAPE = ['', '', '', '', '', '', '', '', 'RR........RR', 'RR........RR', 'RR........RR', 'RR........RR', 'RR........RR', 'RR........RR', 'RR........RR', 'RR........RR', 'RR........RR'];
const RAGS = ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '..C.C..C.C..'];

function overlay(base: string[], over: string[]): string[] {
  return base.map((row, y) => {
    const o = over[y];
    if (!o) return row;
    return row.split('').map((c, x) => (o[x] && o[x] !== '.' ? o[x] : c)).join('');
  });
}

interface PersonOpts {
  hat?: keyof typeof OVER; hair?: string; skin?: string; robe: string; trim: string; legs?: string; shoes?: string;
  apron?: string; spots?: boolean; big?: boolean; cape?: string; rags?: boolean; extra?: Record<string, string>;
}

function person(o: PersonOpts): Sprite {
  let rows = [...BODY];
  if (o.big) rows = overlay(rows, BIG);
  if (o.cape) rows = overlay(rows, CAPE);
  if (o.hat) rows = overlay(rows, OVER[o.hat]);
  if (o.apron) rows = overlay(rows, APRON);
  if (o.spots) rows = overlay(rows, SPOTS);
  if (o.rags) rows = overlay(rows, RAGS);
  return {
    rows,
    pal: {
      H: o.hair ?? '#5a3a1e', S: o.skin ?? SKIN, E: INK, M: '#b5524a', C: o.robe, D: o.trim,
      L: o.legs ?? '#4a3a2a', B: o.shoes ?? '#2b2118', Y: '#f2c230', R: o.cape ?? '#c0392b', T: '#e0b04f',
      K: '#7a4a2a', G: '#9aa3ab', O: '#7b5a3c', A: o.apron ?? '#e8dcc0', X: '#1d1d1d', V: '#f4f1ea', ...(o.extra ?? {}),
    },
  };
}

// ── Objetos (16×16 salvo indicación) ──
const OBJ: Record<string, Sprite> = {
  wheat: {
    rows: [
      '..W....W....W...', '.WWW..WWW..WWW..', '..W....W....W...', '.WWW..WWW..WWW..', '..W....W....W...', '.WWW..WWW..WWW..',
      '..g....g....g...', '..g....g....g...', '...g...g...g....', '...g...g...g....', '....g..g..g.....', '.....YYYYYY.....',
      '.....g.g.g......', '....g..g..g.....', '...g...g...g....', '................',
    ],
    pal: { W: '#e7b23a', g: '#7f9a3a', Y: '#b07d1e' },
  },
  plough: {
    rows: [
      '................', 'BB..............', '.BB.............', '..BB............', '...BB...........', '....BB..........',
      '.....BBBBBBBBBB.', '......BBBBBBBBB.', '.......B.....B..', '......MMM...BBB.', '.....MMMM..B...B', '....MMMMM..B.W.B',
      '...MMMMM...B...B', '............BBB.', '................', '................',
    ],
    pal: { B: '#7a4a2a', M: '#8e959c', W: '#5d6a72' },
  },
  mill: {
    rows: [
      '......WWWW......', '....WW.WW.WW....', '...W...WW...W...', '..W....WW....W..', '..WWWWWWWWWWWW..', '..W....WW....W..',
      '...W...WW...W...', '....WW.WW.WW....', '......WWWW......', 'SSSSSSSS........', 'SrrrrrrS..~~~~..', 'SrrSSrrS.~~~~~~.',
      'SrrSSrrS~~~~~~~~', 'SSSSSSSS~~~~~~~~', '~~~~~~~~~~~~~~~~', '~~~~~~~~~~~~~~~~',
    ],
    pal: { W: '#7a4a2a', S: '#9aa3ab', r: '#c9cfd4', '~': '#3d8fd1' },
  },
  tree: {
    rows: [
      '.....GGGGG......', '...GGGGGGGGG....', '..GGGGgGGGGGG...', '.GGGgGGGGGgGGG..', '.GGGGGGGgGGGGG..', 'GGGgGGGGGGGGgGG.',
      '.GGGGGgGGGGGGG..', '..GGGGGGGgGGG...', '....GGGGGGG.....', '......TTT.......', '......TTT.......', '......TTT.......',
      '......TTT.......', '.....TTTTT......', '................', '................',
    ],
    pal: { G: '#3f8a3a', g: '#2c6b2a', T: '#7a4a2a' },
  },
  stump: {
    rows: [
      '................', '................', '................', '................', '................', '................',
      '................', '................', '................', '....tttttttt....', '....TTTTTTTT....', '....TtTTTTtT....',
      '....TTTTTTTT....', '...TTTTTTTTTT...', '................', '................',
    ],
    pal: { T: '#7a4a2a', t: '#e0b77a' },
  },
  coin: {
    rows: [
      '................', '.....YYYYYY.....', '...YYyyyyyyYY...', '..YyyYYYYYYyyY..', '..YyYYyyyyYYyY..', '.YyYYyYYYYyYYyY.',
      '.YyYYyYYYYYYYyY.', '.YyYYyYYYYYYYyY.', '.YyYYyYYYYyYYyY.', '..YyYYyyyyYYyY..', '..YyyYYYYYYyyY..', '...YYyyyyyyYY...',
      '.....YYYYYY.....', '................', '................', '................',
    ],
    pal: { Y: '#d9a21b', y: '#f6d35b' },
  },
  bag: {
    rows: [
      '................', '......BBBB......', '.......BB.......', '......BBBB......', '.....BBBBBB.....', '....BBBBBBBB....',
      '...BBBBYYBBBB...', '...BBBYBBBBBB...', '...BBBBYYBBBB...', '...BBBBBBYBBB...', '...BBBBYYBBBB...', '....BBBBBBBB....',
      '.....BBBBBB.....', '................', '................', '................',
    ],
    pal: { B: '#8a5a2b', Y: '#f2c230' },
  },
  ship: {
    rows: [
      '.......M........', '.......MWWW.....', '.......MWWWW....', '.......MWWWWW...', '.......MWWWWWW..', '...F...MWWWWWW..',
      '...FF..MWWWWW...', '...FFF.MWWWW....', '.......M........', 'BBBBBBBBBBBBBBB.', '.BBBBBBBBBBBBB..', '..BBBBBBBBBBB...',
      '~~~~~~~~~~~~~~~~', '.~~~..~~~..~~~..', '................', '................',
    ],
    pal: { M: '#5a3a1e', W: '#f4f1ea', F: '#c0392b', B: '#7a4a2a', '~': '#3d8fd1' },
  },
  house: {
    rows: [
      '.......RR.......', '......RRRR......', '.....RRRRRR.....', '....RRRRRRRR....', '...RRRRRRRRRR...', '..RRRRRRRRRRRR..',
      '.RRRRRRRRRRRRRR.', '..WWWWWWWWWWWW..', '..WKWWWWWWWKWW..', '..WKKWBBBWKKWW..', '..WWWWBBBWWWWW..', '..WKWWBBBWWKWW..',
      '..WKKWBbBWKKWW..', '..WWWWBBBWWWWW..', '..WWWWBBBWWWWW..', '................',
    ],
    pal: { R: '#a5452f', W: '#e8d2a6', K: '#6b4a2a', B: '#6b4a2a', b: '#f2c230' },
  },
  stonehouse: {
    rows: [
      '.......RR.......', '......RRRR......', '.....RRRRRR.....', '....RRRRRRRR....', '...RRRRRRRRRR...', '..SSSSSSSSSSSS..',
      '..SsSSSsSSSSsS..', '..SSSSSSSSSSSS..', '..SSkkSSSSkkSS..', '..SSkkSSSSkkSS..', '..SsSSSSSSSsSS..', '..SSSSDDDDSSSS..',
      '..SSSSDDDDSSSS..', '..SsSSDDDDSSsS..', '..SSSSDDDDSSSS..', '................',
    ],
    pal: { R: '#5d6a72', S: '#b9b4a8', s: '#9a958a', k: '#3a4a5a', D: '#6b4a2a' },
  },
  church: {
    rows: [
      '.......YY.......', '......YYYY......', '.......YY.......', '......SSSS......', '......SkkS......', '......SSSS......',
      '.....RRRRRR.....', '...SSSSSSSSSS...', '..SSSSSSSSSSSS..', '..SkkSSSSSSkkS..', '..SkkSSSSSSkkS..', '..SSSSSDDSSSSS..',
      '..SSSSDDDDSSSS..', '..SSSSDDDDSSSS..', '..SSSSDDDDSSSS..', '................',
    ],
    pal: { Y: '#d9a21b', S: '#b9b4a8', k: '#3a4a5a', R: '#5d6a72', D: '#6b4a2a' },
  },
  gate: {
    rows: [
      'S.S.S......S.S.S', 'SSSSS......SSSSS', 'SSSSS......SSSSS', 'SSSSSSSSSSSSSSSS', 'SsSSSSSSSSSSSSsS', 'SSSSSSDDDDSSSSSS',
      'SSSSSDDDDDDSSSSS', 'SsSSDDDDDDDDSsSS', 'SSSSDDDDDDDDSSSS', 'SSSSDDDDDDDDSSSS', 'SsSSDDDDDDDDSSsS', 'SSSSDDDDDDDDSSSS',
      'SSSSDDDDDDDDSSSS', 'SsSSDDDDDDDDSSsS', 'SSSSDDDDDDDDSSSS', '................',
    ],
    pal: { S: '#a8a294', s: '#8c877b', D: '#5a3a1e' },
  },
  stall: {
    rows: [
      'RWRWRWRWRWRWRWRW', 'RWRWRWRWRWRWRWRW', '.RWRWRWRWRWRWRW.', '.B............B.', '.B............B.', '.B..ooo..ggg..B.',
      '.B.ooooo.gggg.B.', '.BBBBBBBBBBBBBB.', '.BbbbbbbbbbbbbB.', '.BbbbbbbbbbbbbB.', '.BBBBBBBBBBBBBB.', '.B............B.',
      '.B............B.', '.B............B.', '................', '................',
    ],
    pal: { R: '#c0392b', W: '#f4f1ea', B: '#7a4a2a', b: '#a8743f', o: '#e8862a', g: '#7f9a3a' },
  },
  pig: {
    rows: [
      '................', '................', '................', '................', '..P..........P..', '.PPP.......PPP..',
      '.PPPPPPPPPPPPP..', 'PPEPPPPPPPPPPPP.', 'nnPPPPPPPPPPPPPt', 'nnPPPPPPPPPPPP.t', 'PPPPPPPPPPPPPPt.', '.PPPPPPPPPPPPP..',
      '..PP..PP.PP..PP.', '..PP..PP.PP..PP.', '................', '................',
    ],
    pal: { P: '#f2a7b5', E: '#2b2118', n: '#d97b90', t: '#d97b90' },
  },
  chicken: {
    rows: [
      '................', '................', '....RR..........', '...RRR..........', '...WWWW.........', '..WEWWW.........',
      '.YYWWWW.........', '...WWWWW...WW...', '...WWWWWWWWWW...', '...WWWWWWWWW....', '....WWWWWWW.....', '.....WWWWW......',
      '......Y.Y.......', '.....YY.YY......', '................', '................',
    ],
    pal: { R: '#c0392b', W: '#f4f1ea', E: '#2b2118', Y: '#e8a32a' },
  },
  rat: {
    rows: [
      '................', '................', '................', '................', '................', '................',
      '................', '..pp............', '.GGGGGGGG.......', 'GEGGGGGGGG......', 'nGGGGGGGGGG.....', '.GGGGGGGGGGtttt.',
      '..G.G...G.G...tt', '................', '................', '................',
    ],
    pal: { G: '#6f6a64', E: '#c0392b', n: '#f2a7b5', p: '#f2a7b5', t: '#f2a7b5' },
  },
  fire: {
    rows: [
      '.......R........', '......RR...R....', '.....RRR..RR....', '....RRRRR.RRR...', '...RRROORRRRR...', '...RROOOORROR...',
      '..RRROOYOORORR..', '..RROOYYYOOORR..', '..RROYYYYYOORR..', '..RROYYWYYYORR..', '..RROOYYYYOORR..', '...RROOOOOORR...',
      '....RRRRRRRR....', '................', '................', '................',
    ],
    pal: { R: '#d4452b', O: '#ef8a2b', Y: '#f6d35b', W: '#fff6d8' },
  },
  crown: {
    rows: [
      '................', '................', '................', '..Y....Y....Y...', '..YY..YYY..YY...', '..YYY.YYY.YYY...',
      '..YYYYYYYYYYY...', '..YRYYYBYYYRY...', '..YYYYYYYYYYY...', '..yyyyyyyyyyy...', '................', '................',
      '................', '................', '................', '................',
    ],
    pal: { Y: '#f2c230', y: '#c9961a', R: '#c0392b', B: '#3d8fd1' },
  },
  scroll: {
    rows: [
      '................', '..PPPPPPPPPPP...', '.PppppppppppPP..', '..PpkkkkkkkpP...', '..PppppppppppP..', '..PpkkkkkkkppP..',
      '..PppppppppppP..', '..PpkkkkkppppP..', '..PppppppppppP..', '..PpkkkkkkkppP..', '..PppppppRRppP..', '..PppppppRRppP..',
      '.PPPPPPPPPPPPP..', '..PPPPPPPPPPP...', '................', '................',
    ],
    pal: { P: '#c9a86a', p: '#f1e2bd', k: '#6b5a3a', R: '#c0392b' },
  },
  book: {
    rows: [
      '................', '................', '..RRRRRRRRRRR...', '..RYYYYYYYYYR...', '..RYRRRRRRRYRW..', '..RYRRYYYRRYRW..',
      '..RYRRYRYRRYRW..', '..RYRRYYYRRYRW..', '..RYRRRRRRRYRW..', '..RYYYYYYYYYRW..', '..RRRRRRRRRRRW..', '...WWWWWWWWWWW..',
      '................', '................', '................', '................',
    ],
    pal: { R: '#8a2b2b', Y: '#d9a21b', W: '#f1e2bd' },
  },
  sun: {
    rows: [
      '.......Y........', '...Y...Y...Y....', '....Y.....Y.....', '......YYY.......', '.....YYYYY......', 'YY..YYYYYYY..YY.',
      '....YYYYYYY.....', '.....YYYYY......', '......YYY.......', '....Y.....Y.....', '...Y...Y...Y....', '.......Y........',
      '................', '................', '................', '................',
    ],
    pal: { Y: '#f6c33b' },
  },
  cloud: {
    rows: [
      '................', '.....WWWW.......', '...WWWWWWWW.....', '..WWWWWWWWWWW...', '.WWWWWWWWWWWWW..', 'WWWWWWWWWWWWWWW.',
      '.GGGGGGGGGGGGG..', '..B...B...B.....', '.B...B...B...B..', '....B...B...B...', '...B...B...B....', '..B...B...B...B.',
      '................', '................', '................', '................',
    ],
    pal: { W: '#c7ccd1', G: '#8e959c', B: '#3d8fd1' },
  },
  grave: {
    rows: [
      '................', '......SSSS......', '......SSSS......', '...SSSSSSSSSS...', '...SSSSSSSSSS...', '......SSSS......',
      '......SSSS......', '......SSSS......', '......SSSS......', '......SSSS......', '......SSSS......', '....GGGGGGGG....',
      '..GGGGGGGGGGGG..', '................', '................', '................',
    ],
    pal: { S: '#9aa3ab', G: '#5b7a3a' },
  },
  sword: {
    rows: [
      '..............W.', '.............WW.', '............WW..', '...........WW...', '..........WW....', '.........WW.....',
      '........WW......', '.......WW.......', '..Y...WW........', '...Y.WW.........', '....YW..........', '....BY..........',
      '...B..Y.........', '..B.............', '.B..............', '................',
    ],
    pal: { W: '#d6dce1', Y: '#c9961a', B: '#5a3a1e' },
  },
  flagEN: {
    rows: [
      'P...............', 'PWWWWWRRWWWWWW..', 'PWWWWWRRWWWWWW..', 'PWWWWWRRWWWWWW..', 'PRRRRRRRRRRRRR..', 'PRRRRRRRRRRRRR..',
      'PWWWWWRRWWWWWW..', 'PWWWWWRRWWWWWW..', 'PWWWWWRRWWWWWW..', 'P...............', 'P...............', 'P...............',
      'P...............', 'P...............', 'P...............', 'P...............',
    ],
    pal: { P: '#7a4a2a', W: '#f4f1ea', R: '#c0392b' },
  },
  flagFR: {
    rows: [
      'P...............', 'PBBBBBBBBBBBBB..', 'PBBYBBBBBBYBBB..', 'PBYYYBBBBYYYBB..', 'PBBYBBBBBBYBBB..', 'PBBBBBYBBBBBBB..',
      'PBBBBYYYBBBBBB..', 'PBBBBBYBBBBBBB..', 'PBBBBBBBBBBBBB..', 'P...............', 'P...............', 'P...............',
      'P...............', 'P...............', 'P...............', 'P...............',
    ],
    pal: { P: '#7a4a2a', B: '#2f57a8', Y: '#f2c230' },
  },
  hammer: {
    rows: [
      '................', '...GGGGGG.......', '..GGGGGGGG......', '..GGGGGGGG......', '...GGGBGG.......', '......B.........',
      '......B.........', '......B.........', '......B.........', '......B.........', '......B.........', '......B.........',
      '................', '................', '................', '................',
    ],
    pal: { G: '#8e959c', B: '#7a4a2a' },
  },
  bread: {
    rows: [
      '................', '................', '................', '................', '....BBBBBBBB....', '..BBbBBbBBbBBB..',
      '.BBBBbBBbBBbBBB.', '.BBBBBBBBBBBBBB.', '.BBBBBBBBBBBBBB.', '..BBBBBBBBBBBB..', '................', '................',
      '................', '................', '................', '................',
    ],
    pal: { B: '#c7873a', b: '#f1d29a' },
  },
  window: {
    rows: [
      '......SSSS......', '....SSrrbbSS....', '...SrrrbbbyyS...', '...SrrbbbyyyS...', '..SbbbyyyrrrbS..', '..SbbyyyrrrbbS..',
      '..SSSSSSSSSSSS..', '..SgggSbbSrrrS..', '..SggbSbbSrryS..', '..SgbbSbySrryS..', '..SbbySyySryyS..', '..SbyySyySyybS..',
      '..SyyrSybSybbS..', '..SyrrSbbSbbgS..', '..SSSSSSSSSSSS..', '................',
    ],
    pal: { S: '#3a3a3a', r: '#d4452b', b: '#3d6fd1', y: '#f2c230', g: '#3f8a3a' },
  },
  gargoyle: {
    rows: [
      '................', '..G........G....', '..GG......GG....', '...GGGGGGGG.....', '..GGEGGGGEGG....', '..GGGGGGGGGG....',
      '.GGgggGGgggGG...', 'BBGGWGWGWGGGGBBB', 'BBBGGGGGGGGGBBBB', '...GGGGGGGG.....', '..GGG....GGG....', '..GG......GG....',
      '...~............', '...~...........~', '...~............', '................',
    ],
    pal: { G: '#8a8f86', g: '#5d625b', E: '#c0392b', W: '#f4f1ea', B: '#a8a294', '~': '#3d8fd1' },
  },
  university: {
    rows: [
      '.......YY.......', '......SSSS......', '.....SSSSSS.....', '..SSSSSSSSSSSS..', '.SSSSSSSSSSSSSS.', 'RRRRRRRRRRRRRRRR',
      '.SWSSWSSWSSWSWS.', '.SWSSWSSWSSWSWS.', '.SWSSWSSWSSWSWS.', '.SWSSWSDDSSWSWS.', '.SWSSWSDDSSWSWS.', '.SWSSWSDDSSWSWS.',
      'SSSSSSSSSSSSSSSS', '................', '................', '................',
    ],
    pal: { Y: '#d9a21b', S: '#d8cdb5', W: '#8a7a5a', R: '#8a2b2b', D: '#5a3a1e' },
  },
};

// Catedrales (24 de ancho)
OBJ.romanesque = {
  rows: [
    '..........SSSS..........', '.........SSSSSS.........', '.........SSkkSS.........', '.........SSkkSS.........', '.........SSSSSS.........',
    '......SSSSSSSSSSSS......', '.....SSSSSSSSSSSSSS.....', '....SSSSSSSSSSSSSSSS....', '...SSSSSSSSSSSSSSSSSS...',
    '..SSSSSSSSSSSSSSSSSSSS..', '..SSSSSSSSkkSSSSSSSSSS..', '..SSkSSSSSkkSSSSSSkSSS..', '..SSkSSSSSSSSSSSSSkSSS..',
    '..SSSSSSSSSSSSSSSSSSSS..', '..SSSSSSSDDDDSSSSSSSSS..', '..SSSSSSDDDDDDSSSSSSSS..', '..SSSSSSDDDDDDSSSSSSSS..',
    '..SSSSSSDDDDDDSSSSSSSS..', '..SSSSSSDDDDDDSSSSSSSS..', '........................',
  ],
  pal: { S: '#b59a73', k: '#3a3328', D: '#5a3a1e' },
};
OBJ.gothic = {
  rows: [
    '....S..............S....', '....S......S.......S....', '...SSS....SSS.....SSS...', '...SSS....SSS.....SSS...', '...SSS...SSSSS....SSS...',
    '..SSSSS..SSSSS...SSSSS..', '..SSkSS..SSSSS...SSkSS..', '..SSkSS.SSSSSSS..SSkSS..', '..SSSSS.SSSSSSS..SSSSS..',
    '..SSSSSSSSSSSSSSSSSSSS..', '..SSSSSSSSrbySSSSSSSSS..', '..SSkSSSSrbyyrSSSSkSSS..', '..SSkSSSSbyyrbSSSSkSSS..',
    '..SSkSSSSSbrbSSSSSkSSS..', '..SSSSSSSSSSSSSSSSSSSS..', '..SSkSSSSSSDDSSSSSkSSS..', '..SSkSSSSSDDDDSSSSkSSS..',
    '..SSkSSSSDDDDDDSSSkSSS..', '..SSSSSSSDDDDDDSSSSSSS..', '..SSSSSSSDDDDDDSSSSSSS..', '..SSSSSSSDDDDDDSSSSSSS..',
    '........................',
  ],
  pal: { S: '#c9c2b0', k: '#3d6fd1', D: '#5a3a1e', r: '#d4452b', b: '#3d6fd1', y: '#f2c230' },
};

const PEOPLE: Record<string, Sprite> = {
  king: person({ hat: 'crown', robe: '#f2c230', trim: '#5b2f8a', cape: '#c0392b', legs: '#5b2f8a', hair: '#6b3a1a' }),
  queen: person({ hat: 'long', robe: '#5b2f8a', trim: '#f2c230', cape: '#c0392b', hair: '#3a2410', legs: '#5b2f8a' }),
  peasant: person({ hat: 'straw', robe: '#8a6a3c', trim: '#5a3a1e', legs: '#6b5a3a' }),
  peasantW: person({ hat: 'veil', robe: '#6b7a3a', trim: '#4a5a2a', legs: '#6b7a3a' }),
  merchant: person({ hat: 'beret', robe: '#2f7a4a', trim: '#f2c230', big: true, legs: '#1f4a2a', extra: { K: '#8a2b2b' } }),
  bourgeois: person({ hat: 'beret', robe: '#8a2b2b', trim: '#f2c230', big: true, cape: '#5a3a2a', extra: { K: '#2b2118' } }),
  noble: person({ hat: 'beret', robe: '#3d5aa8', trim: '#f2c230', cape: '#6b3a8a', extra: { K: '#3d5aa8' } }),
  lownoble: person({ robe: '#6a6a8a', trim: '#4a4a6a', hair: '#7a5a2a' }),
  master: person({ hat: 'cap', robe: '#3d5aa8', trim: '#2b3a6a', apron: '#c9a86a' }),
  journeyman: person({ hat: 'cap', robe: '#7a5a8a', trim: '#4a3a5a', apron: '#d8cdb5', extra: { K: '#4a6a3a' } }),
  apprentice: person({ robe: '#c97a3a', trim: '#7a4a2a', hair: '#c9862a' }),
  commoner: person({ robe: '#8a7a5a', trim: '#5a4a3a' }),
  beggar: person({ robe: '#7a7064', trim: '#5a5248', rags: true, hair: '#6b6b6b' }),
  monk: person({ hat: 'hood', robe: '#7b5a3c', trim: '#5a3a1e' }),
  student: person({ hat: 'cap', robe: '#2b2b3a', trim: '#8a2b2b', hair: '#3a2410', extra: { K: '#2b2b3a' } }),
  professor: person({ hat: 'cap', robe: '#8a2b2b', trim: '#f2c230', big: true, hair: '#9a9a9a', extra: { K: '#2b2b3a' } }),
  knight: person({ hat: 'helmet', robe: '#9aa3ab', trim: '#5d6a72', legs: '#7a838b' }),
  soldierEN: person({ hat: 'helmet', robe: '#c0392b', trim: '#f4f1ea', legs: '#7a838b' }),
  soldierFR: person({ hat: 'helmet', robe: '#2f57a8', trim: '#f2c230', legs: '#7a838b' }),
  joan: person({ hat: 'bob', robe: '#b8c0c8', trim: '#2f57a8', legs: '#9aa3ab', hair: '#3a2410' }),
  sick: person({ robe: '#c9c2b0', trim: '#8a8478', spots: true, skin: '#d8c3a0' }),
};

export const SPRITES: Record<string, Sprite> = { ...OBJ, ...PEOPLE };

/** Rectángulos SVG de un sprite (agrupa píxeles seguidos del mismo color en la fila) */
export function spriteRects(name: string): { x: number; y: number; w: number; c: string }[] {
  const s = SPRITES[name];
  if (!s) return [];
  const out: { x: number; y: number; w: number; c: string }[] = [];
  s.rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.' || !s.pal[ch]) { x++; continue; }
      let w = 1;
      while (row[x + w] === ch) w++;
      out.push({ x, y, w, c: s.pal[ch] });
      x += w;
    }
  });
  return out;
}

export function spriteSize(name: string): { w: number; h: number } {
  const s = SPRITES[name];
  return s ? { w: Math.max(...s.rows.map((r) => r.length)), h: s.rows.length } : { w: 0, h: 0 };
}
