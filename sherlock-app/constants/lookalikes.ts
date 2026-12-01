// ═══════════════════════════════════════════════════════════════
//  Faux amis du profil ("L'indice qui fait la différence")
//
//  Deux types peuvent avoir le même comportement pour des raisons
//  différentes. Chaque paire donne une situation commune et le mobile de
//  chacun des deux types, en FR et en EN. Les mobiles sont stockés en
//  minuscule et sans point final : lookalikeView() ajoute seulement le
//  point, car l'écran les affiche après le libellé "Type N :".
//
//  LOOKALIKE_ORDER donne, pour chaque type, l'ordre d'affichage de ses
//  faux amis (3 par type, 2 pour le type 5). caseId renvoie au cas
//  "faux_amis" du jeu (dossiers.ts) qui oppose les deux mêmes types.
//
//  Les textes ont été vérifiés sur les données de types de l'app
//  (data.ts, quiz_v3.ts, dossiers.ts), et aucun mobile ne reprend une
//  ligne déjà affichée sur le profil.
// ═══════════════════════════════════════════════════════════════

export interface LookalikeText {
  situation: string; // phrase complète, avec son point final
  motiveA: string;   // mobile du type a : minuscule, sans point final
  motiveB: string;   // mobile du type b : idem
}

export interface LookalikePair {
  a: number;
  b: number;
  caseId?: string; // cas faux_amis du jeu (dossiers.ts) qui oppose a et b
  fr: LookalikeText;
  en: LookalikeText;
}

export interface LookalikeView {
  situation: string;
  lines: { type: number; motive: string }[];
  caseId?: string;
}

export const LOOKALIKE_PAIRS: LookalikePair[] = [
  {
    a: 1,
    b: 2,
    caseId: 'm4',
    fr: {
      situation: "Aider à la maison sans attendre qu'on le demande.",
      motiveA: "par sens du devoir, même sans témoin",
      motiveB: "pour faire plaisir, en espérant un merci",
    },
    en: {
      situation: "Helping around the house without waiting to be asked.",
      motiveA: "out of a sense of duty, even with no one watching",
      motiveB: "to make someone happy, hoping for a thank-you",
    },
  },
  {
    a: 1,
    b: 6,
    fr: {
      situation: "Préparer ses affaires la veille et tout vérifier deux fois.",
      motiveA: "parce que les choses doivent être bien faites",
      motiveB: "au cas où quelque chose tournerait mal",
    },
    en: {
      situation: "Getting everything ready the night before and checking it all twice.",
      motiveA: "because things should be done properly",
      motiveB: "in case something goes wrong",
    },
  },
  {
    a: 1,
    b: 9,
    fr: {
      situation: "Respecter les règles et faire ce qui est attendu.",
      motiveA: "parce que la règle est juste à ses yeux",
      motiveB: "pour ne jamais déclencher de conflit",
    },
    en: {
      situation: "Following the rules and doing what is expected.",
      motiveA: "because they see the rule as right",
      motiveB: "so as never to stir up conflict",
    },
  },
  {
    a: 2,
    b: 4,
    caseId: 'a4',
    fr: {
      situation: "Offrir un cadeau fait main, préparé avec beaucoup de soin.",
      motiveA: "pour voir la joie sur le visage de l'autre",
      motiveB: "pour y mettre une part de son monde intérieur",
    },
    en: {
      situation: "Giving a handmade gift, put together with great care.",
      motiveA: "to see the joy on the other person's face",
      motiveB: "to put part of their inner world into it",
    },
  },
  {
    a: 2,
    b: 9,
    fr: {
      situation: "Dire oui à chaque demande, même sans en avoir envie.",
      motiveA: "de peur qu'un non coûte de l'affection",
      motiveB: "parce qu'un non obligerait à s'affirmer",
    },
    en: {
      situation: "Saying yes to every request, even without really wanting to.",
      motiveA: "for fear that a no would mean being loved less",
      motiveB: "because a no would mean taking a stand",
    },
  },
  {
    a: 3,
    b: 4,
    fr: {
      situation: "Passer longtemps à choisir sa tenue avant une sortie.",
      motiveA: "pour faire bonne impression",
      motiveB: "pour ne ressembler à personne",
    },
    en: {
      situation: "Taking a long time to choose an outfit before going out.",
      motiveA: "to make a good impression",
      motiveB: "to look like no one else",
    },
  },
  {
    a: 3,
    b: 7,
    caseId: 'i4',
    fr: {
      situation: "Rebondir très vite après un échec.",
      motiveA: "pour effacer l'échec par la prochaine réussite",
      motiveB: "pour ne pas rester dans ce qui fait mal",
    },
    en: {
      situation: "Bouncing back very quickly from a failure.",
      motiveA: "to erase the failure with the next success",
      motiveB: "so as not to dwell on what hurts",
    },
  },
  {
    a: 3,
    b: 8,
    caseId: 'l4',
    fr: {
      situation: "Prendre naturellement la tête du groupe.",
      motiveA: "pour réussir et gagner l'admiration des autres",
      motiveB: "pour garder la main et protéger ses proches",
    },
    en: {
      situation: "Naturally taking the lead in a group.",
      motiveA: "to succeed and win other people's admiration",
      motiveB: "to stay in control and protect the people close to them",
    },
  },
  {
    a: 4,
    b: 5,
    caseId: 'v5',
    fr: {
      situation: "S'isoler pendant des heures, porte fermée.",
      motiveA: "pour se plonger dans ses émotions",
      motiveB: "pour échapper au trop-plein et recharger son énergie",
    },
    en: {
      situation: "Spending hours alone behind a closed door.",
      motiveA: "to dive into their feelings",
      motiveB: "to escape overload and recharge",
    },
  },
  {
    a: 5,
    b: 7,
    fr: {
      situation: "Se passionner pour un sujet et en parler sans fin.",
      motiveA: "pour comprendre à fond comment ça marche",
      motiveB: "pour le goût de la nouveauté, avant de passer à autre chose",
    },
    en: {
      situation: "Getting passionate about a subject and talking about it endlessly.",
      motiveA: "to get to the bottom of how it works",
      motiveB: "for the excitement of something new, before moving on",
    },
  },
  {
    a: 6,
    b: 8,
    fr: {
      situation: "Contester les règles et tenir tête à l'autorité.",
      motiveA: "pour vérifier qu'on peut vraiment s'y fier",
      motiveB: "pour ne laisser personne décider à sa place",
    },
    en: {
      situation: "Challenging the rules and standing up to authority.",
      motiveA: "to check whether it can really be trusted",
      motiveB: "so that no one decides for them",
    },
  },
  {
    a: 6,
    b: 9,
    caseId: 'f4',
    fr: {
      situation: "Avoir du mal à choisir, même pour un détail.",
      motiveA: "par peur de faire le mauvais choix",
      motiveB: "parce que ses propres envies passent après celles des autres",
    },
    en: {
      situation: "Finding it hard to choose, even over small things.",
      motiveA: "for fear of making the wrong choice",
      motiveB: "because their own wishes come after everyone else's",
    },
  },
  {
    a: 7,
    b: 8,
    fr: {
      situation: "Vouloir toujours plus : veiller plus tard, jouer plus longtemps, aller plus loin.",
      motiveA: "pour prolonger le plaisir et ne rien manquer",
      motiveB: "pour voir où est la limite et qui commande vraiment",
    },
    en: {
      situation: "Always wanting more: staying up later, playing longer, going further.",
      motiveA: "to make the fun last and not miss a thing",
      motiveB: "to find out where the limit is and who is really in charge",
    },
  },
];

