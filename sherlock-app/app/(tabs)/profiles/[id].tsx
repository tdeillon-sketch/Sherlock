import { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, type ScrollView } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { colors, fonts, spacing, radius } from '../../../constants/theme';
import { TYPES, typeColor } from '../../../constants/data';
import { TYPE_WINGS, getWing } from '../../../constants/wings';
import { WINGS_EN } from '../../../i18n/wings_en';
import { TYPES as TYPES_V3 } from '../../../constants/quiz_v3';
import type { EnneaType } from '../../../constants/quiz_v3';
import { useT, getTypeText } from '../../../i18n';
import { TYPES_EN } from '../../../i18n/types_en';
import { auth, loadFamily, type FamilyMember } from '../../../constants/firebase';
import { openDuo } from '../../../constants/duoIntent';
import { deName } from '../../../utils/frenchName';
import {
  CONTENT_AGE_KEYS, AGE_LABEL_KEYS, AGE_SHORT_KEYS, contentKeyForAge, contentKeyForBand,
  type ContentAgeKey,
} from '../../../constants/ageBands';
import { getLookalikesFor, lookalikeView } from '../../../constants/lookalikes';
import { withLevelGate } from '../../../components/LockedFeature';
import GameCaseLink from '../../../components/GameCaseLink';
import { instinctName } from '../../../constants/instincts';
import { readInstinct, readTriptych } from '../../../constants/deepen';
import { DeeperLink, SheetTopBar } from '../../../components/SheetParts';
import TabScrollView from '../../../components/TabScrollView';
import AppIcon, { type AppIconName } from '../../../components/AppIcon';
import { TypeArrows } from '../../../components/EnneagramCircle';
import { SCENE_PLACES, scenesFor } from '../../../constants/scenes';
import { hapticSelection } from '../../../utils/haptics';

// The page is read in parts, one at a time.
type Part = 'know' | 'understand' | 'support' | 'further';
const PART: Record<Part, { icon: AppIconName; label: string }> = {
  know: { icon: 'search', label: 'profile.partKnow' },
  understand: { icon: 'idea', label: 'profile.partUnderstand' },
  support: { icon: 'sprout', label: 'profile.partSupport' },
  further: { icon: 'spark', label: 'profile.partFurther' },
};
// The two arrows, and the trap / what frees: same two colours.
const SAFE = '#8fc49a';
const STRESS = colors.accentText;
const SCENE_LABEL = { home: 'profile.sceneHome', school: 'profile.sceneSchool', others: 'profile.sceneOthers' } as const;

// "que Léo" / "qu'Emma": the same elision rule as deName, which it reuses.
function queName(name: string): string {
  const n = name.trim();
  return deName(n).startsWith("d'") ? `qu'${n}` : `que ${n}`;
}

// Who the page is about. Opened from the 9-profile list: 'general' (the
// original page). From "Ma famille" or a quiz result: the person, so the
// headings speak to or about them, and the child-only sections (age bands,
// keys to support a child) only show for a child.
type Frame = 'general' | 'self' | 'child' | 'adult';

// Opens at its level (constants/levels.ts); before that, what opens it.
type Params = {
  id: string; who?: string; member?: string; wing?: string; band?: string; instinct?: string; t?: string;
};

// The tab keeps this page mounted and only swaps its params when the type is
// the same: another person (or another result) must start a fresh page.
function ProfileDetailRoute() {
  const p = useLocalSearchParams<Params>();
  return <ProfileDetailScreen key={[p.id, p.who, p.member, p.wing, p.band, p.instinct, p.t].join('|')} />;
}

export default withLevelGate('profiles', ProfileDetailRoute);

