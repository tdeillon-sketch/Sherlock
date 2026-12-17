// ═══════════════════════════════════════════════════════════════
//  ROOMS — what is seen in each of the nine windows of the Home screen:
//  someone busy living in their own way. One dark shape on a lit
//  background, drawn in a 100 x 100 square standing on its floor (y = 100).
//  INK and LIGHT are replaced by colours in components/House.tsx.
// ═══════════════════════════════════════════════════════════════

const line = (d: string, w = 7) =>
  `<path d="${d}" stroke="INK" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const head = (x: number, y: number, r = 7.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="INK"/>`;
const shape = (d: string) => `<path d="${d}" fill="INK"/>`;
const balloon = (x: number, y: number, rx: number, ry: number) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="INK"/>`;

export const ROOMS: string[] = [
  // 1 — straightens a picture, above a tidy shelf
  head(34, 38) + line('M34 52V73', 13) + line('M30 78V100M38 78V100', 6.5) + line('M37 51L57 38', 5.5) + line('M37 57L58 47', 5.5)
    + '<rect x="58" y="22" width="28" height="23" rx="1.5" fill="none" stroke="INK" stroke-width="3.5"/>' + shape('M62 41l7-9 5 6 3-3 5 6z')
    + line('M60 69H90', 3) + shape('M64 57h4v11h-4zM70 57h4v11h-4zM76 57h4v11h-4zM82 57h4v11h-4z'),
  // 2 — bends over someone smaller
  head(43, 34) + line('M40 49C37 60 37 68 38 74', 14) + line('M35 78V100M43 78V100', 6.5) + line('M44 50C54 54 58 58 61 64', 6)
    + head(64, 57, 6.5) + line('M64 70V82', 11) + line('M61 86V100M67 86V100', 5.5) + line('M60 70L48 66', 5)
    + shape('M50 14c3-5 10-2 8 3-1 3-5 5-8 8-3-3-7-5-8-8-2-5 5-8 8-3z'),
  // 3 — at the top of the stepladder, hangs a star
  head(47, 30) + line('M46 44V60', 12) + line('M43 63L40 73M50 63L52 73', 6) + line('M50 43L62 24', 5.5) + line('M42 44L36 56', 5.5)
    + line('M46 76L32 100M46 76L60 100', 3.5) + line('M38 76H56', 4) + line('M41 86H52M36 94H56', 2.5)
    + shape('M67 8l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7-5.2-4.8 7-.8z'),
  // 4 — sits looking at the moon
  shape('M72 12a15 15 0 1 0 12 24a13 13 0 0 1-12-24z') + head(34, 47) + line('M32 61C30 70 31 78 33 84', 12) + line('M35 85L53 68L60 88', 6.5)
    + line('M36 62L50 70', 5) + line('M10 93H90', 5) + line('M20 93V100M80 93V100', 4),
  // 5 — reads in an armchair, under the lamp
  shape('M20 58c0-5 3-8 8-8s8 3 8 8v22h32c4 0 6 3 6 6v8H20z') + head(45, 48) + line('M44 61V76', 11) + line('M46 80H62V96', 6.5) + line('M47 64L58 66', 5)
    + shape('M56 56l10-3v14l-10 3zM67 53l10 3v14l-10-3z') + line('M84 34V98M77 99H91', 2.5) + shape('M76 34l4-14h9l4 14z') + line('M24 94V100M70 94V100', 4),
  // 6 — keeps watch with a lantern and a dog
  head(40, 36) + line('M40 50V72', 13) + line('M36 76V100M44 76V100', 6.5) + line('M44 50L58 46', 5.5) + line('M36 51L31 66', 5.5)
    + line('M58 46V50', 2) + shape('M53 52h11l2 14H51z') + '<path d="M58.5 56v6" stroke="LIGHT" stroke-width="3" stroke-linecap="round"/>'
    + shape('M66 100V88c0-6 3-9 7-10l2-8 4 3 8 2c1 4-1 6-5 6 2 6 4 12 3 19z') + line('M66 97C60 96 59 91 61 88', 3),
  // 7 — leaps, balloons in hand
  head(40, 42) + line('M41 55L44 68', 12) + line('M42 71L32 80L24 76M47 71L58 78L60 89', 6) + line('M44 54L59 41', 5.5) + line('M37 55L24 45', 5.5)
    + line('M59 41L64 28M59 41L78 34M59 41L52 22', 1.5) + balloon(66, 18, 8.5, 10.5) + balloon(83, 27, 7.5, 9.5) + balloon(50, 13, 7, 9)
    + line('M26 98H60', 2),
  // 8 — stands in the open doorway
  head(50, 30, 8.5) + shape('M33 45c4-4 30-4 34 0l-5 28H38z') + line('M43 74L36 100M57 74L64 100', 8) + line('M35 47L24 58L37 66M65 47L76 58L63 66', 6)
    + line('M12 100V14H88V100', 3.5),
  // 9 — rests in a hammock, the cat below
  line('M8 34C26 72 74 72 92 34', 4) + head(27, 47, 7) + line('M36 56C48 63 58 62 70 54L78 46', 9) + line('M8 20V100M92 20V100', 4)
    + shape('M40 100c-3-10 4-16 13-15 6 0 9 2 10 5l1-6 4 3 4-3 1 8c0 4-3 5-5 5v3z') + line('M40 98C32 99 30 93 33 89', 3),
];

const person = (x: number, flip: 1 | -1) =>
  `<g transform="translate(${x} 0) scale(${flip} 1)">${head(0, 40) + line('M-1 54C-3 62 -3 70 -2 76', 13) + line('M0 79H17V97', 6.5) + line('M2 57L15 66', 5.5)}</g>`;

/** Who the test is about: first screen of the Quiz, in the same light. */
export const PEOPLE = {
  // In front of a mirror
  self: head(34, 40) + line('M34 54V74', 13) + line('M30 78V100M38 78V100', 6.5) + line('M37 54L48 64', 5.5) + line('M31 55L27 70', 5.5)
    + '<rect x="58" y="22" width="32" height="76" rx="16" fill="#fff" fill-opacity="0.28" stroke="INK" stroke-width="3.5"/>'
    + `<g opacity="0.45">${head(76, 42, 6.5) + line('M76 54V72', 11) + line('M72.5 76V95M79.5 76V95', 5.5) + line('M73 55L64 64', 5)}</g>`,
  // Hand in hand, the kite held by the smaller one
  child: head(34, 34) + line('M34 48V70', 13) + line('M30 74V100M38 74V100', 6.5) + line('M38 49L49 66', 5.5) + line('M30 49L26 64', 5.5)
    + head(62, 58, 6.5) + line('M62 70V82', 11) + line('M59 86V100M65 86V100', 5.5) + line('M59 71L49 66', 5) + line('M65 71L74 60', 5)
    + line('M74 60C80 48 74 40 82 30', 1.5) + shape('M84 8l9 12-9 13-9-13z') + line('M84 33l3 5-4 4', 1.5),
  // Two people talking on a bench
  close: `<g transform="translate(-6 8) scale(0.92)">${person(34, 1) + person(86, -1) + line('M16 86H104', 4.5) + line('M24 88V106M96 88V106', 4)
    + shape('M52 10h16a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5h-5l-5 6v-6h-6a5 5 0 0 1-5-5v-7a5 5 0 0 1 5-5z')}</g>`,
};

/** A test about someone close: who answers, and the phone changing hands. */
export const CLOSE = {
  // They answer: the phone in hand, with something to say
  answers: head(38, 42) + line('M38 56V75', 13) + line('M34 79V100M42 79V100', 6.5) + line('M42 57L57 62', 5.5) + line('M34 57L30 72', 5.5)
    + '<rect x="56" y="50" width="11" height="18" rx="2.5" fill="INK"/>' + line('M59.5 54.5H63.5', 1.5).replaceAll('INK', 'LIGHT')
    + shape('M56 12h26a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H67l-8 7v-7h-3a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6z')
    + line('M58 20H80M58 27H73', 2.5).replaceAll('INK', 'LIGHT'),
  // You describe them: notes in hand, looking at them
  observe: head(26, 42) + line('M26 56V75', 13) + line('M22 79V100M30 79V100', 6.5) + line('M30 58L42 64', 5.5)
    + shape('M39 54l12-3 4 15-12 3z') + line('M43.5 58.5L49 57M44.5 62L50 60.5', 1.5).replaceAll('INK', 'LIGHT')
    + line('M36 39H42M47 39H53M58 39H64', 2.5)
    + `<g opacity="0.6">${head(77, 42) + line('M77 56V75', 13) + line('M73 79V100M81 79V100', 6.5) + line('M73 58L68 72M81 58L86 72', 5.5)}</g>`,
  // From one hand to the other
  pass: head(22, 40) + line('M22 54V74', 13) + line('M18 78V100M26 78V100', 6.5) + line('M26 55L42 59', 5.5) + line('M18 55L14 70', 5.5)
    + head(78, 40) + line('M78 54V74', 13) + line('M74 78V100M82 78V100', 6.5) + line('M74 55L58 59', 5.5) + line('M82 55L86 70', 5.5)
    + '<rect x="43.5" y="46" width="13" height="22" rx="3" fill="INK"/>' + line('M47.5 51H52.5', 1.5).replaceAll('INK', 'LIGHT')
    + line('M50 26V36M38 29L42 37M62 29L58 37', 2.5),
};

/** The two ways into Testez-vous. */
export const DETECTIVES = {
  // A detective's cap, a magnifying glass
  training: head(38, 38) + shape('M28.5 35.5c0-13 19-13 19 0l6.5 2.5c.5 2-4 2.5-7 1H29c-3 1.5-7.5 1-7-1z') + head(38, 25, 2) + line('M38 52V73', 13) + line('M34 77V100M42 77V100', 6.5)
    + line('M42 53L56 62', 5.5) + line('M34 53L29 69', 5.5)
    + '<circle cx="69" cy="47" r="11" fill="none" stroke="INK" stroke-width="4"/>' + line('M61 55L56 62', 5),
  // In front of the board where the suspects are pinned
  casebook: head(27, 44) + line('M27 58V76', 13) + line('M23 80V100M31 80V100', 6.5) + line('M31 58L44 48', 5.5) + line('M23 58L19 73', 5.5)
    + '<rect x="46" y="16" width="46" height="50" rx="3" fill="none" stroke="INK" stroke-width="3.5"/>'
    + line('M58 30L79 35L64 53Z', 1.5) + head(58, 30, 4.5) + head(79, 35, 4.5) + head(64, 53, 4.5) + line('M69 66V100', 3.5),
};
