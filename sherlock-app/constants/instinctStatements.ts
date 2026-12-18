// ═══════════════════════════════════════════════════════════════
//  INSTINCT STATEMENTS — six questions per reader, three sentences each
//  (one per instinct) about the same situation. Same three readers as the
//  base test (constants/quiz_v3.ts): the parent about their child, oneself,
//  a loved one described. No label in the sentences: the answer must not
//  show which instinct it stands for.
// ═══════════════════════════════════════════════════════════════

import type { AgeBand } from './quiz_v3';

export interface InstinctStatement { id: string; txt: string; txtEn: string }
export type InstinctRound = Record<'preservation' | 'social' | 'bond', InstinctStatement>;

export const INSTINCT_STATEMENTS: Record<AgeBand, InstinctRound[]> = {
  'enfant': [
    {
      preservation: { id: 'i1p_enf', txt: "Au retour d'un séjour, raconte surtout la chambre, les repas et la nuit où il a fait froid", txtEn: "After a trip away, talks mostly about the room, the meals and the night they were cold" },
      social: { id: 'i1s_enf', txt: "Au retour d'un séjour, raconte surtout les équipes, les surnoms et les blagues de tout le groupe", txtEn: "After a trip away, talks mostly about the teams, the nicknames and the whole group's jokes" },
      bond: { id: 'i1b_enf', txt: "Au retour d'un séjour, raconte surtout un nouvel ami, dont le prénom revient à chaque phrase", txtEn: "After a trip away, talks mostly about a new friend, whose name comes up in every sentence" },
    },
    {
      preservation: { id: 'i2p_enf', txt: "Passe volontiers un samedi libre à la maison, entre grasse matinée, cuisine et bricolage", txtEn: "Likes spending a free Saturday at home, sleeping late, cooking and making things" },
      social: { id: 'i2s_enf', txt: "Passe volontiers un samedi libre dehors, là où toute la bande se retrouve d'habitude", txtEn: "Likes spending a free Saturday out, wherever the whole gang usually gets together" },
      bond: { id: 'i2b_enf', txt: "Passe volontiers un samedi libre toujours avec la même personne, du matin jusqu'au soir", txtEn: "Likes spending a free Saturday with the same person every time, from morning to evening" },
    },
    {
      preservation: { id: 'i3p_enf', txt: "Pour son anniversaire, pense d'abord au gâteau, au lieu et à ce qu'il faut acheter", txtEn: "For their birthday, thinks first of the cake, the place and what needs buying" },
      social: { id: 'i3s_enf', txt: "Pour son anniversaire, pense d'abord à la liste des invités et aux jeux en équipe", txtEn: "For their birthday, thinks first of the guest list and the games in teams" },
      bond: { id: 'i3b_enf', txt: "Pour son anniversaire, pense d'abord à la seule personne qui doit absolument être là", txtEn: "For their birthday, thinks first of the one person who absolutely has to be there" },
    },
    {
      preservation: { id: 'i4p_enf', txt: "Après une journée difficile, cherche d'abord un bon goûter, une douche chaude et son vieux pull", txtEn: "After a hard day, first looks for a good snack, a hot shower and their old sweater" },
      social: { id: 'i4s_enf', txt: "Après une journée difficile, cherche d'abord à s'asseoir parmi les autres, même sans rien dire", txtEn: "After a hard day, first looks for a seat among the others, even without saying a word" },
      bond: { id: 'i4b_enf', txt: "Après une journée difficile, cherche d'abord quelqu'un à qui tout raconter, la porte fermée", txtEn: "After a hard day, first looks for someone to tell everything to, with the door closed" },
    },
    {
      preservation: { id: 'i5p_enf', txt: "Avant de changer d'école, demande surtout comment seront la cantine, le trajet et les horaires", txtEn: "Before changing schools, asks mostly about the lunches, the journey and the daily timetable" },
      social: { id: 'i5s_enf', txt: "Avant de changer d'école, demande surtout comment seront la classe, les clubs et les groupes dans la cour", txtEn: "Before changing schools, asks mostly about the class, the clubs and the groups in the playground" },
      bond: { id: 'i5b_enf', txt: "Avant de changer d'école, demande surtout quand et où revoir l'ami qui compte le plus", txtEn: "Before changing schools, asks mostly when and where they will see their closest friend again" },
    },
    {
      preservation: { id: 'i6p_enf', txt: "Avant un long trajet, s'occupe surtout des casse-croûte, des coussins et des pauses", txtEn: "Before a long drive, mainly makes sure there are snacks, cushions and regular stops" },
      social: { id: 'i6s_enf', txt: "Avant un long trajet, s'occupe surtout de la musique qui plaira à toute la voiture", txtEn: "Before a long drive, mainly makes sure there is music the whole car will like" },
      bond: { id: 'i6b_enf', txt: "Avant un long trajet, s'occupe surtout de garder le siège voisin pour sa personne préférée", txtEn: "Before a long drive, mainly makes sure the person they like best sits beside them" },
    },
  ],
  'adulte': [
    {
      preservation: { id: 'i1p_ad', txt: "À une fête, je repère vite le buffet, un siège confortable et l'heure du dernier bus", txtEn: "At a party, I soon find the food, a comfortable seat and the time of the last bus" },
      social: { id: 'i1s_ad', txt: "À une fête, je repère vite qui connaît qui, qui manque et qui vient d'arriver", txtEn: "At a party, I soon find out who knows whom, who is missing and who has just arrived" },
      bond: { id: 'i1b_ad', txt: "À une fête, je repère vite la personne avec qui j'aurai envie de parler longtemps", txtEn: "At a party, I soon find the person I'll want to talk to for most of the evening" },
    },
    {
      preservation: { id: 'i2p_ad', txt: "Dans un projet à plusieurs, je m'occupe volontiers du budget, du matériel et des repas", txtEn: "In a shared project, I'm happy to take on the budget, the equipment and the meals" },
      social: { id: 'i2s_ad', txt: "Dans un projet à plusieurs, je m'occupe volontiers des messages au groupe et de la prochaine réunion", txtEn: "In a shared project, I'm happy to take on the group messages and the next meeting" },
      bond: { id: 'i2b_ad', txt: "Dans un projet à plusieurs, je m'occupe volontiers d'une tâche à deux, avec quelqu'un que j'ai choisi", txtEn: "In a shared project, I'm happy to take on a job for two, with someone I chose" },
    },
    {
      preservation: { id: 'i3p_ad', txt: "Un souci me pèse moins après une marche, une douche chaude et un vrai repas", txtEn: "A problem weighs on me less after a walk, a hot shower and a proper meal" },
      social: { id: 'i3s_ad', txt: "Un souci me pèse moins quand j'apprends que d'autres autour de moi vivent la même chose", txtEn: "A problem weighs on me less when I learn that others around me have it too" },
      bond: { id: 'i3b_ad', txt: "Un souci me pèse moins dès que je l'ai confié en entier à une seule personne", txtEn: "A problem weighs on me less once I have told the whole story to just one person" },
    },
    {
      preservation: { id: 'i4p_ad', txt: "Quand une bonne nouvelle arrive, je pense d'abord à ce qu'elle rendra plus facile à la maison", txtEn: "When good news comes, I think first of what it will make easier at home" },
      social: { id: 'i4s_ad', txt: "Quand une bonne nouvelle arrive, je pense d'abord à l'annoncer à tout le monde autour d'une table", txtEn: "When good news comes, I think first of telling everyone together, around the same table" },
      bond: { id: 'i4b_ad', txt: "Quand une bonne nouvelle arrive, je pense d'abord au visage de la personne que j'appellerai en premier", txtEn: "When good news comes, I think first of the person I'll call, and of their face" },
    },
    {
      preservation: { id: 'i5p_ad', txt: "Avant un voyage, je pense surtout au logement, à la valise et à ce que ça va coûter", txtEn: "Before a trip, I mostly think about where to stay, what to pack and what it will cost" },
      social: { id: 'i5s_ad', txt: "Avant un voyage, je pense surtout à ceux qui viennent, à l'ambiance et aux repas tous ensemble", txtEn: "Before a trip, I mostly think about who is coming, the atmosphere and the meals we'll share" },
      bond: { id: 'i5b_ad', txt: "Avant un voyage, je pense surtout aux longues conversations à deux, dans le train ou la voiture", txtEn: "Before a trip, I mostly think about long talks with one person, on the train or in the car" },
    },
    {
      preservation: { id: 'i6p_ad', txt: "Dans un nouveau quartier, je cherche d'abord la bonne boulangerie, le médecin et le marché", txtEn: "In a new area, I look first for a good bakery, a doctor and the market" },
      social: { id: 'i6s_ad', txt: "Dans un nouveau quartier, je cherche d'abord le club, l'association ou le café où les gens se retrouvent", txtEn: "In a new area, I look first for a club, local group or café where people meet" },
      bond: { id: 'i6b_ad', txt: "Dans un nouveau quartier, je cherche d'abord quelqu'un avec qui le courant passe dès le premier bonjour", txtEn: "In a new area, I look first for someone I click with from the very first hello" },
    },
  ],
  'adulte-obs': [
    {
      preservation: { id: 'i1p_adobs', txt: "En arrivant en vacances, s'occupe d'abord des lits, des courses et de la cuisine", txtEn: "At the start of a holiday, first sees to the beds, the shopping and the kitchen" },
      social: { id: 'i1s_adobs', txt: "En arrivant en vacances, s'occupe d'abord de savoir qui arrive quand et ce qu'on fera ensemble", txtEn: "At the start of a holiday, first asks who is coming when and what everyone will do together" },
      bond: { id: 'i1b_adobs', txt: "En arrivant en vacances, s'occupe d'abord de retrouver la personne qui lui a manqué toute l'année", txtEn: "At the start of a holiday, first goes to find the person they have missed all year" },
    },
    {
      preservation: { id: 'i2p_adobs', txt: "Pour un dimanche libre, choisit volontiers la sieste, le jardin et un plat qui mijote", txtEn: "For a free Sunday, happily chooses a nap, some gardening and a slow-cooked meal" },
      social: { id: 'i2s_adobs', txt: "Pour un dimanche libre, choisit volontiers le match du club, la brocante ou la fête du quartier", txtEn: "For a free Sunday, happily chooses a club match, a flea market or a street party" },
      bond: { id: 'i2b_adobs', txt: "Pour un dimanche libre, choisit volontiers une longue promenade à deux, sans répondre au téléphone", txtEn: "For a free Sunday, happily chooses a long walk with one person, leaving the phone unanswered" },
    },
    {
      preservation: { id: 'i3p_adobs', txt: "Quand un souci arrive, règle d'abord le pratique : les rendez-vous, les trajets, les dépenses", txtEn: "When a problem comes up, first sorts out the practical side: appointments, journeys, expenses" },
      social: { id: 'i3s_adobs', txt: "Quand un souci arrive, fait d'abord le tour de ses connaissances pour savoir qui a vécu ça", txtEn: "When a problem comes up, first asks around to find out who else has been through it" },
      bond: { id: 'i3b_adobs', txt: "Quand un souci arrive, appelle d'abord une personne, toujours la même, et lui raconte tout", txtEn: "When a problem comes up, first calls one person, always the same one, and tells them everything" },
    },
    {
      preservation: { id: 'i4p_adobs', txt: "Avec un peu d'argent en plus, s'offre volontiers un bon matelas ou un manteau chaud", txtEn: "Likes to spend a little extra money on a good mattress or a warm winter coat" },
      social: { id: 'i4s_adobs', txt: "Avec un peu d'argent en plus, s'offre volontiers l'inscription à un club ou à une chorale", txtEn: "Likes to spend a little extra money on joining a club or a local choir" },
      bond: { id: 'i4b_adobs', txt: "Avec un peu d'argent en plus, s'offre volontiers un billet de train pour rejoindre un ami parti loin", txtEn: "Likes to spend a little extra money on a train ticket to see a friend who moved away" },
    },
    {
      preservation: { id: 'i5p_adobs', txt: "Au début d'une nouvelle activité, raconte surtout le matériel, les horaires et le prix des cours", txtEn: "When starting a new activity, talks mostly about the equipment, the timetable and the price of lessons" },
      social: { id: 'i5s_adobs', txt: "Au début d'une nouvelle activité, raconte surtout les autres, leurs habitudes et le rôle qu'on lui propose", txtEn: "When starting a new activity, talks mostly about the others, their habits and the role on offer" },
      bond: { id: 'i5b_adobs', txt: "Au début d'une nouvelle activité, raconte surtout la personne avec qui l'entente a été immédiate", txtEn: "When starting a new activity, talks mostly about one person they got on with straight away" },
    },
    {
      preservation: { id: 'i6p_adobs', txt: "Après un désaccord, se détend en retrouvant un bon repas et ses habitudes du soir", txtEn: "After a disagreement, relaxes once a good meal and their usual evening routine are back" },
      social: { id: 'i6s_adobs', txt: "Après un désaccord, se détend en retrouvant sa place à table, parmi tous les autres", txtEn: "After a disagreement, relaxes once they are back in their place at the table, with everyone else" },
      bond: { id: 'i6b_adobs', txt: "Après un désaccord, se détend en retrouvant un fou rire à deux, comme avant la dispute", txtEn: "After a disagreement, relaxes once the two of them are laughing together again, just like before" },
    },
  ],
};

export function findInstinctStmt(id: string, band: AgeBand): InstinctStatement | undefined {
  for (const round of INSTINCT_STATEMENTS[band]) {
    for (const s of Object.values(round)) if (s.id === id) return s;
  }
  return undefined;
}
