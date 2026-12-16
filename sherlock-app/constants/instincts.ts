// ═══════════════════════════════════════════════════════════════
//  INSTINCTS — texts of the optional instinct step (constants/deepen.ts):
//  the three instincts, then each of them with each of the nine types.
//  Original wording. Neutral names on purpose: "Tête-à-tête" / "One-to-one"
//  for the third one (family app, rated 4+). The type is spoken of in the
//  third person, so that a sheet suits oneself, a child or a loved one.
// ═══════════════════════════════════════════════════════════════

import type { Instinct } from './deepen';
import type { Locale } from '../i18n';

export interface InstinctSheet { name: string; short: string; portrait: string; strength: string; watch: string }
export interface SubtypeSheet { name: string; short: string; portrait: string; key: string }

const INSTINCT_SHEETS: Record<Instinct, Record<Locale, InstinctSheet>> = {
  "preservation": {
    fr: {
      name: "Conservation",
      short: "Avoir chaud, bien manger, dormir, savoir les siens à l'abri : le concret passe d'abord.",
      portrait: "On remarque avant les autres qu'il fait froid, que quelqu'un a faim ou que la batterie se vide. On pense au pull et à l'heure du retour. La maison compte beaucoup, avec un coin à soi et des habitudes qui reviennent. En voyage, on s'installe avant de visiter. Un achat important se réfléchit, et il reste toujours quelque chose dans le placard. On montre son attachement par des gestes utiles : un plat préparé, une couverture tendue, un trajet proposé.",
      strength: "Quand tout s'agite, le repas, les clés et le trajet du retour sont déjà prévus.",
      watch: "Une invitation se refuse vite, à cause de la route ou de la fatigue, et les autres peuvent se croire oubliés.",
    },
    en: {
      name: "Self-preservation",
      short: "Being warm, eating well, sleeping, knowing that loved ones are safe: the practical things come first.",
      portrait: "Someone with this instinct is the first to notice that it is cold, that somebody is hungry or that the battery is running low. They think of the sweater and of the time to head back. Home matters a great deal, with a corner of their own and habits that return. On a trip, they settle in before they explore. A big purchase is thought over, and there is always something left in the cupboard. They show they care through useful gestures: a dish prepared, a blanket held out, a lift offered.",
      strength: "When everything gets hectic, the meal, the keys and the journey home are already taken care of.",
      watch: "An invitation is quickly turned down, because of the journey or tiredness, and others may think they have been forgotten.",
    },
  },
  "social": {
    fr: {
      name: "Social",
      short: "Dans chaque groupe, savoir qui est là, qui manque et quelle place prendre.",
      portrait: "En entrant quelque part, on sent vite l'ambiance : qui parle avec qui, qui reste au bord, ce qui se fait ici. On retient les prénoms et on prend des nouvelles. Un rôle fait plaisir, même discret, comme tenir la liste ou apporter les chaises. Apprendre après coup qu'une fête a eu lieu fait de la peine. Une personne réservée peut avoir cet instinct : elle suit de loin la vie du quartier et tient à y avoir sa place.",
      strength: "Les nouvelles circulent, les gens se rencontrent, et le dernier arrivé trouve une chaise.",
      watch: "Suivre la vie de tout le monde prend du temps : le sommeil et les plus proches attendent parfois leur tour.",
    },
    en: {
      name: "Social",
      short: "In every group, knowing who is there, who is missing and where to fit in.",
      portrait: "Walking in somewhere, this person soon senses the mood: who is talking to whom, who stays on the edge, how things are done here. They remember first names and ask how people are. Having a role makes them happy, even a quiet one, such as keeping the list or bringing the chairs. Finding out afterwards that there was a party hurts. A reserved person can have this instinct too: they follow local life from a distance, and it matters to them to have their place in it.",
      strength: "News gets around, people meet, and the last to arrive finds a chair.",
      watch: "Keeping up with everyone's life takes time: sleep and the people closest to them sometimes have to wait their turn.",
    },
  },
  "bond": {
    fr: {
      name: "Tête-à-tête",
      short: "Un lien fort avec une personne à la fois, et l'envie de compter vraiment pour elle.",
      portrait: "Au milieu de vingt invités, on finit en pleine conversation avec quelqu'un, sans voir l'heure. On préfère une grande amitié à dix bonnes relations. Une chanson qu'on aime s'envoie tout de suite, à une personne précise. Un message drôle éclaire la journée, une réponse trop courte la gâche, et l'on remarque aussitôt quand l'autre a la tête ailleurs. Cela vaut à tout âge, avec un ami, un frère ou une grand-mère. Une passion se vit aussi à fond.",
      strength: "La personne en face reçoit toute l'attention, et elle sent qu'elle a été choisie.",
      watch: "Tout repose parfois sur une seule personne : si elle s'absente, les projets et les autres amis perdent leur goût.",
    },
    en: {
      name: "One-to-one",
      short: "A strong bond with one person at a time, and the wish to really matter to them.",
      portrait: "Put this person among twenty guests and they end up deep in conversation with one of them, with no idea of the time. They would rather have one great friend than ten good acquaintances. A song they love is sent straight away, to one particular person. A funny message brightens the day, a reply that is too short spoils it, and they notice at once when the other person's mind is elsewhere. This is true at any age, with a friend, a brother or a grandmother. A hobby, too, is lived to the full.",
      strength: "The person facing them gets their full attention, and can tell they have been chosen.",
      watch: "Everything sometimes rests on a single person: if that person is away, plans and other friends lose their appeal.",
    },
  },
};

