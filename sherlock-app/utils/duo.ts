// ═══════════════════════════════════════════════════════════════
//  DUO — who the two people are, how they are named in the texts, and which
//  text fits them. Pure functions: the screen only displays what is
//  returned here, and every pair can be checked by a script.
// ═══════════════════════════════════════════════════════════════

import type { FamilyMember } from '../constants/firebase';
import { centerOf, type Center, type Instinct } from '../constants/deepen';
import { TYPES } from '../constants/data';
import { duoText } from '../constants/duoTexts';
import type { Locale } from '../i18n';
import { deName } from './frenchName';

export type DuoRelation = 'parentChild' | 'adults' | 'children';
export type DuoMoment = 'stuck' | 'repair' | 'closer';
export type Voices = Partial<Record<Center, number>>;

export interface DuoPerson {
  /** The person holding the phone: spoken to as "vous". */
  reader: boolean;
  type: number;
  /** First name, or a common name ("votre enfant"), as written mid-sentence. */
  name: string;
  /** A common name takes a capital at the start of a sentence. */
  common: boolean;
  wing: number | null;
  instinct: Instinct | null;
  /** The loudest type of each centre, as far as it is known. */
  voices: Voices;
  /** Types that speak in this person, the main one first. */
  order: number[];
}

export const CENTER_ORDER: readonly Center[] = ['gut', 'heart', 'head'];

/** A pair of saved people: the adult first, you before anyone. */
export function orderPair(a: FamilyMember, b: FamilyMember): [FamilyMember, FamilyMember] {
  const rank = (m: FamilyMember) => (m.kind === 'self' ? 0 : m.kind === 'adult' ? 1 : 2);
  return rank(b) < rank(a) ? [b, a] : [a, b];
}

/** Every pair of the family, the closest to you first. */
export function familyPairs(members: readonly FamilyMember[]): [FamilyMember, FamilyMember][] {
  const typed = members.filter((m) => m.type != null && m.type >= 1 && m.type <= 9);
  const pairs: [FamilyMember, FamilyMember][] = [];
  typed.forEach((a, i) => typed.slice(i + 1).forEach((b) => pairs.push(orderPair(a, b))));
  const rank = ([a, b]: [FamilyMember, FamilyMember]) =>
    (a.kind === 'self' ? (b.kind === 'child' ? 0 : 1) : a.kind === 'child' ? 2 : b.kind === 'child' ? 3 : 4);
  return pairs.sort((p, q) => rank(p) - rank(q));
}

export function relationOf(a: 'adult' | 'child', b: 'adult' | 'child'): DuoRelation {
  if (a === 'child' && b === 'child') return 'children';
  return a === 'child' || b === 'child' ? 'parentChild' : 'adults';
}

/** What is known of the three centres: the main type always, then the
 *  triptych, then what was chosen on the screen. */
export function voicesOf(type: number, triptych: readonly number[] | null | undefined, picked?: Voices): Voices {
  const v: Voices = {};
  for (const n of triptych ?? []) v[centerOf(n)] = n;
  return { ...v, ...picked, [centerOf(type)]: type };
}

/** The voices of a person, the main one first; the wing when nothing else is
 *  known. */
export function orderOf(type: number, voices: Voices, triptych: readonly number[] | null | undefined, wing: number | null): number[] {
  const known = [type, ...(triptych ?? []), ...CENTER_ORDER.map((c) => voices[c])]
    .filter((n): n is number => n != null && Object.values(voices).includes(n));
  const unique = [...new Set(known)];
  return unique.length > 1 || wing == null ? unique : [type, wing];
}

// ── Names in the sentences ────────────────────────────────────────

