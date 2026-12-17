// ═══════════════════════════════════════════════════════════════
//  DEEPEN QUESTIONS — the two optional steps (constants/deepen.ts).
//  One everyday situation, three short answers: one per instinct, or one per
//  type of a centre. Same three readers as the base test: 'adulte' about
//  oneself, 'enfant' the parent about their child, 'adulte-obs' about a loved
//  one. In each list the most telling questions come first: the first ones
//  are always asked (6 for the instinct, 3 for a centre), the others only to
//  tell two close answers apart. No answer may show what it stands for.
// ═══════════════════════════════════════════════════════════════

import type { AgeBand } from './quiz_v3';

interface Bilingual { fr: string; en: string }
export interface DeepenQuestion { id: string; q: Bilingual; answers: Record<string, Bilingual> }
export type DeepenDomain = 'instinct' | 'gut' | 'heart' | 'head';

export const DEEPEN_QUESTIONS: Record<AgeBand, Record<DeepenDomain, DeepenQuestion[]>> = {
  'adulte': {
    instinct: [
      {
        id: 'instinct-adulte-1',
        q: { fr: "Quelle phrase vous fait dire oui à une invitation ?", en: "Which words make you say yes to an invitation?" },
        answers: {
          preservation: { fr: "« Viens en chaussons, je fais un feu »", en: "\"Come in your slippers, I'm lighting a fire\"" },
          social: { fr: "« Toute la bande sera là »", en: "\"The whole crowd will be there\"" },
          bond: { fr: "« On sera juste toi et moi »", en: "\"It'll be just you and me\"" },
        },
      },
      {
        id: 'instinct-adulte-2',
        q: { fr: "Quelqu'un de nouveau arrive au travail. Que faites-vous d'abord ?", en: "Someone new starts at work. What do you do first?" },
        answers: {
          preservation: { fr: "Je lui montre où tout se trouve", en: "I show them where everything is" },
          social: { fr: "Je lui présente toute l'équipe", en: "I introduce them to the whole team" },
          bond: { fr: "Je lui propose de déjeuner à deux", en: "I ask them to lunch, just us two" },
        },
      },
      {
        id: 'instinct-adulte-3',
        q: { fr: "Quel genre de cadeau aimez-vous offrir ?", en: "What kind of gift do you like to give?" },
        answers: {
          preservation: { fr: "Un objet solide, qui servira tous les jours", en: "Something sturdy that gets used every day" },
          social: { fr: "Un cadeau commun, avec un mot de chacun", en: "A joint gift, with a note from everyone" },
          bond: { fr: "Un clin d'œil que personne d'autre ne comprend", en: "Something only the two of us understand" },
        },
      },
      {
        id: 'instinct-adulte-4',
        q: { fr: "En rentrant d'une soirée chez des amis, de quoi parlez-vous ?", en: "On the way home from an evening with friends, what do you talk about?" },
        answers: {
          preservation: { fr: "De leur maison et de ce qu'on a mangé", en: "Their house and what we had to eat" },
          social: { fr: "De qui était là et de ce que chacun devient", en: "Who was there and what they're all up to" },
          bond: { fr: "De ma longue discussion avec quelqu'un", en: "The long talk I had with one person" },
        },
      },
      {
        id: 'instinct-adulte-5',
        q: { fr: "Un long trajet en train. Comment passez-vous le temps ?", en: "It's a long train ride. How do you pass the time?" },
        answers: {
          preservation: { fr: "J'installe mon coin : pull, gourde, pique-nique", en: "I set up my spot: sweater, water, picnic" },
          social: { fr: "J'écris à droite à gauche pour prendre des nouvelles", en: "I text around to see how everyone's doing" },
          bond: { fr: "Je parle avec une seule personne jusqu'à l'arrivée", en: "I talk with one person the whole way there" },
        },
      },
      {
        id: 'instinct-adulte-6',
        q: { fr: "Quelqu'un vous a rendu un grand service. Comment dites-vous merci ?", en: "Someone did you a big favor. How do you say thank you?" },
        answers: {
          preservation: { fr: "J'apporte un bon plat ou un panier du jardin", en: "I bring over a good dish or a basket from the garden" },
          social: { fr: "Je le dis devant tout le monde", en: "I say it in front of everyone" },
          bond: { fr: "J'écris une vraie lettre, que personne d'autre ne lira", en: "I write a real letter that no one else will read" },
        },
      },
      {
        id: 'instinct-adulte-7',
        q: { fr: "Au café, quelle table choisissez-vous ?", en: "At a café, which table do you pick?" },
        answers: {
          preservation: { fr: "Celle avec la banquette, près du radiateur", en: "The one with the soft bench, by the heater" },
          social: { fr: "Celle d'où je vois les gens entrer", en: "The one where I can see people come in" },
          bond: { fr: "Celle pour deux, un peu à l'écart", en: "The one for two, a little out of the way" },
        },
      },
      {
        id: 'instinct-adulte-8',
        q: { fr: "Vous vous mettez à la guitare. Comment apprenez-vous ?", en: "You take up the guitar. How do you learn?" },
        answers: {
          preservation: { fr: "Chez moi, dans mon fauteuil, un peu chaque soir", en: "At home in my armchair, a little every evening" },
          social: { fr: "Dans un cours, avec d'autres débutants", en: "In a class, with other beginners" },
          bond: { fr: "Avec quelqu'un qui me montre, note par note", en: "With someone who shows me, note by note" },
        },
      },
      {
        id: 'instinct-adulte-9',
        q: { fr: "Votre rue organise un repas de voisins. Que faites-vous ?", en: "Your street is having a block party. What do you do?" },
        answers: {
          preservation: { fr: "J'installe les tables, les parasols et les rallonges", en: "I set up the tables, umbrellas and extension cords" },
          social: { fr: "Je fais du porte-à-porte pour inviter toute la rue", en: "I go door to door to invite the whole street" },
          bond: { fr: "Je prépare un plat à deux, avec quelqu'un que j'adore", en: "I make a dish together with one person I adore" },
        },
      },
    ],
    gut: [
      {
        id: 'gut-adulte-1',
        q: { fr: "Vous êtes en colère. À quoi le voit-on ?", en: "You're angry. How can people tell?" },
        answers: {
          8: { fr: "À ma voix qui monte, puis c'est vite passé", en: "My voice goes up, then it's over fast" },
          9: { fr: "À presque rien : je m'occupe d'autre chose", en: "They barely can: I go do something else" },
          1: { fr: "À mon « ça va » un peu sec, et je range", en: "I say \"I'm fine\" a bit sharply and start tidying" },
        },
      },
      {
        id: 'gut-adulte-2',
        q: { fr: "Quelqu'un vous passe devant à la boulangerie. Que faites-vous ?", en: "Someone cuts in front of you at the bakery. What do you do?" },
        answers: {
          8: { fr: "Je dis aussitôt : « Pardon, c'est mon tour »", en: "I say right away, \"Sorry, I'm next\"" },
          9: { fr: "Je laisse passer, je ne suis pas à une minute près", en: "I let it go, one more minute is no big deal" },
          1: { fr: "Je soupire : une file, ça se respecte", en: "I sigh: a line is a line" },
        },
      },
      {
        id: 'gut-adulte-3',
        q: { fr: "Chez vous, quelqu'un a nettoyé la cuisine à moitié. Que faites-vous ?", en: "Someone at home only half cleaned the kitchen. What do you do?" },
        answers: {
          8: { fr: "Je le dis : « Il reste la poêle, tu finis ? »", en: "I say so: \"There's still the pan, can you finish?\"" },
          9: { fr: "Je dis merci, et le reste attendra", en: "I say thanks, and the rest can wait" },
          1: { fr: "Je repasse derrière, c'est plus fort que moi", en: "I go over it again, I can't help it" },
        },
      },
      {
        id: 'gut-adulte-4',
        q: { fr: "On vous demande un coup de main alors que vous vouliez souffler. Que répondez-vous ?", en: "You wanted a break and someone asks for a hand. What do you say?" },
        answers: {
          8: { fr: "« Non, pas aujourd'hui », et c'est réglé", en: "\"No, not today,\" and that's that" },
          9: { fr: "« Oui, tout à l'heure », et je finis mon café", en: "\"Sure, in a bit,\" and I finish my coffee" },
          1: { fr: "« D'accord », et je le fais comme il faut", en: "\"Okay,\" and I do it properly" },
        },
      },
      {
        id: 'gut-adulte-5',
        q: { fr: "Vous montez un meuble à plusieurs. Quel est votre rôle ?", en: "You're putting furniture together with others. What's your part?" },
        answers: {
          8: { fr: "Je dis qui fait quoi, et on attaque", en: "I say who does what, and we dive in" },
          9: { fr: "Je tiens les planches là où on me le demande", en: "I hold the boards wherever I'm asked to" },
          1: { fr: "Je relis la notice et je vérifie chaque vis", en: "I reread the manual and check every screw" },
        },
      },
    ],
    heart: [
      {
        id: 'heart-adulte-1',
        q: { fr: "Vous rejoignez une association. Comment vous faites-vous une place ?", en: "You're joining a local club. How do you find your place?" },
        answers: {
          2: { fr: "En rendant de petits services à chacun", en: "By doing small favors for everyone" },
          3: { fr: "En montrant vite ce que je sais faire", en: "By quickly showing what I can do" },
          4: { fr: "En restant moi, même si ça surprend", en: "By being myself, even if it surprises people" },
        },
      },
      {
        id: 'heart-adulte-2',
        q: { fr: "On vous fait un compliment. Lequel vous touche le plus ?", en: "Someone pays you a compliment. Which one means the most?" },
        answers: {
          2: { fr: "« Ça m'a fait du bien de te parler »", en: "\"Talking to you really helped me\"" },
          3: { fr: "« Bravo, tu as vraiment assuré »", en: "\"Wow, you really nailed it\"" },
          4: { fr: "« Je ne connais personne comme toi »", en: "\"I don't know anyone like you\"" },
        },
      },
      {
        id: 'heart-adulte-3',
        q: { fr: "Qu'est-ce qui vous vexe un peu, même si vous n'en dites rien ?", en: "What stings a little, even if you don't say so?" },
        answers: {
          2: { fr: "Avoir donné un coup de main sans un merci", en: "Helping someone out and getting no thank-you" },
          3: { fr: "Avoir réussi sans que personne le remarque", en: "Doing something well and nobody noticing" },
          4: { fr: "Entendre que je suis comme tout le monde", en: "Hearing that I'm just like everybody else" },
        },
      },
      {
        id: 'heart-adulte-4',
        q: { fr: "Vous changez de photo de profil. Laquelle choisissez-vous ?", en: "You're changing your profile picture. Which one do you pick?" },
        answers: {
          2: { fr: "Une photo avec des gens que j'aime", en: "One with people I love" },
          3: { fr: "Une photo nette et réussie, prise un bon jour", en: "A sharp, great-looking one from a good day" },
          4: { fr: "Une photo un peu floue, mais qui me ressemble", en: "A slightly blurry one that feels like me" },
        },
      },
      {
        id: 'heart-adulte-5',
        q: { fr: "Vous tenez un stand de vide-grenier. Qu'est-ce qui vous plaît le plus ?", en: "You're running a table at a yard sale. What do you enjoy most?" },
        answers: {
          2: { fr: "Bavarder et glisser un petit cadeau en plus", en: "Chatting and slipping in a little extra gift" },
          3: { fr: "Avoir le stand qui marche le mieux de la rue", en: "Having the busiest table on the street" },
          4: { fr: "Montrer des objets qu'on ne voit nulle part ailleurs", en: "Showing things you won't see anywhere else" },
        },
      },
    ],
    head: [
      {
        id: 'head-adulte-1',
        q: { fr: "Vous attendez une réponse importante et elle tarde. Que faites-vous ?", en: "You're waiting on an important answer and it's taking a while. What do you do?" },
        answers: {
          5: { fr: "Je me plonge dans un autre sujet, sans en parler", en: "I bury myself in something else and keep quiet" },
          6: { fr: "Je prépare déjà un plan B", en: "I start working on a plan B" },
          7: { fr: "Je rêve déjà à tout ce qui viendra après", en: "I'm already dreaming up what comes next" },
        },
      },
      {
        id: 'head-adulte-2',
        q: { fr: "On vous confie une tâche que vous n'avez jamais faite. Que dites-vous ?", en: "You're handed a task you've never done before. What do you say?" },
        answers: {
          5: { fr: "« Je regarde ça au calme et je reviens vers vous »", en: "\"Let me look it over quietly and get back to you\"" },
          6: { fr: "« Qui l'a déjà fait ? J'aimerais son avis »", en: "\"Who's done this before? I'd like their take\"" },
          7: { fr: "« Avec plaisir, j'ai déjà deux ou trois idées »", en: "\"Sounds fun, I already have a few ideas\"" },
        },
      },
      {
        id: 'head-adulte-3',
        q: { fr: "Réunion de rentrée à l'école. Que voulez-vous surtout savoir ?", en: "It's back-to-school night. What do you most want to find out?" },
        answers: {
          5: { fr: "Quelle méthode on suit, et pourquoi celle-là", en: "What teaching method they use, and why" },
          6: { fr: "Qui appeler en cas de souci", en: "Who to call if something comes up" },
          7: { fr: "Quelles sorties sont prévues cette année", en: "What field trips are coming up this year" },
        },
      },
      {
        id: 'head-adulte-4',
        q: { fr: "Vous voulez acheter un vélo. Par où commencez-vous ?", en: "You want to buy a bike. Where do you start?" },
        answers: {
          5: { fr: "Par les comparatifs, lus le soir au calme", en: "With reviews, read quietly in the evening" },
          6: { fr: "Par l'avis d'un proche qui en a un solide", en: "With advice from a friend who has a sturdy one" },
          7: { fr: "Par le magasin, pour tous les essayer", en: "With a trip to the store to try them all" },
        },
      },
      {
        id: 'head-adulte-5',
        q: { fr: "Vous partez pour la journée. Que glissez-vous en plus dans votre sac ?", en: "You're heading out for the day. What extra thing goes in your bag?" },
        answers: {
          5: { fr: "Un livre, pour un moment tranquille", en: "A book, for a quiet moment" },
          6: { fr: "Un chargeur et de la monnaie, au cas où", en: "A charger and some cash, just in case" },
          7: { fr: "Un maillot, on trouvera bien où se baigner", en: "A swimsuit, there's bound to be a place to swim" },
        },
      },
    ],
  },
  'enfant': {
    instinct: [
      {
        id: 'instinct-enfant-1',
        q: { fr: "Quelle fête d'anniversaire demande votre enfant ?", en: "What kind of birthday does your child ask for?" },
        answers: {
          preservation: { fr: "Une tranquille, à la maison, avec son gâteau préféré", en: "A quiet one at home, with their favorite cake" },
          social: { fr: "Une grande, avec toute la classe", en: "A big one, with the whole class" },
          bond: { fr: "Une journée entière avec une seule personne", en: "A whole day with just one friend" },
        },
      },
      {
        id: 'instinct-enfant-2',
        q: { fr: "Avant de dire oui à une activité, que demande votre enfant ?", en: "Before saying yes to an activity, what does your child ask?" },
        answers: {
          preservation: { fr: "« C'est loin ? Ça finit à quelle heure ? »", en: "\"Is it far? What time does it end?\"" },
          social: { fr: "« Il y aura qui ? On sera combien ? »", en: "\"Who's going? How many of us?\"" },
          bond: { fr: "« Est-ce que Lou vient aussi ? »", en: "\"Is Riley coming too?\"" },
        },
      },
      {
        id: 'instinct-enfant-3',
        q: { fr: "En arrivant au camping, quel est le premier réflexe de votre enfant ?", en: "When you get to the campground, what does your child do first?" },
        answers: {
          preservation: { fr: "Installer son coin et ses affaires", en: "Set up their own spot and their things" },
          social: { fr: "Faire le tour pour voir qui est là", en: "Walk around to see who's there" },
          bond: { fr: "Trouver une personne et ne plus la quitter", en: "Find one friend and stick with them" },
        },
      },
      {
        id: 'instinct-enfant-4',
        q: { fr: "Vous parlez de déménager. Quelle est la première question de votre enfant ?", en: "You bring up moving to a new home. What's the first thing your child asks?" },
        answers: {
          preservation: { fr: "« Elle sera comment, ma chambre ? »", en: "\"What will my room be like?\"" },
          social: { fr: "« Il y aura d'autres jeunes dans la rue ? »", en: "\"Will there be other kids on the street?\"" },
          bond: { fr: "« Et Noé, on se verra toujours autant ? »", en: "\"Will I still see Noah just as much?\"" },
        },
      },
      {
        id: 'instinct-enfant-5',
        q: { fr: "Pendant un grand repas de famille, où trouve-t-on votre enfant ?", en: "At a big family meal, where do you find your child?" },
        answers: {
          preservation: { fr: "Au calme, dans le meilleur fauteuil", en: "Somewhere quiet, in the best armchair" },
          social: { fr: "Un peu partout, d'une chaise à l'autre", en: "All over the place, going from chair to chair" },
          bond: { fr: "Dans un coin, en grande discussion à deux", en: "In a corner, deep in conversation with one person" },
        },
      },
      {
        id: 'instinct-enfant-6',
        q: { fr: "En rentrant de l'école, que raconte votre enfant en premier ?", en: "Home from school, what does your child tell you first?" },
        answers: {
          preservation: { fr: "« Il y avait des frites à la cantine »", en: "\"They had fries at lunch today\"" },
          social: { fr: "« Devine qui était absent aujourd'hui »", en: "\"Guess who was out today\"" },
          bond: { fr: "« Avec Sam, on a parlé toute la pause »", en: "\"Sam and I talked the whole break\"" },
        },
      },
      {
        id: 'instinct-enfant-7',
        q: { fr: "Un dimanche de pluie, que propose votre enfant ?", en: "On a rainy Sunday, what does your child suggest?" },
        answers: {
          preservation: { fr: "Une journée en pyjama, avec des crêpes", en: "A pajama day, with pancakes" },
          social: { fr: "Un grand jeu où toute la maison participe", en: "A big game the whole house can play" },
          bond: { fr: "Un film à deux, rien qu'avec vous", en: "A movie, just the two of you" },
        },
      },
      {
        id: 'instinct-enfant-8',
        q: { fr: "Que fait votre enfant d'un gros sachet de bonbons ?", en: "What does your child do with a big bag of candy?" },
        answers: {
          preservation: { fr: "Fait une réserve qui dure des semaines", en: "Keeps a stash that lasts for weeks" },
          social: { fr: "Fait passer le sachet à la ronde", en: "Passes the bag around to everyone" },
          bond: { fr: "Partage moitié-moitié avec une seule personne", en: "Splits it fifty-fifty with one person" },
        },
      },
      {
        id: 'instinct-enfant-9',
        q: { fr: "Que remarque-t-on d'abord dans la chambre de votre enfant ?", en: "What do people notice first in your child's room?" },
        answers: {
          preservation: { fr: "Un petit nid, avec tout à portée de main", en: "A little nest, with everything within reach" },
          social: { fr: "Des souvenirs de classe, d'équipe, de colo", en: "Keepsakes from class, teams and summer camp" },
          bond: { fr: "Des photos et des dessins avec la même personne", en: "Photos and drawings with the same person in them" },
        },
      },
    ],
    gut: [
      {
        id: 'gut-enfant-1',
        q: { fr: "Votre enfant est en colère. Qu'entendez-vous ?", en: "Your child is angry. What do you hear?" },
        answers: {
          8: { fr: "Une porte qui claque, puis c'est oublié", en: "A door slamming, then it's forgotten" },
          9: { fr: "Presque rien : un « bof », et c'est tout", en: "Hardly anything: a \"whatever\" and that's it" },
          1: { fr: "« C'est pas ce qu'on avait dit », preuves à l'appui", en: "\"That's not what we agreed on,\" with proof" },
        },
      },
      {
        id: 'gut-enfant-2',
        q: { fr: "On emprunte ses affaires sans demander. Que fait votre enfant ?", en: "Someone borrows your child's things without asking. What does your child do?" },
        answers: {
          8: { fr: "Va les reprendre aussitôt, sans discuter", en: "Goes and takes them right back" },
          9: { fr: "Laisse faire et prend autre chose", en: "Lets it go and picks up something else" },
          1: { fr: "Rappelle la règle : « On demande avant »", en: "States the rule: \"You have to ask first\"" },
        },
      },
      {
        id: 'gut-enfant-3',
        q: { fr: "Vous êtes en retard, vous dites « vite ». Que fait votre enfant ?", en: "You're running late and say \"hurry up.\" What does your child do?" },
        answers: {
          8: { fr: "Répond : « Arrête de me presser »", en: "Answers, \"Stop rushing me\"" },
          9: { fr: "Garde exactement la même vitesse", en: "Keeps going at exactly the same speed" },
          1: { fr: "Refait d'abord son lacet mal serré", en: "Stops to redo a badly tied shoelace first" },
        },
      },
      {
        id: 'gut-enfant-4',
        q: { fr: "Deux cousins se disputent un jeu. Que fait votre enfant ?", en: "Two cousins are fighting over a game. What does your child do?" },
        answers: {
          8: { fr: "Défend l'un des deux, haut et fort", en: "Stands up for one of them, loud and clear" },
          9: { fr: "Prête son propre jeu, pour avoir la paix", en: "Lends out their own game to keep the peace" },
          1: { fr: "Rappelle à qui c'était de jouer", en: "Points out whose turn it was" },
        },
      },
      {
        id: 'gut-enfant-5',
        q: { fr: "Il faut mettre la table. Comment s'y prend votre enfant ?", en: "The table needs setting. How does your child go about it?" },
        answers: {
          8: { fr: "Distribue les tâches, même aux parents", en: "Hands out jobs, even to the parents" },
          9: { fr: "Pose les assiettes une à une, sans se presser", en: "Sets out the plates one by one, in no hurry" },
          1: { fr: "Aligne les couverts et déplace un verre mal mis", en: "Lines up the forks and moves a misplaced glass" },
        },
      },
    ],
    heart: [
      {
        id: 'heart-enfant-1',
        q: { fr: "Des camarades arrivent à la maison. Que fait votre enfant en premier ?", en: "Friends come over to your place. What does your child do first?" },
        answers: {
          2: { fr: "Demande qui a faim et sort de quoi grignoter", en: "Asks who's hungry and gets out some snacks" },
          3: { fr: "Lance un défi et annonce le record à battre", en: "Starts a challenge and names the score to beat" },
          4: { fr: "Fait découvrir un truc que personne ne connaît", en: "Shares a cool find nobody else knows about" },
        },
      },
      {
        id: 'heart-enfant-2',
        q: { fr: "De quoi se plaint parfois votre enfant après un exposé à plusieurs ?", en: "What does your child sometimes complain about after a group project?" },
        answers: {
          2: { fr: "D'avoir aidé tout le monde, sans même un merci", en: "Helping everyone and not even getting a thank-you" },
          3: { fr: "D'avoir manqué de peu la meilleure note", en: "Just barely missing the top grade" },
          4: { fr: "D'avoir dû faire exactement comme les autres", en: "Having to do it exactly like everyone else" },
        },
      },
      {
        id: 'heart-enfant-3',
        q: { fr: "Vous cuisinez, votre enfant arrive. Quelle phrase lui ressemble le plus ?", en: "You're cooking and your child walks in. Which line sounds most like them?" },
        answers: {
          2: { fr: "« Je viens t'aider, comme ça on papote »", en: "\"I'll help you, that way we can chat\"" },
          3: { fr: "« Devine qui a encore gagné aujourd'hui »", en: "\"Guess who won again today\"" },
          4: { fr: "« Écoute cette chanson, elle est triste et belle »", en: "\"Listen to this song, it's so sad and pretty\"" },
        },
      },
      {
        id: 'heart-enfant-4',
        q: { fr: "Vous tournez une petite vidéo en famille. Que fait votre enfant ?", en: "You're making a little family video. What does your child do?" },
        answers: {
          2: { fr: "Aide chacun à trouver quoi dire", en: "Helps everyone figure out what to say" },
          3: { fr: "Passe devant la caméra, texte bien répété", en: "Steps up to the camera, lines well rehearsed" },
          4: { fr: "Invente une scène bizarre que personne n'attend", en: "Makes up an odd scene nobody sees coming" },
        },
      },
      {
        id: 'heart-enfant-5',
        q: { fr: "Pour une fête de famille, que veut porter votre enfant ?", en: "What does your child want to wear to a family get-together?" },
        answers: {
          2: { fr: "Le pull offert par mamie, pour lui faire plaisir", en: "The sweater from Grandma, to make her happy" },
          3: { fr: "La tenue qui lui vaut toujours des compliments", en: "The outfit that always gets compliments" },
          4: { fr: "Un mélange à sa façon, chapeau compris", en: "A mix all their own, hat included" },
        },
      },
    ],
    head: [
      {
        id: 'head-enfant-1',
        q: { fr: "Premier cours d'une nouvelle activité. Que fait votre enfant ?", en: "It's the first class of a new activity. What does your child do?" },
        answers: {
          5: { fr: "Observe un bon moment avant de participer", en: "Watches for a good while before joining in" },
          6: { fr: "Demande comment ça va se passer", en: "Asks how it's going to work" },
          7: { fr: "Essaie tout le matériel sans attendre", en: "Tries out all the equipment right away" },
        },
      },
      {
        id: 'head-enfant-2',
        q: { fr: "Face à un exercice qui coince, que fait votre enfant ?", en: "When a homework problem won't work out, what does your child do?" },
        answers: {
          5: { fr: "Cherche longtemps sans rien demander", en: "Works at it for ages without asking" },
          6: { fr: "Vient vérifier avec vous, étape par étape", en: "Comes to check each step with you" },
          7: { fr: "Passe à un truc plus drôle, puis y revient", en: "Switches to something more fun, then comes back" },
        },
      },
      {
        id: 'head-enfant-3',
        q: { fr: "Demain, sortie scolaire. Que fait votre enfant la veille au soir ?", en: "There's a field trip tomorrow. What does your child do the night before?" },
        answers: {
          5: { fr: "Pose une ou deux questions pointues sur l'endroit", en: "Asks one or two very specific questions about the place" },
          6: { fr: "Vérifie son sac et redemande l'heure du départ", en: "Checks the bag and asks again what time it leaves" },
          7: { fr: "Raconte déjà tout ce qu'il y aura à faire", en: "Talks nonstop about all the things to do there" },
        },
      },
      {
        id: 'head-enfant-4',
        q: { fr: "Le programme du samedi change au dernier moment. Que dit votre enfant ?", en: "Saturday's plans change at the last minute. What does your child say?" },
        answers: {
          5: { fr: "« Alors je reste ici, j'ai un truc à finir »", en: "\"Then I'll stay here, I have something to finish\"" },
          6: { fr: "« C'est sûr, cette fois ? À quelle heure ? »", en: "\"Is it for sure this time? What time?\"" },
          7: { fr: "« Et si on allait à la piscine, alors ? »", en: "\"So how about we go to the pool instead?\"" },
        },
      },
      {
        id: 'head-enfant-5',
        q: { fr: "Un nouveau jeu arrive sur la table. Que dit votre enfant ?", en: "A brand-new game lands on the table. What does your child say?" },
        answers: {
          5: { fr: "« Jouez sans moi d'abord, je regarde »", en: "\"You guys go first, I'll watch\"" },
          6: { fr: "« On fait un tour pour rien, avant ? »", en: "\"Can we do a practice round first?\"" },
          7: { fr: "« On joue, on comprendra en route »", en: "\"Let's just play, we'll figure it out\"" },
        },
      },
    ],
  },
  'adulte-obs': {
    instinct: [
      {
        id: 'instinct-adulte-obs-1',
        q: { fr: "À quoi ressemble l'anniversaire de votre proche ?", en: "What does your loved one's birthday look like?" },
        answers: {
          preservation: { fr: "Une grasse matinée, puis son plat préféré", en: "Sleeping in, then a favorite meal" },
          social: { fr: "Une maison pleine, du matin au soir", en: "A full house, from morning to night" },
          bond: { fr: "Une longue balade avec une seule personne", en: "A long walk with just one person" },
        },
      },
      {
        id: 'instinct-adulte-obs-2',
        q: { fr: "Au moment de se dire au revoir, que dit votre proche ?", en: "When it's time to say goodbye, what does your loved one say?" },
        answers: {
          preservation: { fr: "« Couvre-toi bien, et prends le reste du gâteau »", en: "\"Bundle up, and take the rest of the cake\"" },
          social: { fr: "« Embrasse tout le monde pour moi »", en: "\"Say hi to everyone for me\"" },
          bond: { fr: "« Je t'appelle demain, on n'a pas fini »", en: "\"I'll call you tomorrow, we're not done talking\"" },
        },
      },
      {
        id: 'instinct-adulte-obs-3',
        q: { fr: "Comment sont les appels de votre proche ?", en: "What are your loved one's phone calls like?" },
        answers: {
          preservation: { fr: "Très concrets : la santé, la maison, le jardin", en: "Down to earth: health, the house, the yard" },
          social: { fr: "Pleins de nouvelles de tout le monde", en: "Full of news about everybody" },
          bond: { fr: "Très longs, toujours avec la même personne", en: "Very long, always with the same person" },
        },
      },
      {
        id: 'instinct-adulte-obs-4',
        q: { fr: "Que rapporte votre proche de ses vacances ?", en: "What does your loved one bring back from vacation?" },
        answers: {
          preservation: { fr: "Un bon couteau ou un savon, pour la maison", en: "A good knife or some soap, for the house" },
          social: { fr: "Une babiole pour chacun, sans oublier personne", en: "A little something for everyone, no one left out" },
          bond: { fr: "Un seul cadeau, pour une seule personne", en: "Just one gift, for just one person" },
        },
      },
      {
        id: 'instinct-adulte-obs-5',
        q: { fr: "Au marché, qu'est-ce qui prend le plus de temps à votre proche ?", en: "At the farmers market, what takes your loved one the longest?" },
        answers: {
          preservation: { fr: "Choisir les tomates une par une", en: "Picking out tomatoes one by one" },
          social: { fr: "Saluer la moitié du quartier", en: "Saying hello to half the neighborhood" },
          bond: { fr: "Refaire le monde avec un seul marchand", en: "Having a long heart-to-heart with one vendor" },
        },
      },
      {
        id: 'instinct-adulte-obs-6',
        q: { fr: "Un après-midi se libère. Que propose votre proche ?", en: "An afternoon opens up. What does your loved one suggest?" },
        answers: {
          preservation: { fr: "« On reste ici, je vais réparer l'étagère »", en: "\"Let's stay in, I'll fix that shelf\"" },
          social: { fr: "« On appelle les autres, qui est libre ? »", en: "\"Let's call the others, who's free?\"" },
          bond: { fr: "« Viens, on va marcher, toi et moi »", en: "\"Come on, let's take a walk, you and me\"" },
        },
      },
      {
        id: 'instinct-adulte-obs-7',
        q: { fr: "Après un déménagement, que fait votre proche une fois les cartons vidés ?", en: "After a move, once the boxes are unpacked, what does your loved one do?" },
        answers: {
          preservation: { fr: "Arrange un coin où il fait bon s'asseoir", en: "Sets up a corner that feels good to sit in" },
          social: { fr: "Va se présenter à tous les voisins", en: "Goes to meet all the neighbors" },
          bond: { fr: "Invite une seule personne, et la soirée s'étire", en: "Has one person over and talks late into the night" },
        },
      },
      {
        id: 'instinct-adulte-obs-8',
        q: { fr: "Sur les photos que prend votre proche, que voit-on le plus ?", en: "In the photos your loved one takes, what do you see most?" },
        answers: {
          preservation: { fr: "La maison, le jardin, un gâteau réussi", en: "The house, the yard, a cake that turned out well" },
          social: { fr: "De grandes tablées, avec tout le monde", en: "Long tables, with everybody in the shot" },
          bond: { fr: "Une personne à la fois, de tout près", en: "One person at a time, from up close" },
        },
      },
      {
        id: 'instinct-adulte-obs-9',
        q: { fr: "Quand une chanson lui plaît, que fait votre proche ?", en: "When your loved one likes a song, what do they do with it?" },
        answers: {
          preservation: { fr: "La met pour cuisiner ou prendre un bain", en: "Plays it while cooking or taking a bath" },
          social: { fr: "La fait chanter à toute la voiture", en: "Gets the whole car singing along" },
          bond: { fr: "L'envoie aussitôt à une personne précise", en: "Sends it right away to one particular person" },
        },
      },
    ],
    gut: [
      {
        id: 'gut-adulte-obs-1',
        q: { fr: "Vous n'êtes pas du même avis. Que fait votre proche ?", en: "The two of you disagree. What does your loved one do?" },
        answers: {
          8: { fr: "Défend son idée, et le ton monte un peu", en: "Argues the point, and gets a little louder" },
          9: { fr: "Dit « oui, peut-être », et change de sujet", en: "Says \"yeah, maybe,\" and changes the subject" },
          1: { fr: "Reprend point par point ce qui ne colle pas", en: "Goes through what doesn't add up, point by point" },
        },
      },
      {
        id: 'gut-adulte-obs-2',
        q: { fr: "Le voisin fait du bruit tard le soir. Que fait votre proche ?", en: "The neighbor is noisy late at night. What does your loved one do?" },
        answers: {
          8: { fr: "Va sonner à sa porte", en: "Goes over and rings the doorbell" },
          9: { fr: "Ferme la fenêtre et reprend son film", en: "Shuts the window and goes back to the movie" },
          1: { fr: "Regarde l'heure et soupire : « Quand même »", en: "Checks the time and sighs, \"Honestly, at this hour\"" },
        },
      },
      {
        id: 'gut-adulte-obs-3',
        q: { fr: "Vous accrochez un cadre au mur. Que fait votre proche ?", en: "You're hanging a picture on the wall. What does your loved one do?" },
        answers: {
          8: { fr: "Prend le marteau : « Laisse, je m'en charge »", en: "Takes the hammer: \"Here, I've got this\"" },
          9: { fr: "Dit que c'est très bien comme ça", en: "Says it looks fine just like that" },
          1: { fr: "Recule d'un pas : « Un peu plus à gauche »", en: "Takes a step back: \"A little more to the left\"" },
        },
      },
      {
        id: 'gut-adulte-obs-4',
        q: { fr: "Au téléphone, un vendeur insiste. Que fait votre proche ?", en: "A pushy salesperson calls. What does your loved one do?" },
        answers: {
          8: { fr: "Coupe net : « Ne me rappelez plus »", en: "Cuts it short: \"Don't call me again\"" },
          9: { fr: "Écoute jusqu'au bout et promet d'y réfléchir", en: "Hears them out and promises to think about it" },
          1: { fr: "Explique qu'on ne dérange pas les gens comme ça", en: "Explains that you don't bother people like this" },
        },
      },
      {
        id: 'gut-adulte-obs-5',
        q: { fr: "Vous demandez quoi manger ce soir. Que répond votre proche ?", en: "You ask what to have for dinner. What does your loved one say?" },
        answers: {
          8: { fr: "« Des pâtes », et l'eau chauffe déjà", en: "\"Pasta,\" and the water is already on" },
          9: { fr: "« Comme tu veux, tout me va »", en: "\"Whatever you like, I'm good with anything\"" },
          1: { fr: "« Plutôt des légumes, ce serait plus raisonnable »", en: "\"Vegetables, we really should\"" },
        },
      },
    ],
    heart: [
      {
        id: 'heart-adulte-obs-1',
        q: { fr: "Vous prenez un café avec votre proche. De quoi parlez-vous surtout ?", en: "You're having coffee with your loved one. What do you mostly talk about?" },
        answers: {
          2: { fr: "De vous, et presque jamais de ses propres soucis", en: "You, and almost never their own worries" },
          3: { fr: "De ses projets et de ce qui avance", en: "Their projects and how they're coming along" },
          4: { fr: "De ce qui l'émeut en ce moment, sans détour", en: "Whatever is moving them lately, very openly" },
        },
      },
      {
        id: 'heart-adulte-obs-2',
        q: { fr: "Vous n'avez pas le moral. Que fait votre proche ?", en: "You're feeling down. What does your loved one do?" },
        answers: {
          2: { fr: "Vous prépare votre plat préféré", en: "Makes you your favorite meal" },
          3: { fr: "Propose tout de suite un plan pour en sortir", en: "Comes right up with a plan to turn it around" },
          4: { fr: "Vous parle de ses propres jours gris, sans gêne", en: "Tells you openly about their own gray days" },
        },
      },
      {
        id: 'heart-adulte-obs-3',
        q: { fr: "Comment s'y prend votre proche pour choisir un cadeau ?", en: "How does your loved one go about choosing a gift?" },
        answers: {
          2: { fr: "En se souvenant d'une envie dite en passant", en: "By remembering a wish mentioned in passing" },
          3: { fr: "En repérant vite celui qui fera de l'effet", en: "By quickly spotting the one that will impress" },
          4: { fr: "En cherchant un objet introuvable ailleurs", en: "By hunting for a one-of-a-kind object" },
        },
      },
      {
        id: 'heart-adulte-obs-4',
        q: { fr: "Que montre d'abord votre proche en faisant visiter son logement ?", en: "When showing you around their home, what does your loved one start with?" },
        answers: {
          2: { fr: "Le canapé : « Installe-toi, tu veux un café ? »", en: "The couch: \"Have a seat, want some coffee?\"" },
          3: { fr: "La pièce la plus réussie, bien mise en valeur", en: "The best-looking room, shown at its best" },
          4: { fr: "Un objet chiné, avec toute son histoire", en: "A flea market find, with its whole story" },
        },
      },
      {
        id: 'heart-adulte-obs-5',
        q: { fr: "Des invités arrivent ce soir. Que soigne surtout votre proche ?", en: "Guests are coming tonight. What does your loved one put the most care into?" },
        answers: {
          2: { fr: "Le menu, selon les goûts de chacun", en: "The menu, based on what each person likes" },
          3: { fr: "Une belle table, prête à l'heure", en: "A beautiful table, ready on time" },
          4: { fr: "Une ambiance à part, avec sa musique", en: "A mood like no other, with their own music" },
        },
      },
    ],
    head: [
      {
        id: 'head-adulte-obs-1',
        q: { fr: "La route est barrée et le GPS ne capte plus. Que fait votre proche au volant ?", en: "The road is closed and the GPS is out. Your loved one is driving. What do they do?" },
        answers: {
          5: { fr: "Se gare et réfléchit en silence à l'itinéraire", en: "Pulls over and silently works out the route" },
          6: { fr: "Vous demande votre avis avant de tourner", en: "Asks what you think before turning" },
          7: { fr: "Prend une petite route inconnue, pour voir", en: "Takes some back road just to see" },
        },
      },
      {
        id: 'head-adulte-obs-2',
        q: { fr: "Vous parlez d'un nouveau projet à votre proche. Quelle est sa réponse ?", en: "You tell your loved one about a new project. What do they say?" },
        answers: {
          5: { fr: "« Explique-moi en détail, je vais y réfléchir »", en: "\"Walk me through it and I'll think it over\"" },
          6: { fr: "« Et si ça coince, tu as prévu quoi ? »", en: "\"And if you hit a snag, what's the plan?\"" },
          7: { fr: "« J'adore, et tu pourrais aussi essayer ça »", en: "\"Love it, and you could also try this\"" },
        },
      },
      {
        id: 'head-adulte-obs-3',
        q: { fr: "Après une journée pleine d'imprévus, que fait votre proche en rentrant ?", en: "After a day full of surprises, what does your loved one do back home?" },
        answers: {
          5: { fr: "S'isole une heure pour repenser à tout ça", en: "Slips away for an hour to think it all over" },
          6: { fr: "Vérifie avec vous le programme de demain", en: "Goes over tomorrow's schedule with you" },
          7: { fr: "En fait une histoire drôle et propose une sortie", en: "Turns it into a funny story and suggests going out" },
        },
      },
      {
        id: 'head-adulte-obs-4',
        q: { fr: "Un nouvel appareil de cuisine arrive à la maison. Que fait votre proche ?", en: "A new kitchen gadget arrives at home. What does your loved one do?" },
        answers: {
          5: { fr: "Lit tout le mode d'emploi, dans son coin", en: "Reads the whole manual, off in a corner" },
          6: { fr: "Vous demande de rester pour le premier essai", en: "Asks you to stick around for the first try" },
          7: { fr: "Veut tester trois recettes le soir même", en: "Wants to try three recipes that same night" },
        },
      },
      {
        id: 'head-adulte-obs-5',
        q: { fr: "Au restaurant, aucun plat ne lui est familier. Que fait votre proche ?", en: "Nothing on the menu looks familiar. What does your loved one do?" },
        answers: {
          5: { fr: "Lit toute la carte, ligne par ligne", en: "Reads the entire menu, line by line" },
          6: { fr: "Demande conseil avant de choisir", en: "Asks for a recommendation before choosing" },
          7: { fr: "Commande le plat au nom le plus drôle", en: "Orders the dish with the funniest name" },
        },
      },
    ],
  },
};