/** "<type>-<instinct>" */
const SUBTYPE_SHEETS: Record<string, Record<Locale, SubtypeSheet>> = {
  "1-preservation": {
    fr: {
      name: "La liste du soir",
      short: "Il prévoit tout, vérifie tout, et se reproche d'abord ses propres oublis.",
      portrait: "La veille d'un départ, le 1 relit la liste pour la troisième fois et ajoute le chargeur que les autres oublieront. Un verre se renverse à table : il éponge avant que quiconque ait bougé, puis s'excuse de l'avoir posé trop près du bord. Il reste aimable, mais sa mâchoire se serre. À ses yeux, si quelque chose tourne mal, c'est qu'il n'a pas assez bien préparé.",
      key: "Choisir une chose de la liste qui peut rester à moitié faite, et constater le lendemain que tout va bien.",
    },
    en: {
      name: "The night-before list",
      short: "They plan for everything, check everything, and blame themselves first when something is forgotten.",
      portrait: "The night before a trip, the 1 goes over the list for the third time and adds the charger everyone else will forget. A glass tips over at dinner: they are mopping up before anyone has moved, then say sorry for putting it too near the edge. They stay pleasant, but their jaw tightens. In their eyes, if something goes wrong, they didn't prepare well enough.",
      key: "Choose one thing on the list that can stay half done, and notice the next day that everything is fine.",
    },
  },
  "1-social": {
    fr: {
      name: "Le diapason",
      short: "Il donne la note juste au groupe et s'attend à être suivi.",
      portrait: "Quand un jeu commence, le 1 a lu la règle en entier et l'explique calmement à tous. Dans un projet à plusieurs, il montre la bonne façon de faire, puis y revient chaque fois que le groupe s'en écarte. On le trouve solide, parfois un peu distant. Il a beaucoup réfléchi pour trouver ce qui est juste : changer de méthode en route lui donnerait l'impression de se trahir.",
      key: "Essayer jusqu'au bout la façon de faire de quelqu'un d'autre, sans la corriger, puis en garder au moins une idée.",
    },
    en: {
      name: "The tuning fork",
      short: "They give the group the right note and expect others to follow.",
      portrait: "When a game begins, the 1 has already read the rules from start to finish and calmly explains them to everyone. In a shared project, they show the right way to do it, then come back to it each time the group drifts. People find them steady, sometimes a little distant. They have thought hard about what is right, and changing method halfway would feel like betraying themselves.",
      key: "Try someone else's way of doing things right to the end, without correcting it, then keep at least one idea from it.",
    },
  },
  "1-bond": {
    fr: {
      name: "Le stylo vert",
      short: "Il croit en ses proches et corrige ce qui pourrait être mieux.",
      portrait: "Un ami lui montre un texte, et le 1 attrape un stylo vert pour noter trois améliorations, les yeux brillants. Si cet ami annule au dernier moment, il le lui dit en face, sans ravaler sa colère comme il le fait ailleurs. Puis il revient et propose son aide. Il place très haut les gens qui comptent pour lui, et un défaut chez eux le touche comme un défaut chez lui.",
      key: "Dire d'abord deux choses réussies, puis demander « Veux-tu mon avis ? » et accepter que la réponse soit non.",
    },
    en: {
      name: "The green pen",
      short: "They believe in the people close to them and correct whatever could be better.",
      portrait: "A friend shows them a piece of writing, and the 1 picks up a green pen and notes three improvements, eyes shining. If that friend cancels at the last minute, the 1 says so face to face, instead of swallowing their anger as they do with other people. Then they come back and offer to help. They place the people who matter to them very high, and a flaw in one of them stings like a flaw of their own.",
      key: "Start with two things that work well, then ask \"Would you like my opinion?\" and accept that the answer may be no.",
    },
  },
  "2-preservation": {
    fr: {
      name: "Le bol de soupe",
      short: "Il prend soin des autres en espérant que quelqu'un s'occupera de lui.",
      portrait: "Un proche s'enrhume, et le 2 lui apporte un bol de soupe avec une petite blague. Quand vient son tour d'être fatigué, il ne le dit pas : il soupire, traîne un peu, attend qu'on vienne. Attachant et joueur, il aime qu'on le dorlote, et se vexe vite si on l'oublie. Demander lui fait peur, car un refus voudrait dire, à ses yeux, qu'il ne compte pas vraiment.",
      key: "S'entraîner à demander une petite chose chaque jour, avec des mots simples, au lieu d'attendre que les autres la devinent.",
    },
    en: {
      name: "The bowl of soup",
      short: "They look after others and hope someone will look after them.",
      portrait: "Someone close catches a cold, and the 2 turns up with a bowl of soup and a little joke. When it is their turn to be tired, they don't say so: they sigh, drag their feet a little and wait for someone to come. Endearing and playful, they love being fussed over, and are quickly hurt if they are forgotten. Asking scares them, because in their eyes a no would mean they don't really matter.",
      key: "Get used to asking for one small thing each day, in plain words, instead of waiting for others to guess it.",
    },
  },
  "2-social": {
    fr: {
      name: "Le carnet d'adresses",
      short: "Il connaît tout le monde et veut que le groupe compte sur lui.",
      portrait: "Un anniversaire à organiser, une équipe à former : le 2 sait déjà qui appeler et qui s'entendra avec qui. Dans une fête, il passe d'un groupe à l'autre, présente les gens, retient les prénoms. Il se rapproche volontiers de ceux qui décident et leur glisse un mot utile. Tant que tout passe par lui, il se sent tranquille : on n'oublie pas quelqu'un dont on a besoin.",
      key: "Venir à une fête pour le seul plaisir d'y être, en laissant quelqu'un d'autre organiser et faire les présentations.",
    },
    en: {
      name: "The address book",
      short: "They know everyone and want the group to count on them.",
      portrait: "A birthday to plan, a team to put together: the 2 already knows who to call and who will get on with whom. At a party, they move from one group to the next, introduce people, remember names. They are happy to move closer to those who make the decisions and slip them a useful word. As long as everything goes through them, they feel at ease: nobody forgets a person they need.",
      key: "Go to a party just for the pleasure of being there, and let someone else do the planning and the introductions.",
    },
  },
  "2-bond": {
    fr: {
      name: "Le bracelet tressé",
      short: "Il donne tout à une personne et voudrait être son préféré.",
      portrait: "Le 2 offre un bracelet fait de ses mains, puis regarde chaque jour s'il est porté. Pour cette personne, il retient tout : son plat favori, sa chanson du moment, la date qui compte. Si elle passe l'après-midi avec quelqu'un d'autre, il redouble d'attentions, ou lui fait sentir sa déception. Être choisi, et choisi en premier, lui prouve qu'il mérite d'être aimé.",
      key: "Passer une journée avec d'autres personnes, sans message ni cadeau, et vérifier le soir que le lien est toujours là.",
    },
    en: {
      name: "The woven bracelet",
      short: "They give everything to one person and hope to be their number one.",
      portrait: "The 2 gives a bracelet they made by hand, then looks each day to see whether it is being worn. They remember everything about this person: the best-loved dish, the song of the moment, the date that matters. If the other person spends the afternoon with someone else, the 2 becomes twice as thoughtful, or lets the disappointment show. Being chosen, and chosen first, proves to them that they deserve to be loved.",
      key: "Spend a day with other people, without sending a message or a gift, and see that evening that the bond is still there.",
    },
  },
  "3-preservation": {
    fr: {
      name: "Le moteur silencieux",
      short: "Il travaille dur, réussit sans bruit, et cache son envie d'être admiré.",
      portrait: "Le projet est rendu en avance, les affaires sont en ordre, et le 3 n'en dit rien. Si on le félicite, il répond que c'était normal, mais son visage s'éclaire une seconde. Un jour de repos, il trouve encore une étagère à ranger. Il veut mériter les compliments, et trouverait gênant de les réclamer. S'arrêter le met mal à l'aise : sur qui compter, si ce n'est sur lui ?",
      key: "Fixer une heure où le travail s'arrête, même inachevé, et répondre simplement « merci » quand arrive un compliment.",
    },
    en: {
      name: "The quiet engine",
      short: "They work hard, succeed without a fuss, and hide their wish to be admired.",
      portrait: "The project is handed in early, everything is in order, and the 3 doesn't mention it. If someone congratulates them, they say it was nothing special, but for a second their face lights up. On a day off, they still find a shelf to tidy. They want to earn compliments, and would find it embarrassing to ask for them. Stopping makes them uneasy: who can they count on, if not themselves?",
      key: "Set a time when work stops, even if it isn't finished, and simply say \"thank you\" when a compliment comes.",
    },
  },
  "3-social": {
    fr: {
      name: "Le porte-drapeau",
      short: "Il brille devant les autres et porte fièrement les couleurs du groupe.",
      portrait: "Il faut une voix pour parler au nom de tous, et le 3 est déjà debout. Il sent en quelques secondes ce que la salle attend, ajuste son ton et choisit l'histoire qui plaira. Le soir, il demande surtout comment on l'a trouvé. Les applaudissements lui disent qu'il a de la valeur. Quand ils s'arrêtent, il craint de ne plus compter, alors il prépare déjà la prochaine occasion.",
      key: "Raconter à une personne proche un moment raté ou ordinaire de la journée, sans l'enjoliver ni en tirer une victoire.",
    },
    en: {
      name: "The flag bearer",
      short: "They shine in front of others and proudly carry the group's flag.",
      portrait: "Someone has to speak for everyone, and the 3 is already on their feet. Within seconds they sense what the room is waiting for, adjust their tone and pick the story people will like. That evening, what they mostly ask is how they came across. Applause tells them they are worth something. When it stops, they worry that they no longer matter, so they are already getting ready for the next occasion.",
      key: "Tell someone close about a moment of the day that went badly or was simply ordinary, without dressing it up or turning it into a win.",
    },
  },
  "3-bond": {
    fr: {
      name: "Le coéquipier rêvé",
      short: "Il met son énergie à faire briller la personne qui compte pour lui.",
      portrait: "Avant le match ou l'examen d'un ami, le 3 l'entraîne, le conseille, choisit même la veste. Quand cet ami gagne, il applaudit le plus fort et parle peu de ses propres succès. Voir l'autre fier de lui vaut toutes les médailles. Il devine vite quel ami on espère, et il le devient. Mais à force de jouer ce personnage, il ne sait plus toujours ce qu'il ressent.",
      key: "Donner un avis qui risque de ne pas plaire, et garder un projet à soi, que personne n'attend ni n'applaudit.",
    },
    en: {
      name: "The dream teammate",
      short: "They put their energy into making the person who matters to them shine.",
      portrait: "Before a friend's match or exam, the 3 coaches them, gives advice, even picks out the jacket. When that friend wins, the 3 claps the loudest and says little about their own successes. Seeing the other person proud of them is worth every medal. They quickly guess what kind of friend is hoped for, and that is who they become. But after playing the part for so long, they don't always know what they feel.",
      key: "Give an opinion that may not please, and keep one personal project going that nobody expects or applauds.",
    },
  },
  "4-preservation": {
    fr: {
      name: "Le sac à dos",
      short: "Il porte beaucoup, se plaint peu, et espère que quelqu'un le verra.",
      portrait: "Le 4 a passé une semaine difficile, mais à table il dit que ça va et passe le sel. En randonnée, il finit le chemin avec une ampoule au pied, et on ne la découvre que le soir. Il ressent pourtant tout très fort, et peu de gens le devinent. Il pense que tenir bon en silence lui vaudra un jour la tendresse et la reconnaissance qui lui manquent.",
      key: "Poser le sac avant qu'il soit trop lourd : dire une seule difficulté, le jour même, à une personne de son choix.",
    },
    en: {
      name: "The backpack",
      short: "They carry a lot, complain little, and hope someone will notice.",
      portrait: "The 4 has had a hard week, but at the table they say they're fine and pass the salt. On a hike, they finish the trail with a blister on their foot, and nobody finds out until the evening. Yet they feel everything very strongly, and few people guess it. They believe that holding on in silence will one day earn them the tenderness and recognition they are missing.",
      key: "Put the bag down before it gets too heavy: share just one difficulty, the same day, with one chosen person.",
    },
  },
  "4-social": {
    fr: {
      name: "La chaise du bout",
      short: "Il se compare aux autres et se sent un peu à part.",
      portrait: "Autour d'une grande table, le 4 choisit la place du bout, écoute les rires et se demande pourquoi tout semble plus simple pour les autres. Sur la photo de groupe, il ne voit que son propre visage, qu'il trouve raté. Il montre sa tristesse et peut en parler longtemps. Il est persuadé qu'il lui manque ce que les autres ont reçu, et attend qu'on lui dise le contraire.",
      key: "Se charger d'une petite tâche pour le groupe, puis retenir, le soir, un moment passé sans se comparer à personne.",
    },
    en: {
      name: "The end seat",
      short: "They compare themselves with others and feel a little apart.",
      portrait: "At a big table, the 4 takes the end seat, listens to the laughter and wonders why everything seems simpler for everyone else. In the group photo, all they see is their own face, which they think came out badly. They show their sadness and can talk about it for a long time. They are convinced they are missing something the others were given, and wait for someone to tell them otherwise.",
      key: "Take on a small job for the group, then, in the evening, pick out one moment that went by without any comparing.",
    },
  },
  "4-bond": {
    fr: {
      name: "Le piano sans sourdine",
      short: "Il ressent fort, le dit fort, et veut compter plus que quiconque.",
      portrait: "Si un ami arrive en retard, le 4 ne boude pas dans son coin : il lui dit qu'il est blessé, et le ton monte. Quelqu'un dessine mieux que lui ? Il critique le dessin, puis travaille jusqu'à le dépasser. Les disputes sont vives, les retrouvailles aussi. Derrière ses exigences, il y a une question : « Est-ce que je compte vraiment pour toi ? » La colère lui fait moins mal que la peine.",
      key: "Attendre que le ton redescende, puis finir la phrase « Ce qui m'a fait de la peine, c'est... » et écouter la réponse.",
    },
    en: {
      name: "The full-volume piano",
      short: "They feel strongly, say so loudly, and want to matter more than anyone else.",
      portrait: "If a friend turns up late, the 4 doesn't sulk in a corner: they say they are hurt, and voices rise. Someone draws better than they do? They find fault with the drawing, then work until their own is better. Arguments are intense, and so is making up. Behind their demands there is a question: \"Do I really matter to you?\" Anger hurts them less than sadness does.",
      key: "Wait for voices to settle, then finish the sentence \"What made me sad was...\" and listen to the answer.",
    },
  },
  "5-preservation": {
    fr: {
      name: "La lampe de poche",
      short: "Il économise son énergie, demande peu et garde du temps pour lui.",
      portrait: "Après une fête, le 5 se retire dans une pièce calme et ne ressort qu'une heure plus tard. Avant une visite, il veut savoir qui vient, et surtout quand cela finit. Il garde toujours un livre d'avance, un paquet de biscuits et une soirée libre. Il ménage son énergie comme la pile d'une lampe de poche : le monde réclame beaucoup, et il craint de se retrouver à plat.",
      key: "Convenir d'une heure de fin avant chaque visite, prendre ensuite du temps au calme, puis revenir partager un moment court.",
    },
    en: {
      name: "The pocket torch",
      short: "They save their energy, ask for little, and keep time for themselves.",
      portrait: "After a party, the 5 slips away to a quiet room and only comes out an hour later. Before a visit, they want to know who is coming, and above all when it ends. They always have a spare book, a packet of biscuits and a free evening in reserve. They save their energy like the battery of a torch: the world asks for a lot, and they are afraid of running flat.",
      key: "Agree on an end time before each visit, take some quiet time afterwards, then come back and share a short moment.",
    },
  },
  "5-social": {
    fr: {
      name: "Le club d'astronomie",
      short: "Il rejoint les autres par une passion commune et de grandes questions.",
      portrait: "Avec des gens qui partagent son sujet, le 5, d'habitude si discret, parle une heure sans regarder sa montre. Il connaît les grands spécialistes, compare leurs idées, rêve d'être reconnu par eux. Au dîner, si l'on parle du voisin ou de la météo, son regard s'éloigne. Il cherche ce qui donne du sens au reste, et se sent accepté pour ce qu'il comprend plus que pour ce qu'il est.",
      key: "Poser à un proche une question sur sa journée, écouter la réponse en entier, puis raconter un moment de la sienne.",
    },
    en: {
      name: "The astronomy club",
      short: "They join others through a shared passion and big questions.",
      portrait: "With people who share their subject, the 5, usually so reserved, talks for an hour without checking the time. They know the great experts, compare their ideas, dream of being respected by them. At dinner, if the talk turns to the people next door or the weather, their gaze drifts away. They are looking for whatever gives meaning to the rest, and feel accepted for what they understand more than for who they are.",
      key: "Ask someone close about their day, listen to the whole answer, then share a moment in return.",
    },
  },
  "5-bond": {
    fr: {
      name: "Le double des clés",
      short: "Il ouvre son monde à une seule personne, choisie avec grand soin.",
      portrait: "Dans un groupe, le 5 reste en retrait. Seul avec l'ami choisi, il montre ses carnets, ses musiques, ses idées les plus étranges, et parle jusqu'au soir. Avant cela, il a observé longtemps. Un secret répété, une promesse oubliée, et la porte se referme sans explication. Il voudrait tout montrer à quelqu'un sans être envahi ni jugé. Se livrer lui coûte tant qu'il ne veut pas se tromper de personne.",
      key: "Dire ce qui a déçu au lieu de disparaître, et ouvrir aussi une petite porte à une deuxième personne.",
    },
    en: {
      name: "The spare key",
      short: "They open their world to just one person, chosen with great care.",
      portrait: "In a group, the 5 stays in the background. Alone with the chosen friend, they show their notebooks, their music, their strangest ideas, and talk until evening. Before getting there, they spent a long time watching. A secret passed on, a promise forgotten, and the door closes without explanation. They would like to show someone everything without being crowded or judged. Opening up costs them so much that they don't want to choose the wrong person.",
      key: "Say what was disappointing instead of disappearing, and open a small door to a second person too.",
    },
  },
  "6-preservation": {
    fr: {
      name: "La rampe d'escalier",
      short: "Il se rassure en s'entourant de gens gentils sur qui compter.",
      portrait: "Le 6 sourit, rend service, prend des nouvelles, et sait toujours qui appeler en cas de pépin. Avant un voyage, il demande trois avis et laisse l'adresse à quelqu'un de sûr. Dans un désaccord, il baisse la voix et dit « comme tu veux », même contrarié. Se fâcher lui paraît risqué : il pourrait perdre l'appui auquel il se tient comme à une rampe.",
      key: "Prendre chaque jour une petite décision sans demander d'avis, puis noter le soir ce qui s'est bien passé.",
    },
    en: {
      name: "The banister",
      short: "They feel safer surrounded by kind people they can count on.",
      portrait: "The 6 smiles, helps out, asks how everyone is, and always knows who to call if something goes wrong. Before a trip, they ask for three opinions and leave the address with someone they trust. In a disagreement, they lower their voice and say \"whatever you prefer\", even when they are upset. Getting angry feels risky: they might lose the support they hold on to like a banister.",
      key: "Make one small decision each day without asking for an opinion, then note in the evening what went well.",
    },
  },
  "6-social": {
    fr: {
      name: "Le planning du frigo",
      short: "Il respire mieux quand le groupe sait qui fait quoi.",
      portrait: "« Qui a réservé ? » Pour un week-end entre amis, le 6 veut un nom, une heure et une adresse. Si le programme change à la dernière minute, il se crispe et rappelle ce qui était convenu. On peut le croire tatillon, pourtant il fait toujours sa part et n'oublie jamais son tour de vaisselle. Une règle suivie par tous lui évite de s'en remettre à son seul jugement, dont il doute.",
      key: "Annoncer les changements tôt, avec leur raison, et laisser dans chaque projet une petite part que personne n'a réglée d'avance.",
    },
    en: {
      name: "The fridge planner",
      short: "They breathe easier when the group knows who is doing what.",
      portrait: "\"Who did the booking?\" For a weekend with friends, the 6 wants a name, a time and an address. If plans change at the last minute, they tense up and remind everyone what was agreed. They can seem fussy, yet they always do their share and never forget their turn at the dishes. A rule that everyone follows spares them from relying on themselves alone, because they doubt their own choices.",
      key: "Announce changes early, with the reason, and leave in every project a small part that nobody has settled in advance.",
    },
  },
  "6-bond": {
    fr: {
      name: "Le grand plongeoir",
      short: "Quand quelque chose lui fait peur, il avance droit dessus.",
      portrait: "À la piscine, le 6 monte tout en haut justement parce que ses jambes tremblent. Dans une dispute, il soutient le regard et attaque avant d'être attaqué. Avec la personne qui compte le plus, il provoque un peu, pour voir si elle reste. On devine rarement qu'il a peur. Il pense que le danger choisit ceux qui reculent, alors il se montre plus solide qu'il ne se sent.",
      key: "Faire une pause avant de foncer, dire sa peur à une personne sûre, puis décider si le défi en vaut la peine.",
    },
    en: {
      name: "The high diving board",
      short: "When something scares them, they head straight for it.",
      portrait: "At the pool, the 6 climbs right to the top precisely because their legs are shaking. In an argument, they hold the other person's gaze and attack before they are attacked. With the person who matters most, they push a little, to see whether that person stays. People rarely guess that they are afraid. They think danger picks those who step back, so they act tougher than they feel.",
      key: "Pause before charging in, tell a trusted person about the fear, then decide whether the challenge is worth it.",
    },
  },
  "7-preservation": {
    fr: {
      name: "Le panier de pique-nique",
      short: "Il repère les bonnes choses et en fait profiter sa petite bande.",
      portrait: "Le 7 connaît le meilleur coin de la plage, l'ami qui prête un vélo et l'heure où il n'y a personne. En vacances, il a prévu le goûter, le plan de secours et la bande qui va avec. Il négocie avec le sourire et oublie parfois de vérifier que l'arrangement convient à tous. Avoir du bon en réserve le rassure : ainsi, ni l'ennui ni le manque ne le surprendront.",
      key: "Passer une soirée sans prévoir la suivante, et demander à chacun si l'arrangement lui convient vraiment avant de conclure.",
    },
    en: {
      name: "The picnic basket",
      short: "They spot the good things and share them with their little crew.",
      portrait: "The 7 knows the best spot on the beach, the friend who lends a bike and the time of day when nobody is around. On holiday, they have thought of the snacks, the backup plan and the crew to go with them. They bargain with a smile and sometimes forget to check that the deal suits everyone. Having good things in reserve reassures them: that way, neither boredom nor going without will catch them by surprise.",
      key: "Spend an evening without planning the next one, and ask each person whether the deal really suits them before settling it.",
    },
  },
  "7-social": {
    fr: {
      name: "La dernière part",
      short: "Il brûle d'envie de se servir, et laisse pourtant passer les autres.",
      portrait: "Il reste une part de tarte. Le 7 la regarde, en rêve, et la tend à son voisin. Quand un projet de groupe s'essouffle, il arrive avec dix idées, fait rire les autres et garde pour lui la corvée. Il craint de passer pour quelqu'un qui ne pense qu'à lui. Alors il reporte ses envies à plus tard, et espère tout bas que son geste sera remarqué.",
      key: "Dire une envie chaque semaine, même futile, et en profiter sans rien donner en échange.",
    },
    en: {
      name: "The last slice",
      short: "They long to help themselves, yet they let the others go first.",
      portrait: "One slice of tart is left. The 7 looks at it, dreams of it, and hands it to the person next to them. When a group project runs out of steam, they turn up with ten ideas, make everyone laugh and keep the boring job for themselves. They are afraid of coming across as selfish. So they put off what they want until later, and quietly hope the gesture will be noticed.",
      key: "Name one wish each week, even a silly one, and enjoy it without giving anything in return.",
    },
  },
  "7-bond": {
    fr: {
      name: "Le cerf-volant",
      short: "Il s'emballe pour un nouvel ami et voit déjà tout en plus grand.",
      portrait: "À peine un ami rencontré, le 7 raconte déjà leur futur voyage, leur cabane, leur projet à deux. Un repas ordinaire devient une fête quand il le décrit, et il y croit. Si l'ami se montre grognon, il invente vite une suite plus gaie. Le quotidien lui semble étroit, alors il s'attache à ce qu'il imagine plus qu'à ce qui est là. Il lui faut quelqu'un qui tienne la ficelle.",
      key: "Choisir un seul des projets rêvés à deux, fixer une date, et le faire en vrai, même en plus petit.",
    },
    en: {
      name: "The kite",
      short: "They get carried away by a new friend and already see everything bigger.",
      portrait: "A new friend has only just appeared, and the 7 is already talking about their future trip together, their treehouse, their big plan for two. An ordinary meal becomes a party when they describe it, and they believe it. If the friend turns grumpy, they quickly invent a happier next chapter. Everyday life feels narrow to them, so they grow attached to what they imagine more than to what is there. They need someone to hold the string.",
      key: "Pick just one of the plans dreamed up together, set a date, and do it for real, even on a smaller scale.",
    },
  },
  "8-preservation": {
    fr: {
      name: "La réserve de bois",
      short: "Il va chercher ce qu'il lui faut, sans demander ni raconter.",
      portrait: "Si le repas tarde, le 8 se lève et se sert. S'il manque un outil, il part le chercher sans prévenir personne. On apprend par hasard qu'il a réparé le vélo d'un ami ou mis de côté de quoi dépanner tout le monde. Attendre l'agace, se justifier aussi. Dépendre de quelqu'un, à ses yeux, c'est risquer de se retrouver démuni, alors il garde toujours de quoi tenir.",
      key: "Dire en une phrase ce qui manque avant d'aller le chercher, et laisser parfois quelqu'un d'autre s'en charger.",
    },
    en: {
      name: "The log pile",
      short: "They go and get what they need, without asking or talking about it.",
      portrait: "If the meal is late, the 8 gets up and finds something to eat. If a tool is missing, they go off to fetch one without telling anyone. People learn by chance that they mended a friend's bike or put aside enough to help everyone out. Waiting annoys them, and so does explaining themselves. In their eyes, depending on someone means risking being left with nothing, so they always keep enough to get by.",
      key: "Say in one sentence what is missing before going to get it, and sometimes let someone else take care of it.",
    },
  },
  "8-social": {
    fr: {
      name: "Le parapluie ouvert",
      short: "Il se met devant les autres dès que quelqu'un les bouscule.",
      portrait: "Celui que personne n'écoute à table, le 8 le remarque et lui donne la parole. Qu'on se moque d'un ami, et il se lève pour répondre, même face à plus grand que lui. Il se fâche rarement pour son propre compte. Si on lui demande comment il va, il change de sujet. Il tient le parapluie pour les autres sans dire qu'il est trempé, car réclamer du soin reviendrait à se montrer fragile.",
      key: "Demander à l'autre s'il veut de l'aide avant d'intervenir, et accepter à son tour une attention sans changer de sujet.",
    },
    en: {
      name: "The open umbrella",
      short: "They step in front as soon as someone is being pushed around.",
      portrait: "At the table, the 8 notices the person nobody is listening to and gives them the floor. If someone makes fun of a friend, the 8 stands up to answer, even facing someone bigger. They rarely get angry on their own behalf. Ask them how they are, and they change the subject. They hold the umbrella for others without saying they are soaked, because asking for care would mean looking fragile.",
      key: "Ask whether the other person wants help before stepping in, and accept some kindness in turn without changing the subject.",
    },
  },
  "8-bond": {
    fr: {
      name: "Le guidon du tandem",
      short: "À deux, il pédale à fond et garde la main sur la direction.",
      portrait: "Le 8 mise toute son énergie sur une personne : il l'embarque dans ses projets, choisit la route, parle franc, et veut qu'elle réponde aussi fort. Si elle prévoit sa journée sans lui, il devient piquant ou quitte la pièce. Une demi-heure plus tard, il revient proposer une balade, comme si de rien n'était. Tenir le guidon lui évite d'avouer à quel point cette personne compte et pourrait le blesser.",
      key: "Laisser l'autre choisir la route une fois sur deux, et dire « je tiens à toi » avant de hausser le ton.",
    },
    en: {
      name: "The tandem handlebars",
      short: "In a pair, they pedal flat out and keep hold of the steering.",
      portrait: "The 8 puts all their energy into one person: they sweep that person into their projects, choose the route, speak plainly, and want an equally strong answer. If the other person plans a day without them, they turn prickly or leave the room. Half an hour later, they are back suggesting a walk, as if nothing had happened. Holding the handlebars saves them from admitting how much this person matters and could hurt them.",
      key: "Let the other person choose the route every other time, and say \"I care about you\" before getting louder.",
    },
  },
  "9-preservation": {
    fr: {
      name: "Le plaid du canapé",
      short: "Il retrouve son calme dans ses petites habitudes, toujours les mêmes.",
      portrait: "Le même bol, le même plaid, le même livre relu, et la journée du 9 s'adoucit. Quand une discussion se tend, il file à la cuisine ou s'occupe les mains. Si on le presse de sortir, il dit oui et ne bouge pas. Le confort couvre une question qu'il évite : « De quoi ai-je envie, moi ? » Y répondre obligerait peut-être à déranger quelqu'un.",
      key: "Se demander, avant de retrouver une habitude, de quoi on a vraiment envie, et y consacrer d'abord dix minutes.",
    },
    en: {
      name: "The sofa blanket",
      short: "They find their calm again in small habits, always the same ones.",
      portrait: "The same bowl, the same blanket, the same book read again, and the day softens for the 9. When a discussion gets tense, they slip off to the kitchen or keep their hands busy. If someone presses them to go out, they say yes and don't move. Comfort covers a question they avoid: \"What do I actually want?\" Answering it might mean disturbing someone.",
      key: "Before going back to a habit, ask \"What do I really want?\" and give that ten minutes first.",
    },
  },
  "9-social": {
    fr: {
      name: "La rallonge de table",
      short: "Il fait de la place à tout le monde et oublie la sienne.",
      portrait: "Arrivé tôt, le 9 installe tout, écoute chacun, plaisante, et rentre épuisé sans en parler. Quand deux amis se disputent, il trouve la phrase qui les ramène à table. Si on le remercie, il s'étonne qu'on l'ait remarqué. Il se donne tout ce mal pour une raison qu'il dit rarement : il n'est pas certain de faire partie de la bande, alors il travaille pour mériter sa place.",
      key: "Dire sa fatigue le jour même, et rester une fois à table pendant que les autres rangent, sans chercher à se rendre utile.",
    },
    en: {
      name: "The fold-out table",
      short: "They make room for everyone and forget their own place.",
      portrait: "The 9 arrives early, sets everything up, listens to everyone, jokes around, and goes home exhausted without a word about it. When two friends argue, the 9 finds the sentence that brings both back to the table. If someone thanks them, they are surprised that anyone noticed. They go to all this trouble for a reason they rarely mention: they are not sure they belong, so they work to earn their place.",
      key: "Mention being tired the same day, and for once stay at the table while the others clear up, without trying to be useful.",
    },
  },
  "9-bond": {
    fr: {
      name: "Le pull emprunté",
      short: "Il se glisse dans les goûts de l'autre et s'y sent bien.",
      portrait: "Son meilleur ami se met à l'escalade, et voilà le 9 qui grimpe aussi. Quand on lui demande quel film il préfère, il regarde l'autre avant de répondre. Il devine ses humeurs et arrondit les angles. Les idées de l'autre lui tiennent chaud, comme un pull qu'il aurait oublié de rendre. Tout seul, il ne sait pas trop quoi choisir. Il tait ses envies, de peur qu'une différence crée une distance.",
      key: "Garder chaque semaine une heure pour une activité choisie sans l'autre, puis lui raconter ce qui a plu.",
    },
    en: {
      name: "The borrowed sweater",
      short: "They slip into the other person's tastes and feel comfortable there.",
      portrait: "Their best friend takes up climbing, and soon the 9 is climbing too. Asked which film they like best, they look at the other person before answering. They sense the other's moods and smooth things over. The other person's ideas keep them warm, like a sweater they forgot to give back. On their own, they don't really know what to choose. They keep their own wishes quiet, for fear that a difference might create a distance.",
      key: "Keep an hour each week for an activity chosen without the other person, then tell them about the best part.",
    },
  },
};

export const instinctSheet = (k: Instinct, locale: Locale): InstinctSheet => INSTINCT_SHEETS[k][locale];
export const instinctName = (k: Instinct, locale: Locale): string => INSTINCT_SHEETS[k][locale].name;
export const subtypeSheet = (type: number, k: Instinct, locale: Locale): SubtypeSheet => SUBTYPE_SHEETS[`${type}-${k}`][locale];