const startsSentence = (text: string, at: number) => at === 0 || /[.?…](?:\s?["”»])?\s+$/.test(text.slice(0, at));
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** "de Léo", "d'Emma", "de votre enfant", "du 7". */
const ofPerson = (p: DuoPerson) => (p.common && p.name.startsWith('le ') ? `du ${p.name.slice(3)}` : deName(p.name));

/** Replace {name}/{deName} (the other person) and {a}/{deA}, {b}/{deB}. */
export function fill(text: string, people: { name?: DuoPerson; a?: DuoPerson; b?: DuoPerson }): string {
  const named = text.replace(/\{(name|deName|a|deA|b|deB)\}/g, (_m, key: string, at: number) => {
    const of = key.startsWith('de');
    const id = (of ? key.charAt(2).toLowerCase() + key.slice(3) : key) as 'name' | 'a' | 'b';
    const p = people[id];
    if (!p) return '';
    const word = of ? ofPerson(p) : p.name;
    // French "que" before a vowel ("ce qu'Emma vit"), marked for the line below.
    const elided = !of && /\bque $/i.test(text.slice(0, at)) && deName(word).startsWith("d'");
    return (elided ? '\u0000' : '') + (p.common && startsSentence(text, at) ? capital(word) : word);
  });
  // French "à le 7" is "au 7".
  return named.replace(/e \u0000/g, "'").replace(/(^|[\s(«“])([àÀ]) le (?=\d)/g, (_m, pre: string, a: string) => `${pre}${a === 'À' ? 'Au' : 'au'} `);
}

/** The name alone, as a label. */
export const label = (p: DuoPerson) => (p.common ? capital(p.name) : p.name);

// ── The texts of a pair ───────────────────────────────────────────

const low = (a: number, b: number) => `${Math.min(a, b)}-${Math.max(a, b)}`;

/** What already works between them. */
export function goodLine(rel: DuoRelation, a: DuoPerson, b: DuoPerson, locale: Locale): string {
  if (rel === 'parentChild') return fill(duoText(`good.${a.type}-${b.type}`, locale), { name: b });
  if (rel === 'adults') return duoText(`adultGood.${low(a.type, b.type)}`, locale);
  const [x, y] = a.type <= b.type ? [a, b] : [b, a];
  return fill(duoText(`kidsGood.${low(a.type, b.type)}`, locale), { a: x, b: y });
}

export function moveLine(p: DuoPerson, locale: Locale): string {
  return p.reader ? duoText(`move.you.${p.type}`, locale) : fill(duoText(`move.them.${p.type}`, locale), { name: p });
}

/** What `by` perhaps hears when `from` reacts their usual way. */
export const heardLine = (from: DuoPerson, by: DuoPerson, locale: Locale) =>
  duoText(`heard.${from.type}-${by.type}`, locale);

/** The way out of the loop: one line, or one for each of two adults. */
export function adviceLines(rel: DuoRelation, a: DuoPerson, b: DuoPerson, locale: Locale): { who: DuoPerson | null; text: string }[] {
  if (rel === 'parentChild') return [{ who: null, text: fill(duoText(`advice.${a.type}-${b.type}`, locale), { name: b }) }];
  const [x, y] = a.type <= b.type ? [a, b] : [b, a];
  const key = low(a.type, b.type);
  if (rel === 'children') return [{ who: null, text: fill(duoText(`kidsAdvice.${key}`, locale), { a: x, b: y }) }];
  if (a.type === b.type) return [{ who: null, text: duoText(`adultLow.${key}`, locale) }];
  const of = (p: DuoPerson) => ({ who: p, text: duoText(`${p === x ? 'adultLow' : 'adultHigh'}.${key}`, locale) });
  return [of(a), of(b)];
}

/** Why it gets stuck between these two: one line for the pair. */
export function clashLine(rel: DuoRelation, a: DuoPerson, b: DuoPerson, locale: Locale): string {
  if (rel === 'parentChild') return duoText(`pcClash.${a.type}-${b.type}`, locale);
  if (rel === 'adults') return duoText(`adultClash.${low(a.type, b.type)}`, locale);
  const [x, y] = a.type <= b.type ? [a, b] : [b, a];
  return fill(duoText(`kidsClash.${low(a.type, b.type)}`, locale), { a: x, b: y });
}

/** Lines written for one type, as an adult or as a child: what calms them,
 *  the first signs, the right moment to make up, what matters, what lifts. */
export type TypeLine = 'calm' | 'sign' | 'ready' | 'matters' | 'feeds';
export function typeLine(kind: TypeLine, child: boolean, p: DuoPerson, locale: Locale): string {
  return duoText(`${kind}.${child ? 'child' : 'adult'}.${p.type}`, locale);
}

/** Is this side of the pair a child? The adult always comes first. */
export const isChild = (rel: DuoRelation, side: 'a' | 'b') => rel === 'children' || (rel === 'parentChild' && side === 'b');

/** What to avoid, under the way out of the loop: for an adult, or for the
 *  parent of a child. */
export const avoidLine = (rel: DuoRelation, p: DuoPerson, locale: Locale) =>
  duoText(`${rel === 'parentChild' ? 'avoid.parent' : 'avoid.adult'}.${p.type}`, locale);

/** The usual trap of the one who makes up first. */
export const trapLine = (p: DuoPerson, locale: Locale) => duoText(`trap.${p.type}`, locale);

export const SITUATIONS: Record<'parentChild' | 'adults', readonly string[]> = {
  parentChild: ['screens', 'homework', 'leave', 'bed'],
  adults: ['tired', 'disagree'],
};

export const sayLine = (rel: 'parentChild' | 'adults', situation: string, voice: number, locale: Locale) =>
  duoText(`${rel === 'adults' ? 'sayAdult' : 'say'}.${situation}-${voice}`, locale);

export const FACTS = ['shouted', 'hurtful', 'lectured', 'notHeard', 'tooHarsh', 'promise'] as const;
export type Fact = (typeof FACTS)[number];

/** Small things to do this week: two per voice of a child, one per voice of
 *  an adult, the main voice first. */
export function gestures(rel: 'parentChild' | 'adults', other: DuoPerson, locale: Locale): string[] {
  const ids = rel === 'adults'
    ? other.order.map((n) => `gesture.adult-${n}`)
    : [1, 2].flatMap((i) => other.order.map((n) => `gesture.child-${n}-${i}`));
  return ids.map((id) => fill(duoText(id, locale), { name: other }));
}

const INSTINCT_RANK: Record<Instinct, number> = { preservation: 0, social: 1, bond: 2 };
export function bridgeLine(rel: DuoRelation, a: Instinct, b: Instinct, locale: Locale): string {
  if (rel === 'parentChild') return duoText(`bridgeChild.${a}>${b}`, locale);
  const [x, y] = INSTINCT_RANK[a] <= INSTINCT_RANK[b] ? [a, b] : [b, a];
  return duoText(`${rel === 'adults' ? 'bridgeAdults' : 'bridgeKids'}.${x}+${y}`, locale);
}

/** Two voices of the same centre: where they meet. */
export const meetLine = (x: number, y: number, locale: Locale) => duoText(`meet.${low(x, y)}`, locale);

/** The special line between two types joined on the Enneagram: one goes
 *  toward the other when at ease, the other comes back under pressure. */
export function arrowLine(rel: DuoRelation, a: DuoPerson, b: DuoPerson, locale: Locale): string | null {
  const safe = (n: number) => TYPES[n - 1]?.integration.toward;
  const aToB = safe(a.type) === b.type;
  if (!aToB && safe(b.type) !== a.type) return null;
  if (a.reader) return fill(duoText(aToB ? 'arrow.readerSafe' : 'arrow.readerPressure', locale), { name: b });
  const [x, y] = aToB ? [a, b] : [b, a];
  return fill(duoText('arrow.kids', locale), { a: x, b: y });
}

