// ═══════════════════════════════════════════════════════════════
//  DUO MOMENTS — what the Duo says in each of its three moments. Each one
//  opens with an overview of the two people, then the details:
//   - stuck: the first signs, the loop between the two, the way out, then
//     words for a precise moment (closed until one is chosen);
//   - repair: the message builds itself from what really happened;
//   - closer: a gesture, the instincts, the three voices.
//  The texts are chosen in utils/duo.ts.
// ═══════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing } from '../constants/theme';
import { typeColor } from '../constants/data';
import { CENTER_TYPES, INSTINCTS, centerOf, type Center, type DeepenKind, type Instinct } from '../constants/deepen';
import { instinctName } from '../constants/instincts';
import { shortTypeName } from '../constants/typeNames';
import { duoText } from '../constants/duoTexts';
import { useT } from '../i18n';
import { hapticLight, hapticSelection } from '../utils/haptics';
import { TypeDot } from './SheetParts';
import {
  CENTER_ORDER, FACTS, SITUATIONS, adviceLines, arrowLine, avoidLine, bridgeLine, clashLine, fill, gestures,
  heardLine, isChild, label, meetLine, moveLine, sayLine, trapLine, typeLine,
  type DuoPerson, type DuoRelation, type Fact,
} from '../utils/duo';

interface Pair { rel: DuoRelation; a: DuoPerson; b: DuoPerson }

// ── Small parts ───────────────────────────────────────────────────

function Title({ children }: { children: string }) {
  return <Text style={styles.title} accessibilityRole="header">{children}</Text>;
}

function Chip({ text, on, onPress }: { text: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => { hapticSelection(); onPress(); }}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      style={({ pressed }) => [styles.chip, on && styles.chipOn, pressed && { opacity: 0.7 }]}
    >
      <Text style={[styles.chipText, on && styles.chipTextOn]}>{text}</Text>
    </Pressable>
  );
}

function More({ text, onPress }: { text: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => { hapticLight(); onPress(); }}
      accessibilityRole="button"
      accessibilityLabel={text}
      style={({ pressed }) => [styles.more, pressed && { opacity: 0.6 }]}
    >
      <Text style={styles.moreText}>{text}  →</Text>
    </Pressable>
  );
}

/** Words to say aloud. */
function Spoken({ lines }: { lines: string[] }) {
  const { locale } = useT();
  const [open, close] = locale === 'en' ? ['“', '”'] : ['« ', ' »'];
  return (
    <View style={styles.spoken} accessible>
      {lines.map((line, i) => (
        <Text key={i} style={styles.spokenText}>
          {i === 0 ? open : ''}{line}{i === lines.length - 1 ? close : ''}
        </Text>
      ))}
    </View>
  );
}

/** The overview that opens each moment: a few labelled lines in one card. */
function Brief({ title, rows, children }: { title: string; rows: { label: string; text: string }[]; children?: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Title>{title}</Title>
      <View style={styles.wayOut}>
        {rows.filter((r) => r.text).map((r, i) => (
          <View key={i} accessible style={i > 0 && styles.briefRow}>
            <Text style={styles.bubbleWho}>{r.label}</Text>
            <Text style={styles.wayOutText}>{r.text}</Text>
          </View>
        ))}
        {children}
      </View>
    </View>
  );
}

/** A label that says "vous" to the reader, and the name to anyone else. */
function useNamed() {
  const { t } = useT();
  return (p: DuoPerson, you: string, them: string) => (p.reader ? t(you) : t(them, { name: p.name }));
}

/** VoiceOver does not notice a text that changes: read it out. */
const say = (text: string) => AccessibilityInfo.announceForAccessibilityWithOptions(text, { queue: true });

// ── It's stuck ────────────────────────────────────────────────────