function ProfileDetailScreen() {
  const params = useLocalSearchParams<Params>();
  const typeIndex = parseInt(params.id ?? '1', 10) - 1;
  const type = TYPES[typeIndex];
  const { t, locale } = useT();

  // ── The person (only an opaque id travels in the URL, never a name) ──
  const [member, setMember] = useState<FamilyMember | null>(null);
  const [hasSelf, setHasSelf] = useState(false);
  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!params.member || !uid) return;
    let alive = true;
    loadFamily(uid)
      .then((f) => {
        const all = [...(f.self ? [f.self] : []), ...f.adults, ...f.children];
        if (!alive) return;
        setMember(all.find((m) => m.id === params.member) ?? null);
        setHasSelf(f.self?.type != null);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [params.member]);

  const whoParam = params.who === 'self' || params.who === 'child' || params.who === 'adult' ? params.who : null;
  const frame: Frame = member?.kind ?? whoParam ?? 'general';
  const isSelf = frame === 'self';
  const personName = member && member.kind !== 'self' ? member.name : '';
  // The child's current band: the band of the latest quiz, else the saved
  // age, else the band passed by the quiz result screen.
  const currentBand = frame === 'child'
    ? (contentKeyForBand(member?.lastMode) ?? contentKeyForAge(member?.age) ?? contentKeyForBand(params.band ?? null))
    : null;

  // ── Wing selection: the person's wing if known, else none (resets on open) ──
  const wingParam = Number(params.wing ?? member?.wingType ?? NaN);
  const initialWing = type && TYPE_WINGS[type.num]?.includes(wingParam) ? wingParam : null;
  const [selectedWing, setSelectedWing] = useState<number | null>(initialWing);
  const [wingTouched, setWingTouched] = useState(false);
  useEffect(() => {
    // The member loads after the first render: adopt their wing once.
    if (!wingTouched && initialWing !== null) setSelectedWing(initialWing);
  }, [initialWing, wingTouched]);
  const pickWing = (w: number | null) => { setWingTouched(true); setSelectedWing(w); };

  // ── The part being read, and the age shown (the child's own by default) ──
  const [part, setPart] = useState<Part>('know');
  const [agePicked, setAgePicked] = useState<ContentAgeKey | null>(null);
  const shownAge = agePicked ?? currentBand ?? CONTENT_AGE_KEYS[0];
  const [openLookalike, setOpenLookalike] = useState<number | null>(null);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const scrollY = useRef(0);
  const partsY = useRef(0);              // where the parts bar sits in the page
  const [viewport, setViewport] = useState(0);
  const [barHeight, setBarHeight] = useState(0);
  const openPart = (p: Part) => {
    if (p === part) return;
    hapticSelection();
    setPart(p);
    // Each part is read from its start; the bar stays where it is.
    if (scrollY.current > partsY.current) scroll.current?.scrollTo({ y: partsY.current, animated: false });
  };

  if (!type) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{t('profile.notFound')}</Text>
      </View>
    );
  }

  // The person's optional steps: saved with them, or just taken on a result.
  const instinct = member?.instinct ?? readInstinct([params.instinct]);
  const triptych = member?.triptych ?? readTriptych(String(params.t ?? '').split('-').map(Number), type.num);

  const wingOptions = TYPE_WINGS[type.num]; // [wing1, wing2]
  const wingVariantFr = selectedWing !== null ? getWing(type.num, selectedWing) : null;
  // Locale-aware wing variant: prefer the EN translation (i18n/wings_en.ts),
  // falling back field-by-field to the FR source.
  const wingEn = (locale === 'en' && selectedWing !== null)
    ? (WINGS_EN[`${type.num}w${selectedWing}`] ?? null)
    : null;
  const wingVariant = wingVariantFr ? {
    nickname: wingEn?.nickname ?? wingVariantFr.nickname,
    short:    wingEn?.short    ?? wingVariantFr.short,
    metaphor: wingEn?.metaphor ?? wingVariantFr.metaphor,
    ages:     wingEn?.ages     ?? wingVariantFr.ages,
    keys:     wingEn?.keys     ?? wingVariantFr.keys,
  } : null;

  // ── Localized content (wing variant overrides base; EN content from TYPES_EN) ──
  const isEn = locale === 'en';
  const en = TYPES_EN[type.num];
  const v3 = TYPES_V3[type.num as EnneaType];

  const localizedTypeName = v3 ? getTypeText(v3, 'name', locale) : type.name;
  const displayShort = wingVariant?.short ?? (isEn && en ? en.short : type.short);
  const displayMetaphor = wingVariant?.metaphor ?? (isEn && en ? en.metaphor : type.metaphor);
  const displayAges = wingVariant?.ages ?? (isEn && en ? en.ages : type.ages);
  const displayKeys = wingVariant?.keys ?? (isEn && en ? en.keys : type.keys);
  const displayBelief = isEn && en ? en.belief : type.belief;
  const displayCompulsionName = isEn && en ? en.compulsionName : type.compulsion?.name;
  const displayCompulsionDesc = isEn && en ? en.compulsionDesc : type.compulsion?.desc;
  const displayVirtueName = isEn && en ? en.virtueName : type.virtue?.name;
  const displayVirtueDesc = isEn && en ? en.virtueDesc : type.virtue?.desc;
  const displayIdentity = isEn && en ? en.identity : type.identity;
  const displayMissionLibre = isEn && en ? en.missionLibre : type.missionLibre;
  const displayIntegrationDesc = isEn && en ? en.integrationDesc : type.integration.desc;
  const displayDisintegrationDesc = isEn && en ? en.disintegrationDesc : type.disintegration.desc;
  const displayFear = isEn && en ? en.fear : type.fear;
  const displayNeed = isEn && en ? en.need : type.need;
  const displayToHear = isEn && en ? en.toHear : type.toHear;

  // ── Headings per person ──
  const topTitle = isSelf ? t('subject.legendSelf')
    : personName ? t('profile.forNamed', { name: personName, deName: deName(personName) })
    : frame === 'child' ? t('subject.legendChild')
    : frame === 'adult' ? t('subject.legendProche')
    : t('profile.pageTitle');
  const L = (base: string) => t(isSelf ? `profile.${base}Self` : `profile.${base}`);

  // What the child needs to hear (child and general views only): a sentence
  // said to the child, quoted the way each language quotes speech.
  const toHearTitle = frame !== 'child' ? t('profileExtras.toHearGeneral')
    : personName ? t('profileExtras.toHearChild', { name: personName, queName: queName(personName) })
    : t('profileExtras.toHearChildNoName');
  const quote = (text: string) => (isEn ? `“${text}”` : `« ${text} »`);
  const toHearQuote = quote(displayToHear ?? '');

  // Look-alike types, this type's motive first.
  const lookalikes = getLookalikesFor(type.num).map((pair) => ({
    other: pair.a === type.num ? pair.b : pair.a,
    view: lookalikeView(pair, locale, type.num),
  }));

  // The age texts and the keys are written for a child: no such part for adults.
  const forChild = frame === 'child' || frame === 'general';
  const parts: Part[] = forChild ? ['know', 'understand', 'support', 'further'] : ['know', 'understand', 'further'];
  const next = parts[parts.indexOf(part) + 1];
  const scenes = forChild ? scenesFor(type.num, locale) : undefined;

  return (
    <View style={styles.container}>
      <SheetTopBar title={topTitle} />

      <TabScrollView
        ref={scroll}
        style={styles.container}
        contentContainerStyle={styles.content}
        stickyHeaderIndices={[1]}
        onLayout={(e) => setViewport(e.nativeEvent.layout.height)}
        onScroll={(e) => { scrollY.current = e.nativeEvent.contentOffset.y; }}
        scrollEventThrottle={16}
      >
        {/* Who this is, then what they need to hear */}
        <View style={styles.header} onLayout={(e) => { partsY.current = e.nativeEvent.layout.height; }}>
          <View style={styles.who}>
            <View style={[styles.typeCircle, { backgroundColor: type.color }]}>
              <Text style={styles.typeCircleText} maxFontSizeMultiplier={1.3}>{type.num}</Text>
            </View>
            <View style={styles.whoText}>
              <Text style={styles.typeName} accessibilityRole="header">{localizedTypeName}</Text>
              {wingVariant && <Text style={styles.wingName}>{wingVariant.nickname}</Text>}
              <Text style={styles.typeShort}>{displayShort}</Text>
            </View>
          </View>

          {forChild && displayToHear ? (
            <View style={[styles.toHearCard, { borderLeftColor: type.color }]}>
              <Text style={styles.toHearTitle}>{toHearTitle}</Text>
              <Text style={styles.toHearText}>{toHearQuote}</Text>
            </View>
          ) : null}

          {/* ── Wing selector (3 pills) ── */}
          <Text style={styles.wingHint}>{isSelf ? t('profile.wingHintSelf') : t('profile.wingHint')}</Text>
          <View style={styles.wingSelector}>
            {[null, ...wingOptions].map((w) => {
              const active = selectedWing === w;
              const wingNick = w === null ? `Type ${type.num}` : (locale === 'en'
                ? (WINGS_EN[`${type.num}w${w}`]?.nickname ?? getWing(type.num, w)?.nickname)
                : getWing(type.num, w)?.nickname) ?? `${type.num}w${w}`;
              return (
                <Pressable
                  key={w ?? 'none'}
                  style={[styles.wingPill, active && { borderColor: type.color, backgroundColor: colors.surface }]}
                  onPress={() => { if (!active) { hapticSelection(); pickWing(w); } }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                >
                  <Text style={[styles.wingPillText, active && styles.wingPillTextActive]} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.3}>
                    {wingNick}
                  </Text>
                  <Text style={[styles.wingPillSub, active && styles.wingPillSubActive]} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.3}>
                    {w === null ? t('profile.wingNone') : `${t('profile.wingSub', { w })} · ${type.num}w${w}`}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* The parts: this bar stays on screen while reading (the outer view is
            the one the list pins, it cannot be the row itself) */}
        <View onLayout={(e) => setBarHeight(e.nativeEvent.layout.height)}>
          <View style={styles.partsBar} accessibilityRole="tablist">
            {parts.map((p) => {
              const on = p === part;
              return (
                <Pressable
                  key={p}
                  onPress={() => openPart(p)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  style={({ pressed }) => [styles.partTab, { borderBottomColor: on ? type.color : 'transparent' }, pressed && { opacity: 0.7 }]}
                >
                  <AppIcon name={PART[p].icon} size={22} line={on ? colors.text : colors.textMuted} tint={on ? type.color : 'none'} />
                  <Text style={[styles.partText, on && styles.partTextOn]} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.25}>
                    {t(PART[p].label)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ minHeight: Math.max(0, viewport - barHeight) }}>
          {part === 'know' && (
            <>
              {/* Portrait (the texts describe the type from childhood on) */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle} accessibilityRole="header">
                  {forChild ? t('profile.portraitTitle') : t('profile.portraitTitleAdult')}
                </Text>
                <Text style={styles.portrait}>{displayMetaphor}</Text>
              </View>

              {/* Everyday scenes (a child) */}
              {scenes && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle} accessibilityRole="header">{t('profile.scenesTitle')}</Text>
                  <View style={styles.card}>
                    {SCENE_PLACES.map((place, i) => (
                      <View key={place} style={i > 0 && styles.sceneNext}>
                        <Text style={styles.label}>{t(SCENE_LABEL[place])}</Text>
                        <Text style={styles.cardText}>{scenes[place]}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* One age at a time; a child's own age opens first */}
              {forChild && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle} accessibilityRole="header">{t('profile.agesTitle')}</Text>
                  <View style={styles.agePicker} accessibilityRole="tablist">
                    {CONTENT_AGE_KEYS.map((age) => {
                      const on = age === shownAge;
                      return (
                        <Pressable
                          key={age}
                          onPress={() => { if (!on) { hapticSelection(); setAgePicked(age); } }}
                          accessibilityRole="tab"
                          accessibilityState={{ selected: on }}
                          accessibilityLabel={t(AGE_LABEL_KEYS[age])}
                          style={[styles.agePill, on && { borderColor: type.color, backgroundColor: colors.surface }]}
                        >
                          <Text style={[styles.agePillText, on && { color: colors.text }]} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.3}>
                            {t(AGE_SHORT_KEYS[age])}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                  <View style={styles.card}>
                    {currentBand === shownAge && <Text style={[styles.label, styles.currentBand]}>{t('profile.currentBand')}</Text>}
                    <Text style={styles.cardText}>{displayAges[shownAge]}</Text>
                  </View>
                </View>
              )}

              {/* Look-alike types, in every view. The profile link opens the
                  other type's general page: a person's data is never carried
                  over to another type. */}
              {lookalikes.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle} accessibilityRole="header">{t('profileExtras.lookalike.sectionTitle')}</Text>
                  <Text style={styles.lookalikeIntro}>{t('profileExtras.lookalike.intro')}</Text>
                  {lookalikes.map(({ other, view }) => {
                    const open = openLookalike === other;
                    return (
                      <View key={other} style={[styles.card, styles.lookalikeCard]}>
                        <Pressable
                          onPress={() => setOpenLookalike(open ? null : other)}
                          accessibilityRole="button"
                          accessibilityState={{ expanded: open }}
                          accessibilityLabel={t('profileExtras.lookalike.lookalikeHeader', { n: other })}
                          style={({ pressed }) => [styles.lookalikeHeaderRow, pressed && { opacity: 0.7 }]}
                        >
                          <View style={[styles.lookalikeDot, { backgroundColor: typeColor(other) }]}>
                            <Text style={styles.lookalikeDotText} maxFontSizeMultiplier={1.3}>{other}</Text>
                          </View>
                          <Text style={styles.lookalikeHeader}>
                            {t('profileExtras.lookalike.lookalikeHeader', { n: other })}
                          </Text>
                          <Text style={[styles.lookalikeArrow, open && styles.lookalikeArrowOpen]}>›</Text>
                        </Pressable>
                        {open && (
                          <View style={styles.lookalikeBody}>
                            <Text style={styles.lookalikeSituation}>{view.situation}</Text>
                            {view.lines.map((line) => (
                              <Text key={line.type} style={styles.lookalikeMotive}>
                                <Text style={styles.lookalikeMotiveLabel}>
                                  {t('profileExtras.lookalike.typeLabel', { n: line.type })}
                                </Text>
                                {' '}{line.motive}
                              </Text>
                            ))}
                            <View style={styles.lookalikeLinks}>
                              <Pressable
                                onPress={() => router.push(`/profiles/${other}` as never)}
                                accessibilityRole="link"
                                accessibilityLabel={t('profileExtras.lookalike.seeOtherProfile', { n: other })}
                                style={({ pressed }) => [styles.childLink, pressed && { opacity: 0.6 }]}
                              >
                                <Text style={styles.childLinkText}>
                                  {t('profileExtras.lookalike.seeOtherProfile', { n: other })}  →
                                </Text>
                              </Pressable>
                              {view.caseId ? <GameCaseLink caseId={view.caseId} a={type.num} b={other} /> : null}
                            </View>
                          </View>
                        )}
                      </View>
                    );
                  })}
                </View>
              )}
            </>
          )}

          {part === 'understand' && (
            <>
              {/* What drives them */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle} accessibilityRole="header">{isSelf ? t('profile.driversTitleSelf') : t('profile.driversTitle')}</Text>
                <View style={styles.card}>
                  <Text style={styles.label}>{L('fearLabel')}</Text>
                  <Text style={styles.driverText}>{displayFear}</Text>
                  <Text style={[styles.label, styles.sceneNext]}>{L('needLabel')}</Text>
                  <Text style={styles.driverText}>{displayNeed}</Text>
                </View>
              </View>

              {/* Inner mechanics: the belief, the trap, what frees them */}
              {displayBelief && displayCompulsionName && displayVirtueName && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle} accessibilityRole="header">{t('profile.mechanicsTitle')}</Text>
                  <View style={[styles.card, styles.belief]}>
                    <Text style={styles.label}>{L('beliefLabel')}</Text>
                    <Text style={styles.beliefText}>{quote(displayBelief)}</Text>
                    {displayIdentity && (
                      <Text style={styles.identity}>
                        {L('identityLabel')} <Text style={styles.identityText}>{quote(displayIdentity)}</Text>
                      </Text>
                    )}
                  </View>
                  <View style={[styles.card, styles.trap]}>
                    <Text style={[styles.label, styles.trapLabel]}>{L('compulsionLabel')}</Text>
                    <Text style={styles.poleName}>{displayCompulsionName}</Text>
                    <Text style={styles.cardText}>{displayCompulsionDesc}</Text>
                  </View>
                  <Text style={styles.toFreedom} accessibilityElementsHidden importantForAccessibility="no">↓</Text>
                  <View style={[styles.card, styles.free]}>
                    <Text style={[styles.label, styles.freeLabel]}>{L('virtueLabel')}</Text>
                    <Text style={styles.poleName}>{displayVirtueName}</Text>
                    <Text style={styles.cardText}>{displayVirtueDesc}</Text>
                  </View>
                </View>
              )}

              {/* Safe / under pressure: the two arrows of the type */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle} accessibilityRole="header">{t('profile.arrowsTitle')}</Text>
                <View style={styles.arrows}>
                  <TypeArrows
                    size={216} type={type.num}
                    safe={type.integration.toward} stress={type.disintegration.toward}
                    safeColor={SAFE} stressColor={STRESS}
                  />
                </View>
                <View style={[styles.card, styles.arrowCard, { borderLeftColor: SAFE }]}>
                  <Text style={styles.arrowTitle}>{L('safeTitle')}</Text>
                  <Text style={styles.arrowSub}>{t('profile.safeToward', { a: type.num, b: type.integration.toward })}</Text>
                  <Text style={styles.cardText}>{displayIntegrationDesc}</Text>
                </View>
                <View style={[styles.card, styles.arrowCard, { borderLeftColor: STRESS }]}>
                  <Text style={styles.arrowTitle}>{L('stressTitle')}</Text>
                  <Text style={styles.arrowSub}>{t('profile.stressToward', { a: type.num, b: type.disintegration.toward })}</Text>
                  <Text style={styles.cardText}>{displayDisintegrationDesc}</Text>
                </View>
                <Text style={styles.note}>{t('profile.arrowsNote')}</Text>
              </View>

              {/* Freed */}
              {displayMissionLibre && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle} accessibilityRole="header">{L('liberatedTitle')}</Text>
                  <Text style={styles.sectionBody}>{displayMissionLibre}</Text>
                </View>
              )}
            </>
          )}

          {part === 'support' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle} accessibilityRole="header">
                {personName ? t('profile.keysTitleNamed', { name: personName }) : t('profile.keysTitle')}
              </Text>
              {displayKeys.map((key, index) => (
                <View key={index} style={styles.card}>
                  <View style={styles.keyHead}>
                    <View style={styles.keyNumberCircle}>
                      <Text style={styles.keyNumberText} maxFontSizeMultiplier={1.3}>{index + 1}</Text>
                    </View>
                    <Text style={styles.keyTitle}>{key.title}</Text>
                  </View>
                  <Text style={styles.cardText}>{key.desc}</Text>
                </View>
              ))}
            </View>
          )}

          {part === 'further' && (
            <>
              {/* The instinct and the triptych with this type. A person who
                  took these steps finds their own sheet, the others browse. */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle} accessibilityRole="header">{t('deepen.cardTitle')}</Text>
                <DeeperLink
                  title={t('deepen.instinct.title')}
                  value={instinct ? instinctName(instinct, locale) : t('deepen.instinct.browse', { n: type.num })}
                  onPress={() => router.push(`/instincts?type=${type.num}${instinct ? `&instinct=${instinct}` : ''}` as never)}
                />
                <DeeperLink
                  title={t('deepen.triptych.title')}
                  value={triptych ? triptych.join(' · ') : t('deepen.triptych.browse', { n: type.num })}
                  onPress={() => router.push((triptych
                    ? `/triptych?t=${triptych.join('-')}`
                    : `/triptych?type=${type.num}`) as never)}
                />
                <Text style={styles.note}>{t('deepen.caveat')}</Text>
              </View>

              {/* Adults: the age texts and the keys are written for a child */}
              {!forChild && (
                <View style={styles.section}>
                  <Text style={styles.childNote}>{t('profile.childSectionsNote')}</Text>
                  <Pressable
                    onPress={() => router.push(`/profiles/${type.num}` as never)}
                    accessibilityRole="link"
                    style={({ pressed }) => [styles.childLink, pressed && { opacity: 0.6 }]}
                  >
                    <Text style={styles.childLinkText}>{t('profile.seeChildVersion')}  →</Text>
                  </Pressable>
                </View>
              )}
            </>
          )}

          {/* What happens between you and this person */}
          {member && member.kind !== 'self' && hasSelf && part === (forChild ? 'support' : 'further') && (
            <View style={styles.section}>
              <DeeperLink
                title={t('duo.pair', { a: t('duo.you'), b: member.name })}
                value={t('profile.openDuo')}
                onPress={() => openDuo('self', member.id)}
              />
            </View>
          )}

          {next && (
            <Pressable
              onPress={() => openPart(next)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.nextBtn, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.nextText}>{t('profile.nextPart', { part: t(PART[next].label) })}  →</Text>
            </Pressable>
          )}
        </View>
      </TabScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingBottom: spacing.xxl * 2,
  },
  errorText: {
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.textSoft,
    textAlign: 'center',
    marginTop: 120,
  },

  // Who
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.md },
  who: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  whoText: { flex: 1 },
  typeCircle: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  typeCircleText: { fontFamily: fonts.serif, fontSize: 30, color: colors.white },
  typeName: { fontFamily: fonts.serif, fontSize: 25, lineHeight: 32, color: colors.text },
  wingName: { fontFamily: fonts.serifItalic, fontSize: 17, lineHeight: 24, color: colors.accentText },
  typeShort: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSoft, marginTop: 2 },

  // What the child needs to hear
  toHearCard: {
    backgroundColor: colors.surface, borderRadius: radius.md, borderLeftWidth: 3,
    padding: spacing.md, marginTop: spacing.md,
  },
  toHearTitle: { fontFamily: fonts.sans, fontSize: 12, fontWeight: '600', color: colors.accentText, marginBottom: spacing.xs },
  toHearText: { fontFamily: fonts.serifItalic, fontSize: 18, lineHeight: 27, color: colors.text },

  // ── Wing selector ──
  wingHint: { fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted, marginTop: spacing.md, marginBottom: spacing.sm },
  wingSelector: { flexDirection: 'row', gap: spacing.sm },
  wingPill: {
    flex: 1, minHeight: 48, paddingVertical: 6, paddingHorizontal: spacing.sm,
    borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  wingPillText: { fontFamily: fonts.sans, fontSize: 13, fontWeight: '600', color: colors.textSoft },
  wingPillTextActive: { color: colors.white },
  wingPillSub: { fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted, marginTop: 1 },
  wingPillSubActive: { color: colors.textSoft },

  // ── The parts ──
  partsBar: {
    flexDirection: 'row', backgroundColor: colors.bg, paddingHorizontal: spacing.sm,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  partTab: {
    flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 3,
    paddingHorizontal: 2, borderBottomWidth: 2.5,
  },
  partText: { fontFamily: fonts.sans, fontSize: 12, fontWeight: '500', color: colors.textMuted },
  partTextOn: { color: colors.text, fontWeight: '700' },
  nextBtn: {
    minHeight: 52, alignItems: 'center', justifyContent: 'center',
    marginHorizontal: spacing.lg, marginTop: spacing.xl,
    borderRadius: radius.full, borderWidth: 1, borderColor: colors.accent,
  },
  nextText: { fontFamily: fonts.sans, fontSize: 15, fontWeight: '600', color: colors.accentText },

  // Sections
  section: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xl,
  },
  sectionTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: colors.accentText,
    marginBottom: spacing.md,
  },
  sectionBody: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 24,
    color: colors.textSoft,
  },
  portrait: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 27, color: colors.text },
  card: {
    backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    padding: spacing.lg, marginBottom: spacing.md,
  },
  cardText: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 23, color: colors.textSoft },
  label: {
    fontFamily: fonts.sans, fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase',
    color: colors.textMuted, marginBottom: spacing.xs,
  },
  note: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textMuted, marginTop: spacing.sm },
  sceneNext: { marginTop: spacing.md },

  // Ages
  agePicker: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  agePill: {
    flex: 1, minHeight: 44, paddingHorizontal: spacing.xs, borderRadius: radius.full, borderWidth: 1.5, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  agePillText: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '600', color: colors.textSoft },
  currentBand: { color: colors.accentText },

  // Inner mechanics
  driverText: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 23, color: colors.text },
  belief: { borderLeftWidth: 3, borderLeftColor: colors.accent },
  beliefText: {
    fontFamily: fonts.serifItalic,
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
  },
  identity: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 22, color: colors.textSoft, marginTop: spacing.md },
  identityText: { fontFamily: fonts.serif, fontSize: 15, color: colors.text },
  trap: { backgroundColor: 'rgba(192, 113, 58, 0.07)', borderColor: 'rgba(192, 113, 58, 0.35)', marginBottom: 0 },
  trapLabel: { color: STRESS },
  free: { borderColor: SAFE },
  freeLabel: { color: SAFE },
  poleName: { fontFamily: fonts.serif, fontSize: 19, color: colors.text, marginBottom: spacing.xs },
  toFreedom: { fontFamily: fonts.sans, fontSize: 18, lineHeight: 30, color: colors.textMuted, textAlign: 'center' },

  // Arrows
  arrows: { alignItems: 'center', marginBottom: spacing.lg },
  arrowCard: { borderLeftWidth: 3 },
  arrowTitle: { fontFamily: fonts.sans, fontSize: 16, fontWeight: '600', color: colors.text },
  arrowSub: { fontFamily: fonts.sans, fontSize: 13, color: colors.textMuted, marginTop: 2, marginBottom: spacing.sm },

  // Keys
  keyHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  keyNumberCircle: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: colors.accentFill,
    alignItems: 'center', justifyContent: 'center',
  },
  keyNumberText: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '700', color: colors.accentText },
  keyTitle: { flex: 1, fontFamily: fonts.sans, fontSize: 16, lineHeight: 22, fontWeight: '600', color: colors.text },

  childNote: {
    fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: colors.textSoft,
  },
  childLink: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  childLinkText: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '600', color: colors.accentText },

  // L'indice qui fait la différence
  lookalikeIntro: {
    fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: colors.textSoft,
    marginBottom: spacing.md,
  },
  lookalikeHeaderRow: {
    flexDirection: 'row', alignItems: 'center', minHeight: 56, paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
  },
  lookalikeCard: { padding: 0, marginBottom: spacing.sm },
  lookalikeBody: { paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
  lookalikeArrow: { fontFamily: fonts.sans, fontSize: 22, color: colors.textMuted, paddingHorizontal: spacing.xs },
  lookalikeArrowOpen: { transform: [{ rotate: '90deg' }] },
  lookalikeDot: {
    width: 28, height: 28, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', marginRight: spacing.sm,
  },
  lookalikeDotText: {
    fontFamily: fonts.sans, fontSize: 13, fontWeight: '700', color: colors.white,
  },
  lookalikeHeader: {
    flex: 1, fontFamily: fonts.sans, fontSize: 14, fontWeight: '600', color: colors.text,
  },
  lookalikeSituation: {
    fontFamily: fonts.serifItalic, fontSize: 16, lineHeight: 24, color: colors.text,
    marginBottom: spacing.xs,
  },
  lookalikeMotive: {
    fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: colors.textSoft,
    marginTop: spacing.xs,
  },
  lookalikeMotiveLabel: { fontWeight: '700', color: colors.text },
  lookalikeLinks: { marginTop: spacing.sm },
});