/** Pour chaque type, ses faux amis dans l'ordre d'affichage. */
export const LOOKALIKE_ORDER: Record<number, number[]> = {
  1: [6, 9, 2],
  2: [9, 1, 4],
  3: [7, 8, 4],
  4: [5, 2, 3],
  5: [4, 7],
  6: [1, 9, 8],
  7: [3, 8, 5],
  8: [3, 7, 6],
  9: [2, 6, 1],
};

/** La paire des types x et y, dans un sens ou dans l'autre. */
export function getLookalikePair(x: number, y: number): LookalikePair | undefined {
  return LOOKALIKE_PAIRS.find(
    (p) => (p.a === x && p.b === y) || (p.a === y && p.b === x),
  );
}

/** Les paires du type, dans l'ordre de LOOKALIKE_ORDER. */
export function getLookalikesFor(type: number): LookalikePair[] {
  const pairs: LookalikePair[] = [];
  for (const other of LOOKALIKE_ORDER[type] ?? []) {
    const pair = getLookalikePair(type, other);
    if (pair) pairs.push(pair);
  }
  return pairs;
}

// "pour faire plaisir" → "pour faire plaisir." (reste en minuscule après "Type N :")
function toSentence(motive: string): string {
  const text = motive.trim();
  return !text || /[.?!…]$/.test(text) ? text : `${text}.`;
}

/** Texte prêt à afficher : le type `first` en premier (pair.a par défaut),
 *  chaque mobile avec son point final. */
export function lookalikeView(
  pair: LookalikePair,
  locale: 'fr' | 'en',
  first: number = pair.a,
): LookalikeView {
  const text = pair[locale];
  const lineA = { type: pair.a, motive: toSentence(text.motiveA) };
  const lineB = { type: pair.b, motive: toSentence(text.motiveB) };
  return {
    situation: text.situation,
    lines: first === pair.b ? [lineB, lineA] : [lineA, lineB],
    caseId: pair.caseId || undefined,
  };
}