export function DuoStuck({ rel, a, b }: Pair) {
  const { t, locale } = useT();
  const named = useNamed();
  const [situation, setSituation] = useState<string | null>(null);
  const [turn, setTurn] = useState(0);
  const [inside, setInside] = useState(false);

  const kids = rel === 'children';
  const talk = kids ? null : rel;
  const situations = talk ? SITUATIONS[talk] : [];
  // Nothing is open at first: the overview comes before any situation.
  const open = situation && situations.includes(situation) ? situation : null;
  const voice = b.order[turn % b.order.length];
  const sides = [['a', a], ['b', b]] as const;

  // What each one does starts with their name: only what is heard is introduced.
  const loop = [
    { who: null, text: moveLine(a, locale), right: false, heard: false },
    { who: t('duo.hears', { name: label(b) }), text: heardLine(a, b, locale), right: true, heard: true },
    { who: null, text: moveLine(b, locale), right: true, heard: false },
    { who: a.reader ? t('duo.youHear') : t('duo.hears', { name: label(a) }), text: heardLine(b, a, locale), right: false, heard: true },
  ];

  return (
    <>
      <Brief
        title={t(kids ? 'duo.briefKids' : 'duo.brief')}
        rows={[
          { label: t('duo.briefStuck'), text: clashLine(rel, a, b, locale) },
          ...sides.map(([side, p]) => ({
            label: named(p, 'duo.calmYou', 'duo.calmThem'),
            text: typeLine('calm', isChild(rel, side), p, locale),
          })),
        ]}
      />

      <View style={styles.section}>
        <Title>{t('duo.signs')}</Title>
        {sides.map(([side, p], i) => (
          <View key={side} accessible style={i > 0 && styles.briefRow}>
            <Text style={styles.bubbleWho}>{named(p, 'duo.signsYou', 'duo.signsThem')}</Text>
            <Text style={styles.body}>{typeLine('sign', isChild(rel, side), p, locale)}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Title>{t(kids ? 'duo.loopTitleKids' : 'duo.loopTitle')}</Title>
        {loop.map((l, i) => {
          const person = l.right ? b : a;
          return (
            <View key={i} style={[styles.bubbleRow, l.right && styles.bubbleRight]}>
              <View
                accessible
                style={[
                  styles.bubble, l.right ? styles.tailRight : styles.tailLeft,
                  l.heard ? styles.bubbleHeard : { backgroundColor: typeColor(person.type) + '38' },
                ]}
              >
                {l.who && <Text style={styles.bubbleWho}>{l.who}</Text>}
                <Text style={l.heard ? styles.bubbleHeardText : styles.bubbleText}>
                  {l.heard ? (locale === 'en' ? `“${l.text}”` : `« ${l.text} »`) : l.text}
                </Text>
              </View>
              {/* What speaks in you before you do: only for the reader */}
              {i === 0 && a.reader && (inside ? (
                <View style={styles.inside} accessible>
                  <Text style={styles.bubbleWho}>{t('duo.whisper')}</Text>
                  <Text style={styles.bubbleHeardText}>
                    {locale === 'en' ? `“${duoText(`whisper.${a.type}`, locale)}”` : `« ${duoText(`whisper.${a.type}`, locale)} »`}
                  </Text>
                </View>
              ) : (
                <More
                  text={t('duo.inYou')}
                  onPress={() => { setInside(true); say(duoText(`whisper.${a.type}`, locale)); }}
                />
              ))}
            </View>
          );
        })}
        <Text style={styles.again} accessibilityLabel={t('duo.again')}><Text style={styles.againArrow}>↑</Text>  {t('duo.again')}</Text>
      </View>

      <View style={styles.section}>
        <View style={styles.wayOut}>
          <Text style={styles.wayOutTitle} accessibilityRole="header">
            {t(kids ? 'duo.cutKids' : 'duo.cut')}
          </Text>
          {adviceLines(rel, a, b, locale).map((l, i) => {
            // The advice goes to an adult: the parent, or each of two adults.
            const avoid = kids ? '' : avoidLine(rel, l.who ?? a, locale);
            return (
              <View key={i} accessible style={i > 0 && { marginTop: spacing.md }}>
                {l.who && <Text style={styles.bubbleWho}>{label(l.who)}</Text>}
                <Text style={styles.wayOutText}>{l.text}</Text>
                {!!avoid && <Text style={styles.avoid}>{t('duo.avoid', { text: avoid })}</Text>}
              </View>
            );
          })}
        </View>
        <Text style={styles.note}>
          {t(kids ? 'duo.safeKids' : rel === 'adults' ? 'duo.safeAdults' : 'duo.safeChild')}
        </Text>
      </View>

      {talk && (
        <View style={styles.section}>
          <Title>{t('duo.sayTitle')}</Title>
          {situations.map((s) => {
            const on = s === open;
            const name = t(`duo.situation.${s}`);
            return (
              <View key={s} style={[styles.situation, on && styles.situationOn]}>
                <Pressable
                  onPress={() => {
                    hapticSelection();
                    setSituation(on ? null : s);
                    setTurn(0);
                    if (!on) say(sayLine(talk, s, b.order[0], locale));
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: on }}
                  accessibilityLabel={name}
                  style={({ pressed }) => [styles.situationHead, pressed && { opacity: 0.7 }]}
                >
                  <Text style={styles.situationText}>{name}</Text>
                  <Text style={styles.situationMark} importantForAccessibility="no">{on ? '−' : '+'}</Text>
                </Pressable>
                {on && (
                  <View style={styles.situationBody}>
                    <Spoken lines={[sayLine(talk, s, voice, locale)]} />
                    {voice !== b.type && <Text style={styles.note}>{t('duo.sayVoice', { n: voice })}</Text>}
                    {b.order.length > 1 && <More text={t('duo.sayOther')} onPress={() => {
                      setTurn(turn + 1);
                      say(sayLine(talk, s, b.order[(turn + 1) % b.order.length], locale));
                    }} />}
                  </View>
                )}
              </View>
            );
          })}
        </View>
      )}
    </>
  );
}

// ── Repair ────────────────────────────────────────────────────────

export function DuoRepair({ rel, a, b }: Pair) {
  const { t, locale } = useT();
  const named = useNamed();
  const [fact, setFact] = useState<Fact | null>(null);

  // Two children: the parent has a word with each of them.
  if (rel === 'children') {
    return (
      <>
      <Brief
        title={t('duo.repairBrief')}
        rows={[a, b].flatMap((p) => [
          { label: t('duo.readyFor', { name: p.name }), text: typeLine('ready', true, p, locale) },
          { label: t('duo.matters', { name: p.name }), text: typeLine('matters', true, p, locale) },
        ])}
      />
      <View style={styles.section}>
        <Title>{t('duo.repairKids')}</Title>
        {[a, b].map((p, i) => (
          <View key={i} style={{ marginBottom: spacing.md }}>
            <Text style={styles.bubbleWho}>{t('duo.repairFor', { name: p.name })}</Text>
            <Spoken lines={[duoText(`siblingSay.${p.type}`, locale)]} />
          </View>
        ))}
        <Text style={styles.note}>{t('duo.safeKids')}</Text>
      </View>
      </>
    );
  }

  const facts = FACTS.filter((f) => rel === 'parentChild' || f !== 'tooHarsh');
  const shown = fact && facts.includes(fact) ? fact : null;
  const messageFor = (f: Fact) => [duoText(`fact.${f}`, locale), duoText(`felt.${b.type}`, locale), duoText(`back.${b.type}`, locale)];
  const message = shown ? messageFor(shown) : null;
  const child = isChild(rel, 'b');
  return (
    <>
      <Brief
        title={t('duo.repairBrief')}
        rows={[
          { label: t('duo.readyFor', { name: b.name }), text: typeLine('ready', child, b, locale) },
          { label: t('duo.matters', { name: b.name }), text: typeLine('matters', child, b, locale) },
          { label: named(a, 'duo.trapYou', 'duo.trapThem'), text: trapLine(a, locale) },
        ]}
      />

      <View style={styles.section}>
        <Title>{t('duo.repairFirst')}</Title>
        <Text style={styles.body}>{duoText(`pause.${centerOf(a.type)}`, locale)}</Text>
      </View>

      <View style={styles.section}>
        <Title>{t('duo.repairWhat')}</Title>
        <View style={styles.chips}>
          {facts.map((f) => (
            <Chip key={f} text={duoText(`factChip.${f}`, locale)} on={f === shown} onPress={() => { setFact(f); say(messageFor(f).join(' ')); }} />
          ))}
        </View>
        {message ? (
          <>
            <Text style={styles.bubbleWho}>{t('duo.repairSay', { name: b.name })}</Text>
            <Spoken lines={message} />
            <View style={styles.keep}>
              <Text style={styles.bubbleWho}>{t('duo.repairKeep')}</Text>
              <Text style={styles.keepText}>{duoText(`excuse.${a.type}`, locale)}</Text>
            </View>
          </>
        ) : (
          <Text style={styles.hint}>{duoText(`factNone.${rel === 'adults' ? 'adult' : 'child'}`, locale)}</Text>
        )}
      </View>

      <View style={styles.section}>
        <Title>{t('duo.repairGesture')}</Title>
        <Text style={styles.body}>{duoText(`comfort.${b.instinct ?? 'neutral'}`, locale)}</Text>
        <Text style={styles.note}>{t(rel === 'adults' ? 'duo.safeAdults' : 'duo.safeChild')}</Text>
      </View>
    </>
  );
}

// ── Get closer ────────────────────────────────────────────────────

export interface CloserActions {
  /** a is on the right of the screen: the voices follow the wheels. */
  turned: boolean;
  /** The step whose answers did not choose anything, for that person. */
  even: { a: DeepenKind | null; b: DeepenKind | null };
  onInstinct: (side: 'a' | 'b', instinct: Instinct) => void;
  onVoice: (side: 'a' | 'b', center: Center, type: number) => void;
  /** The questions, for a saved person whose step is missing. */
  askInstinct: { a: (() => void) | null; b: (() => void) | null };
  askVoices: { a: (() => void) | null; b: (() => void) | null };
}

export function DuoCloser({ rel, a, b, turned, even, onInstinct, onVoice, askInstinct, askVoices }: Pair & CloserActions) {
  const { t, locale } = useT();
  const named = useNamed();
  const [idea, setIdea] = useState(0);
  const [picking, setPicking] = useState<{ side: 'a' | 'b'; center: Center } | null>(null);
  const kids = rel === 'children';
  const ideas = kids ? [] : gestures(rel, b, locale);
  const arrow = arrowLine(rel, a, b, locale);
  const sides = [['a', a], ['b', b]] as const;
  const loveLine = (p: DuoPerson, k: Instinct) => (p.reader
    ? duoText(`give.${k}`, locale)
    : fill(duoText(`seek.${k}`, locale), { name: p }));
  const chooseInstinct = (side: 'a' | 'b', p: DuoPerson, k: Instinct) => {
    hapticSelection();
    onInstinct(side, k);
    if (p.instinct === k) return;
    const [ia, ib] = side === 'a' ? [k, b.instinct] : [a.instinct, k];
    say([loveLine(p, k), ia && ib ? bridgeLine(rel, ia, ib, locale) : ''].join(' '));
  };
  const chooseVoice = (side: 'a' | 'b', c: Center, n: number) => {
    const [p, other] = side === 'a' ? [a, b.voices[c]] : [b, a.voices[c]];
    hapticSelection();
    onVoice(side, c, n);
    setPicking(null);
    if (p.voices[c] === n) return; // second tap: the choice is taken out
    say(other == null ? `${label(p)}, ${shortTypeName(n, locale)}`
      : side === 'a' ? meetLine(n, other, locale) : meetLine(other, n, locale));
  };
  const askLabel = (p: DuoPerson) => (p.reader ? t('duo.askForYou') : t('duo.askFor', { name: p.name }));

  return (
    <>
      <Brief
        title={t('duo.closerBrief')}
        rows={sides.map(([side, p]) => ({
          label: named(p, 'duo.feedsYou', 'duo.feedsThem'),
          text: typeLine('feeds', isChild(rel, side), p, locale),
        }))}
      >
        {ideas.length > 0 && (
          <View style={styles.briefRow}>
            <View accessible>
              <Text style={styles.bubbleWho}>{t('duo.startWith')}</Text>
              <Text style={styles.gesture}>{ideas[idea % ideas.length]}</Text>
            </View>
            {ideas.length > 1 && (
              <More text={t('duo.another')} onPress={() => { setIdea(idea + 1); say(ideas[(idea + 1) % ideas.length]); }} />
            )}
          </View>
        )}
      </Brief>

      {/* ── The instincts ── */}
      <View style={styles.section}>
        <Title>{t(kids ? 'duo.instinctTitleKids' : 'duo.instinctTitle')}</Title>
        <Text style={styles.body}>{t('duo.instinctHint')}</Text>
        {sides.map(([side, p]) => (
          <View key={side} style={styles.instinct}>
            <Text style={styles.personLabel}>{label(p)}</Text>
            <View style={styles.pills}>
              {INSTINCTS.map((k) => {
                const on = p.instinct === k;
                return (
                  <Pressable
                    key={k}
                    onPress={() => chooseInstinct(side, p, k)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    accessibilityLabel={`${label(p)}, ${instinctName(k, locale)}`}
                    style={({ pressed }) => [styles.pill, on && styles.pillOn, pressed && { opacity: 0.7 }]}
                  >
                    <Text style={[styles.pillText, on && styles.chipTextOn]} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.3}>
                      {instinctName(k, locale)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {p.instinct && <Text style={styles.body}>{loveLine(p, p.instinct)}</Text>}
            {!p.instinct && even[side] === 'instinct' && <Text style={styles.note}>{t('deepen.instinct.even')}</Text>}
            {!p.instinct && askInstinct[side] && <More text={askLabel(p)} onPress={askInstinct[side]!} />}
          </View>
        ))}
        {a.instinct && b.instinct && (
          <View style={styles.wayOut} accessible>
            <Text style={styles.wayOutTitle}>{t(kids ? 'duo.bridgeKids' : 'duo.bridge')}</Text>
            <Text style={styles.wayOutText}>{bridgeLine(rel, a.instinct, b.instinct, locale)}</Text>
          </View>
        )}
      </View>

      {/* ── The three voices ── */}
      <View style={styles.section}>
        <Title>{t(kids ? 'duo.voicesTitleKids' : 'duo.voicesTitle')}</Title>
        {sides.some(([, p]) => CENTER_ORDER.some((c) => p.voices[c] == null)) && (
          <Text style={styles.body}>{t('duo.voicesHint')}</Text>
        )}
        {CENTER_ORDER.map((c) => {
          const [x, y] = [a.voices[c], b.voices[c]];
          const shared = x != null && x === y;
          return (
            <View key={c} style={[styles.voice, shared && styles.voiceShared]}>
              <View style={[styles.voiceHead, turned && { flexDirection: 'row-reverse' }]}>
                <VoiceDisc person={a} center={c} open={picking?.side === 'a' && picking.center === c}
                  onPress={() => setPicking(picking?.side === 'a' && picking.center === c ? null : { side: 'a', center: c })} />
                <View style={styles.voiceMiddle}>
                  <Text style={styles.voiceTitle}>{duoText(`center.${c}`, locale)}</Text>
                  {shared && <Text style={styles.voiceSame}>{t('duo.sameVoice')}</Text>}
                </View>
                <VoiceDisc person={b} center={c} open={picking?.side === 'b' && picking.center === c}
                  onPress={() => setPicking(picking?.side === 'b' && picking.center === c ? null : { side: 'b', center: c })} />
              </View>
              {picking?.center === c && (
                <View style={styles.picker}>
                  <Text style={styles.personLabel}>{label(picking.side === 'a' ? a : b)}</Text>
                  <View style={styles.pickRow}>
                    {CENTER_TYPES[c].map((n) => (
                      <View key={n} style={styles.pick}>
                        <TypeDot
                          type={n}
                          selected={(picking.side === 'a' ? a : b).voices[c] === n}
                          label={`${label(picking.side === 'a' ? a : b)}, ${t('result.type')} ${n}, ${shortTypeName(n, locale)}`}
                          onPress={() => chooseVoice(picking.side, c, n)}
                        />
                        <Text style={styles.pickName} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.2}>{shortTypeName(n, locale)}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
              {x != null && y != null && <Text style={styles.voiceText}>{meetLine(x, y, locale)}</Text>}
            </View>
          );
        })}
        {sides.map(([side, p]) => askVoices[side] && CENTER_ORDER.some((c) => p.voices[c] == null) && (
          <React.Fragment key={side}>
            {even[side] === 'triptych' && <Text style={styles.note}>{t('deepen.triptych.even')}</Text>}
            <More text={askLabel(p)} onPress={askVoices[side]!} />
          </React.Fragment>
        ))}
      </View>

      {arrow && (
        <View style={styles.section}>
          <Title>{t(kids ? 'duo.arrowTitleKids' : 'duo.arrowTitle')}</Title>
          <Text style={styles.body}>{arrow}</Text>
        </View>
      )}
    </>
  );
}

/** The voice of one person in one centre. The main type is not a choice. */
function VoiceDisc({ person, center, open, onPress }: {
  person: DuoPerson; center: Center; open: boolean; onPress: () => void;
}) {
  const { t, locale } = useT();
  const n = person.voices[center];
  const said = `${duoText(`center.${center}`, locale)}. ${n != null
    ? `${label(person)}, ${t('result.type')} ${n}, ${shortTypeName(n, locale)}`
    : t('duo.pickVoice', { name: label(person) })}`;
  const filled = n != null && { backgroundColor: typeColor(n), borderColor: typeColor(n), borderStyle: 'solid' as const };
  const number = <Text style={[styles.voiceNum, n == null && { color: colors.accentText }]} maxFontSizeMultiplier={1.2}>{n ?? '?'}</Text>;
  if (n === person.type) return <View accessible accessibilityLabel={said} style={[styles.voiceDisc, filled]}>{number}</View>;
  return (
    <Pressable
      onPress={() => { hapticSelection(); onPress(); }}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      accessibilityLabel={said}
      style={({ pressed }) => [
        styles.voiceDisc,
        filled,
        open && { borderColor: colors.white },
        pressed && { opacity: 0.7 },
      ]}
    >
      {number}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: spacing.xl },
  title: { fontFamily: fonts.serif, fontSize: 21, lineHeight: 28, color: colors.accentText, marginBottom: spacing.sm + 4 },
  body: { fontFamily: fonts.sans, fontSize: 15.5, lineHeight: 24, color: colors.textSoft },
  note: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textMuted, marginTop: spacing.sm },
  hint: { fontFamily: fonts.serifItalic, fontSize: 15, lineHeight: 22, color: colors.textMuted },

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  chip: {
    minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 22,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  chipOn: { backgroundColor: colors.accentStrong, borderColor: colors.accentStrong },
  chipText: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '600', color: colors.textSoft },
  chipTextOn: { color: colors.white },

  more: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  moreText: { fontFamily: fonts.sans, fontSize: 14.5, fontWeight: '600', color: colors.accentText },

  spoken: { borderLeftWidth: 3, borderLeftColor: colors.accent, paddingLeft: spacing.md, gap: spacing.sm, marginVertical: spacing.xs },
  spokenText: { fontFamily: fonts.serifItalic, fontSize: 20, lineHeight: 30, color: colors.text },

  // ── The loop: a conversation ──
  bubbleRow: { alignItems: 'flex-start', marginBottom: spacing.sm + 2 },
  bubbleRight: { alignItems: 'flex-end' },
  bubble: { maxWidth: '84%', paddingHorizontal: spacing.md, paddingVertical: 12, borderRadius: 18 },
  tailLeft: { borderBottomLeftRadius: 4 },
  tailRight: { borderBottomRightRadius: 4 },
  bubbleHeard: { borderWidth: 1, borderColor: colors.subtle25, borderStyle: 'dashed' },
  bubbleWho: { fontFamily: fonts.sans, fontSize: 12.5, fontWeight: '600', color: colors.textMuted, marginBottom: 3 },
  bubbleText: { fontFamily: fonts.sans, fontSize: 15.5, lineHeight: 23, color: colors.text },
  bubbleHeardText: { fontFamily: fonts.serifItalic, fontSize: 16.5, lineHeight: 24, color: colors.text },
  inside: { paddingLeft: spacing.md, paddingTop: spacing.sm, maxWidth: '84%' },
  again: { fontFamily: fonts.serifItalic, fontSize: 15, color: colors.accentText, marginTop: spacing.xs },

  againArrow: { fontFamily: fonts.sans, fontStyle: 'normal' },

  wayOut: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.accent, padding: spacing.md },
  wayOutTitle: { fontFamily: fonts.serif, fontSize: 17, lineHeight: 24, color: colors.accentText, marginBottom: spacing.xs },
  wayOutText: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 25, color: colors.text },
  gesture: { fontFamily: fonts.serif, fontSize: 18, lineHeight: 27, color: colors.text },

  keep: { marginTop: spacing.md },

  // ── Overview ──
  briefRow: { marginTop: spacing.md },
  avoid: { fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 20, color: colors.textMuted, marginTop: spacing.xs },

  // ── Words for a precise moment, closed until chosen ──
  situation: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.sm },
  situationOn: { borderColor: colors.accent },
  situationHead: { minHeight: 48, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, gap: spacing.sm },
  situationText: { flex: 1, fontFamily: fonts.sans, fontSize: 15, fontWeight: '600', color: colors.text },
  situationMark: { fontFamily: fonts.sans, fontSize: 20, color: colors.accentText },
  situationBody: { paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  keepText: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: colors.textMuted, textDecorationLine: 'line-through' },

  // ── Instincts ──
  instinct: { marginTop: spacing.md, marginBottom: spacing.sm },
  personLabel: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '700', color: colors.text },
  pills: { flexDirection: 'row', gap: spacing.sm, marginVertical: spacing.sm },
  pill: {
    flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6,
    borderRadius: 22, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
  },
  pillOn: { backgroundColor: colors.accentStrong, borderColor: colors.accentStrong },
  pillText: { fontFamily: fonts.sans, fontSize: 13, fontWeight: '600', color: colors.textSoft },

  // ── Voices ──
  voice: {
    marginTop: spacing.sm + 2, padding: spacing.md, borderRadius: radius.md,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  voiceShared: { borderColor: colors.accentLight },
  voiceHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  voiceMiddle: { flex: 1, alignItems: 'center' },
  voiceTitle: { fontFamily: fonts.serif, fontSize: 16, lineHeight: 22, color: colors.text, textAlign: 'center' },
  voiceSame: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18, color: colors.accentLight, textAlign: 'center' },
  voiceDisc: {
    width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: colors.accentText, borderStyle: 'dashed',
  },
  voiceNum: { fontFamily: fonts.serif, fontSize: 17, color: colors.white },
  voiceText: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 23, color: colors.textSoft, marginTop: spacing.sm + 2 },
  picker: { marginTop: spacing.md },
  pickRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  pick: { flex: 1, alignItems: 'center' },
  pickName: { fontFamily: fonts.sans, fontSize: 11.5, color: colors.textMuted, marginTop: 3 },
});
