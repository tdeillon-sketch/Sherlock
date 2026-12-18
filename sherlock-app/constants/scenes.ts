// ═══════════════════════════════════════════════════════════════
//  EVERYDAY SCENES — what each type looks like at home, at school and
//  with others, in one or two sentences. They come from the author's own
//  portraits of the nine types (a child). Shown on the profile pages,
//  "Reconnaître", in the child and general views.
// ═══════════════════════════════════════════════════════════════
import type { Locale } from '../i18n';

export type ScenePlace = 'home' | 'school' | 'others';
export const SCENE_PLACES: ScenePlace[] = ['home', 'school', 'others'];

type Scenes = Record<ScenePlace, string>;

const FR: Scenes[] = [
  {
    home: "Vous avez dit « pas de sucre avant le dîner », et vous grignotez une friandise ? Il vous le fera remarquer.",
    school: "Il prépare son exposé méticuleusement, et stresse à l'idée de faire une erreur.",
    others: "Un camarade ne range pas son sac correctement ? Il soupire, et il le dit.",
  },
  {
    home: "À table, il s'assure que chacun est servi avant de commencer.",
    school: "Les autres lui racontent leurs problèmes. Il écoute, il console, et espère en secret qu'on l'aimera pour cela.",
    others: "Une camarade lui demande de partager son déjeuner ? Il partage sans hésiter, même s'il a faim.",
  },
  {
    home: "« J'ai bien travaillé à l'école ? » Il pose souvent la question, et il guette votre réponse.",
    school: "Un exposé ? C'est une occasion de briller, et il s'y prépare avec ambition.",
    others: "Il regarde ce qui plaît au groupe, et il l'adopte. Les autres enfants le suivent.",
  },
  {
    home: "Il entre dans une pièce et sent tout de suite que quelque chose ne va pas.",
    school: "Ses cahiers sont remplis de dessins en marge. Les maths l'ennuient ; la littérature ou la musique, il s'y jette.",
    others: "« Viens jouer ! » Il hésite. En secret, il se demande pourquoi il ne plaît pas comme il est.",
  },
  {
    home: "Il peut vous parler pendant une heure des dinosaures du Crétacé, et de ce qu'ils mangeaient.",
    school: "Il excelle dans les sujets qui l'intéressent, et se désintéresse du reste.",
    others: "Une journée pleine de monde le laisse vide. Il a besoin de solitude comme on a besoin de respirer.",
  },
  {
    home: "Le programme change ? « Et si ça se passe mal ? »",
    school: "Avant un exposé, il répète vingt fois, demande votre avis et anticipe toutes les questions.",
    others: "Ce qu'il cherche avant tout, c'est un meilleur ami, quelqu'un en qui il peut avoir confiance.",
  },
  {
    home: "Il pleut ? C'est l'occasion de sauter dans les flaques.",
    school: "Il fait rire toute la classe. Rester quarante-cinq minutes sur la même tâche ? Une forme de torture.",
    others: "On lui prend son jouet ? Il hausse les épaules et part jouer à autre chose.",
  },
  {
    home: "« Pourquoi ? » Ce n'est pas de la curiosité : il vérifie que vos raisons sont légitimes.",
    school: "Une règle ne suffit pas à le convaincre. Il teste, pour voir où est la limite et qui commande vraiment.",
    others: "Quelqu'un est traité injustement ? Il s'interpose.",
  },
  {
    home: "« Qu'est-ce que tu veux manger ? » « Euh… je sais pas. C'est pareil. »",
    school: "Pas d'histoires, un travail correct. Mais parfois, on dirait qu'il n'est pas vraiment là.",
    others: "Ses amis veulent faire ceci ? Il fait ceci. Dire « moi, je préfère », il ne l'a pas encore appris.",
  },
];

const EN: Scenes[] = [
  {
    home: "You said \"no sugar before dinner,\" and now you're nibbling on a treat? They will point it out.",
    school: "They prepare their presentation meticulously, and worry about making a mistake.",
    others: "When a classmate's bag isn't packed properly, they sigh, and they say so.",
  },
  {
    home: "At the table, they make sure everyone is served before starting.",
    school: "Others tell them their problems. They listen, they comfort, and secretly hope to be loved for it.",
    others: "A classmate asks them to share their lunch? They share without hesitating, even if they're hungry.",
  },
  {
    home: "\"How did I do at school?\" They ask often, and they watch for your answer.",
    school: "A presentation? It's a chance to shine, and they prepare for it with ambition.",
    others: "They notice what the group likes, and they adopt it. The other children follow them.",
  },
  {
    home: "They walk into a room and feel at once that something is wrong.",
    school: "Their notebooks are full of drawings in the margins. Math bores them; they dive right into literature or music.",
    others: "\"Come and play!\" They hesitate. Secretly, they wonder why people don't like them as they are.",
  },
  {
    home: "They can talk to you for an hour about the dinosaurs of the Cretaceous, and what they ate.",
    school: "They excel in the subjects that interest them, and lose interest in the rest.",
    others: "A day full of people leaves them empty. They need solitude the way we need to breathe.",
  },
  {
    home: "The plan changes? \"What if it goes wrong?\"",
    school: "Before a presentation, they rehearse twenty times, ask what you think and anticipate every question.",
    others: "What they look for above all is a best friend, someone they can trust.",
  },
  {
    home: "It's raining? Time to jump in the puddles.",
    school: "They make the whole class laugh. Forty-five minutes on the same task? A form of torture.",
    others: "Someone takes their toy? They shrug and go play with something else.",
  },
  {
    home: "\"Why?\" It isn't curiosity: they are checking that your reasons are legitimate.",
    school: "A rule is not enough to convince them. They test it, to see where the limit is and who is really in charge.",
    others: "Someone is treated unfairly? They step in.",
  },
  {
    home: "\"What do you want to eat?\" \"Um… I don't know. Anything's fine.\"",
    school: "No trouble, decent work. But sometimes it seems they're not really there.",
    others: "Whatever their friends want to do, they go along with it. Saying \"I'd rather\" is something they haven't learned yet.",
  },
];

export const scenesFor = (type: number, locale: Locale): Scenes | undefined =>
  (locale === 'en' ? EN : FR)[type - 1];
