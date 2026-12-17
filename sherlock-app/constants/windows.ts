// ═══════════════════════════════════════════════════════════════
//  WINDOWS: the texts of Home. One everyday moment, lived nine ways:
//  one window per type, in the order of the types.
//  voice = what is said inside · here = what matters there ·
//  open = what one gains by looking in.
//  French and English hold the same moments in the same order.
// ═══════════════════════════════════════════════════════════════

import type { Locale } from '../i18n';

export interface WindowTexts { voice: string; here: string; open: string }
export interface Moment { id: string; text: string; windows: WindowTexts[] }

export const MOMENTS: Record<Locale, Moment[]> = {
  fr: [
    {
      id: 'rain', text: "Il pleut, la sortie est annulée.",
      windows: [
        {
          voice: "Mais c'était aujourd'hui. Les sandwichs sont faits, les gourdes sont pleines.",
          here: "Ici, ce qui est prévu compte comme une parole donnée. La pluie aurait pu prévenir.",
          open: "Si on vous dit samedi, ce sera samedi. Même un pique-nique, c'est une vraie promesse.",
        },
        {
          voice: "Oh non, mamie a fait un gâteau exprès. Il faut l'appeler tout de suite.",
          here: "Ici, une sortie, ce sont d'abord des gens qu'on allait voir. On les imagine, la table déjà mise.",
          open: "Tout le monde regardait le ciel. Sans ce coup de fil, le gâteau attendait tout seul, et mamie aussi.",
        },
        {
          voice: "Bon. Tournoi de ping-pong sur la table du salon. Je fais le tableau des matchs.",
          here: "Ici, on aime se coucher en se disant que la journée a été réussie. La pluie n'est pas une excuse.",
          open: "À midi, plus personne ne parle du temps qu'il fait : les demi-finales ont commencé.",
        },
        {
          voice: "J'aime bien ce gris. On dirait que la maison est au fond de l'eau.",
          here: "Ici, la pluie a une couleur et une humeur. Une journée un peu triste peut être une belle journée.",
          open: "Restez une minute devant la vitre. Vous alliez tirer le rideau sur quelque chose de beau.",
        },
        {
          voice: "Annulée ? Donc j'ai tout l'après-midi, et ma porte ferme.",
          here: "Ici, sortir demande des forces. Quelques heures rendues, au calme, c'est presque un cadeau.",
          open: "La même pluie gâche une journée et en offre une autre, deux portes plus loin.",
        },
        {
          voice: "Je le savais. J'ai regardé la météo hier soir. Et ce matin. Et là, encore.",
          here: "Ici, on regarde le ciel avant les autres. Savoir tout le monde au sec, ça détend les épaules.",
          open: "Le jour où cette fenêtre vous annonce du soleil, laissez le parapluie. Le ciel a été vérifié trois fois.",
        },
        {
          voice: "Et si on faisait le pique-nique dans le salon ? Avec la tente ?",
          here: "Ici, la déception dure le temps de trouver une idée. Et les idées arrivent vite.",
          open: "Dans dix ans, vous aurez oublié où vous deviez aller. Pas la tente sur le tapis.",
        },
        {
          voice: "Annulée par qui ? C'est de l'eau. On met des bottes et on y va.",
          here: "Ici, une envie, ça se défend. Laisser un nuage décider de la journée, ça passe mal.",
          open: "Vous revenez avec les chaussettes trempées. C'est peut-être la meilleure promenade du mois.",
        },
        {
          voice: "Bon, ben on reste. On est bien, là, non ? Écoute, ça tape sur le toit.",
          here: "Ici, l'important, c'était d'être ensemble. Dehors ou dedans, ça marche pareil.",
          open: "Vous cherchiez encore comment sauver la journée. Sur le canapé, elle avait déjà commencé.",
        },
      ],
    },
    {
      id: 'glass', text: "Un verre se renverse à table.",
      windows: [
        {
          voice: "Je l'avais vu, ce verre. Beaucoup trop près du bord. J'aurais dû le dire.",
          here: "Ici, on voit ce qui cloche avant les autres. Et on s'en veut un peu quand ça arrive.",
          open: "Suivez ce regard : la carafe aussi est au bord. Cette fois, il y a une main pour la reculer.",
        },
        {
          voice: "Oh, ses oreilles deviennent rouges. Vite, dire que ça m'arrive tout le temps.",
          here: "Ici, un visage passe avant une nappe. Quelqu'un est mal à l'aise, le reste attendra.",
          open: "La tache partira au lavage. Le petit mot glissé à l'oreille, lui, va rester.",
        },
        {
          voice: "Éponge, torchon, verre propre. Vingt secondes, et il ne s'est rien passé.",
          here: "Ici, un pépin se règle vite et bien, pour que le dîner reste un bon dîner.",
          open: "Le repas reprend avant que la gêne s'installe. Vous aviez encore votre fourchette en l'air.",
        },
        {
          voice: "On se disait enfin de vraies choses. Et voilà, on parle d'éponge.",
          here: "Ici, on attend longtemps les moments où l'on se parle pour de bon. Un rien les fait filer.",
          open: "La nappe est changée, on parle du dessert. Une voix vous demande : et alors, tu disais ?",
        },
        {
          voice: "Tiens, ça coule vers la gauche. Donc la table penche. Depuis combien de temps ?",
          here: "Ici, quand tout le monde s'agite, on recule d'un pas. De là, on voit toute la scène.",
          open: "Demain, il y aura une cale sous le pied de la table. Vous mangiez de travers depuis des mois.",
        },
        {
          voice: "Personne ne bouge. Il y a peut-être un éclat, et on est pieds nus.",
          here: "Ici, tenir aux siens, c'est aussi regarder sous la table. On pense déjà à ce qui pourrait suivre.",
          open: "Vous n'avez pas bougé. L'éclat était juste là, sous votre chaise.",
        },
        {
          voice: "Alerte, la marée monte. Les frites d'abord, sauvez les frites.",
          here: "Ici, un dîner tranquille, c'est bien. Un dîner avec un raz de marée, c'est mieux.",
          open: "Votre soupir était prêt. Et vous voilà avec une assiette de frites à bout de bras.",
        },
        {
          voice: "Personne ne se fait gronder pour un verre. Pas à cette table.",
          here: "Ici, on repère vite qui se fait tout petit sur sa chaise. Et on se met devant.",
          open: "Au bout de la table, une tête se relève. Il suffisait que ce soit dit tout haut.",
        },
        {
          voice: "C'est rien, c'est rien. Regarde, ça sèche déjà. On ne va pas se fâcher, hein ?",
          here: "Ici, on sent la dispute arriver de loin. Alors on rend l'affaire toute petite, avant que le ton monte.",
          open: "La dispute n'a pas eu lieu. C'est pour ça que personne n'a pensé à dire merci.",
        },
      ],
    },
    {
      id: 'late', text: "On part en retard.",
      windows: [
        {
          voice: "On avait dit huit heures. Il est huit heures douze. Douze.",
          here: "Ici, l'heure, c'est du respect. Là-bas, des gens attendent et regardent la pendule.",
          open: "Un message part : on sera là à huit heures vingt-quatre. À l'arrivée, le café sera chaud.",
        },
        {
          voice: "Toi, ta veste. Toi, ton goûter. Et moi… ah. Je suis en chaussons.",
          here: "Ici, on pense à chacun, et on se retrouve tout en bas de sa propre liste.",
          open: "Vous cherchez votre écharpe ? Elle est dans le sac. Quelqu'un y a pensé, en chaussons.",
        },
        {
          voice: "Si on coupe par le parc et qu'on court jusqu'au pont, on arrive pile.",
          here: "Ici, un retard est une course qu'on peut encore gagner. Baisser les bras coûte plus que courir.",
          open: "Vous n'y croyiez plus, et vous sonnez avec une minute d'avance. Les joues rouges, mais à l'heure.",
        },
        {
          voice: "Pas ce pull. Avec ce pull, je ne suis pas moi. Deux minutes.",
          here: "Ici, on ne sort pas sans se ressembler. Le bon pull compte autant que la bonne heure.",
          open: "Un pull jaune dans la rue grise. Vous verrez, il valait bien deux minutes.",
        },
        {
          voice: "Dix minutes que ça court partout. Moi, j'ai eu le temps de finir mon chapitre.",
          here: "Ici, le remue-ménage fatigue plus que la route. Alors on se trouve un coin tranquille.",
          open: "Dans tout ce bruit, une paire de chaussures était déjà lacée. Elle attendait près de la porte.",
        },
        {
          voice: "La lumière, c'est bon. Le robinet, c'est bon. La porte. Attends. La porte ?",
          here: "Ici, on part le cœur léger quand on a vérifié. Sinon, la porte trotte dans la tête jusqu'au soir.",
          open: "Sur la route, vous chantez à tue-tête. La porte est fermée, le robinet aussi, vous n'y pensez même pas.",
        },
        {
          voice: "Perdu pour perdu, on s'arrête prendre des croissants ?",
          here: "Ici, le trajet fait partie de la sortie. Ce serait dommage de le passer à regarder l'heure.",
          open: "Vous arriverez cinq minutes plus tard, avec des miettes sur le manteau. Et de bonne humeur.",
        },
        {
          voice: "Allez, tout le monde dehors. Les cheveux, on verra dans la voiture.",
          here: "Ici, quand ça traîne, on prend les choses en main. Attendre que ça se décide tout seul, c'est long.",
          open: "Il y a trois minutes, chacun attendait l'autre dans l'entrée. Maintenant, vous roulez.",
        },
        {
          voice: "Je finis ma tartine. De toute façon, il manque toujours quelqu'un.",
          here: "Ici, des cris dans l'escalier font plus mal qu'un retard. Autant partir sans se fâcher.",
          open: "Au milieu de la course, quelqu'un mâche en paix. Tiens, vous reteniez votre souffle.",
        },
      ],
    },
    {
      id: 'guests', text: "On sonne : des invités que personne n'attendait.",
      windows: [
        {
          voice: "Ils ont vu l'entrée. C'est trop tard. Ils ont vu l'entrée.",
          here: "Ici, on ne reçoit pas à moitié. Dix minutes de plus, et tout était prêt.",
          open: "Le coussin redressé à la hâte, le verre essuyé deux fois : bienvenue, ça se dit aussi comme ça.",
        },
        {
          voice: "Entrez, entrez. On a justement fait beaucoup trop de gratin.",
          here: "Ici, des gens qui sonnent sont des gens qui ont pensé à nous. Ça mérite une assiette.",
          open: "Le gratin était pour quatre, vous êtes sept, et on vous jure qu'il en reste.",
        },
        {
          voice: "Le linge sous le lit, une bougie, un sourire. Voilà, tu peux ouvrir.",
          here: "Ici, une belle soirée se prépare, même au dernier moment. On veut que les gens repartent ravis.",
          open: "La maison a changé de tête en deux minutes. Vous, vous n'avez vu que la bougie.",
        },
        {
          voice: "Les autres savent toujours quoi dire, dans une entrée. Moi, j'ai dû rater le cours.",
          here: "Ici, on a souvent l'impression que les autres ont une chose qu'on n'a pas. Alors on fait à sa façon.",
          open: "Vers la fin, on vous posera une seule question. Vous en parlerez encore dans la voiture.",
        },
        {
          voice: "Si je ne fais pas de bruit, officiellement, je ne suis pas là.",
          here: "Ici, voir du monde, c'est comme entrer dans l'eau froide. On aime bien se mouiller la nuque avant.",
          open: "Quand cette porte finit par s'ouvrir, ce n'est jamais par politesse. On a vraiment envie de vous voir.",
        },
        {
          voice: "On attendait des gens ? Non. Alors c'est qui ? Regarde d'abord par la fenêtre.",
          here: "Ici, on veut savoir qui est là avant d'ouvrir. Une voix connue, et le verrou saute.",
          open: "Quand c'est vous, pas besoin de prévenir. Sonnez à minuit, on descendra vous ouvrir.",
        },
        {
          voice: "Des gens, un mardi. Je sors toutes les chaises, même celle du jardin.",
          here: "Ici, l'imprévu sent la fête. Et un soir ordinaire devient un soir à raconter.",
          open: "Il manquait des assiettes, on a mangé dans des bols. Vous n'avez jamais autant ri un mardi.",
        },
        {
          voice: "Personne ne m'a demandé mon avis. Bon. Puisque vous êtes là, vous restez.",
          here: "Ici, on n'aime pas se faire imposer sa soirée. Une fois la porte passée, par contre, un invité est sacré.",
          open: "Vous comptiez rester cinq minutes. Vos manteaux sont déjà loin, et ça ne se discute pas.",
        },
        {
          voice: "Et mon chocolat qui était encore chaud. Allez, on se serre, il y a de la place.",
          here: "Ici, quitter son calme coûte un peu. Mais laisser des gens sur le palier serait bien pire.",
          open: "Personne n'a couru, personne ne s'est excusé. Vous avez l'impression d'avoir toujours été là.",
        },
      ],
    },
    {
      id: 'door', text: "Une porte claque.",
      windows: [
        {
          voice: "Une porte, ça se ferme avec la poignée. C'est fait pour ça, une poignée.",
          here: "Ici, on a le droit de se fâcher, mais proprement. Même la colère a ses règles.",
          open: "Un quart d'heure plus tard, on vient vous dire : sur un point, j'avais tort. Un seul, mais c'est dit.",
        },
        {
          voice: "J'y vais. Non, j'attends un peu. Bon, j'y vais, avec une tartine.",
          here: "Ici, une porte fermée fait mal des deux côtés. Difficile de rester sur sa chaise.",
          open: "Une assiette attend sur le parquet, devant votre porte. Certaines phrases passent mieux en tartine.",
        },
        {
          voice: "Bon, ça se répare. Chacun dit ce qu'il veut, et avant le dîner, c'est réglé.",
          here: "Ici, rester sur une dispute donne l'impression d'avoir raté quelque chose. Alors on s'y met tout de suite.",
          open: "On frappe avec une idée, alors que vous attendiez des reproches. Et l'idée n'est pas mauvaise.",
        },
        {
          voice: "Ce bruit-là, c'était du chagrin. Personne d'autre ne l'a entendu ?",
          here: "Ici, on écoute surtout le silence d'après. Une peine qui se cache, ça s'entend à travers le bois.",
          open: "Vous aviez entendu une porte. Derrière cette fenêtre, on avait entendu quelqu'un.",
        },
        {
          voice: "Dispute ou courant d'air ? Pas de cris avant. Je dirais courant d'air.",
          here: "Ici, avant de bouger, on cherche à comprendre. S'en mêler trop tôt, ce serait ajouter du bruit.",
          open: "Personne n'est encore accusé de rien. Quelqu'un est d'abord allé voir si une fenêtre était ouverte.",
        },
        {
          voice: "C'était quoi ? C'était qui ? Tout le monde va bien ? Répondez-moi.",
          here: "Ici, un bruit sec, et on compte les siens. Le calme revient quand chacun a répondu.",
          open: "Cette question criée dans l'escalier, c'est une façon de faire l'appel. Et vous êtes sur la liste.",
        },
        {
          voice: "Dix sur dix pour le bruit. Je tente une blague, ou c'est trop tôt ?",
          here: "Ici, une maison fâchée serre le ventre. La sortie la plus proche, c'est souvent le rire.",
          open: "Votre bouderie devait durer jusqu'à demain. Votre bouche a souri avant vous.",
        },
        {
          voice: "Ah non. On revient et on me le dit en face. Je préfère, et de loin.",
          here: "Ici, une colère franche rassure plus qu'un sourire gêné. On sait enfin à quoi s'en tenir.",
          open: "En dix minutes, tout est sorti et plus rien ne traîne. Vous n'y penserez pas cette nuit.",
        },
        {
          voice: "J'ai rien entendu. Enfin si. Mais ils ont tous les deux un peu raison.",
          here: "Ici, les éclats de voix résonnent longtemps. On cherche déjà comment se retrouver.",
          open: "Demandez ce qui s'est passé. Vous aurez les deux versions de l'histoire, et aucun coupable.",
        },
      ],
    },
    {
      id: 'nothing', text: "Une soirée sans rien de prévu.",
      windows: [
        {
          voice: "Enfin. Je vais pouvoir trier ce tiroir qui me regarde depuis lundi.",
          here: "Ici, on se repose mieux quand chaque chose est à sa place. Ranger un tiroir fait un bien fou.",
          open: "Demain, vous trouverez les ciseaux du premier coup. Et quelqu'un aura passé une excellente soirée.",
        },
        {
          voice: "Ça fait longtemps qu'on n'a pas vu la voisine. Elle va bien ? Je vais sonner.",
          here: "Ici, au moindre creux, on pense à quelqu'un. Se garder une heure pour soi demande un effort.",
          open: "Un soir où vous n'attendez rien, on frappe. C'est juste pour savoir comment vous allez.",
        },
        {
          voice: "Toute une soirée ? C'est ce soir que j'apprends à faire sauter les crêpes.",
          here: "Ici, une soirée libre donne envie d'essayer quelque chose. Faire des progrès, ça détend vraiment.",
          open: "À neuf heures, on vous sert une crêpe parfaite. C'est la douzième. Les autres, c'était l'entraînement.",
        },
        {
          voice: "La petite lampe, cette chanson, et on ne me parle pas avant la fin.",
          here: "Ici, le vide ne dure jamais bien longtemps. Trois notes suffisent, et tout remonte.",
          open: "Cette chanson, vous la connaissiez par cœur. Ce soir, sous la petite lampe, vous l'entendez enfin.",
        },
        {
          voice: "Rien. Personne. Un fauteuil. Franchement, je ne vois pas quoi ajouter.",
          here: "Ici, le silence laisse enfin suivre une idée jusqu'au bout. Une seule, mais entière.",
          open: "Au petit déjeuner, on vous explique pourquoi la lune suit la voiture. Il fallait bien une soirée pour ça.",
        },
        {
          voice: "C'est louche, non ? On n'oublie pas un truc ? Un anniversaire ?",
          here: "Ici, un soir trop calme met la puce à l'oreille. On relit le calendrier, puis on s'affale pour de bon.",
          open: "Eh bien si : l'anniversaire, c'est demain. Et de votre côté de la famille, en plus.",
        },
        {
          voice: "Rien de prévu, donc tout est possible. Ciné ? Karaoké ? Raclette ? Les trois ?",
          here: "Ici, un soir vide ressemble à un buffet. Choisir un plat, c'est déjà regretter les autres.",
          open: "Vous pensiez au canapé. À dix heures, vous chantiez dans une brosse à cheveux.",
        },
        {
          voice: "Ce soir, personne ne me dit quoi faire. Même pas moi.",
          here: "Ici, on tient la barre pour les autres, presque tous les jours. Pour une fois, on peut la lâcher.",
          open: "Une tête se pose sur votre épaule, et elle y reste. Cette tendresse-là, peu de gens la voient.",
        },
        {
          voice: "Oh, rien. Que c'est bon, rien. On se met tous là, sous le plaid ?",
          here: "Ici, quand rien n'est prévu, tout le monde est d'accord. C'est rare, et ça se savoure.",
          open: "Quatre tasses vides et pas une photo. C'est pourtant cette soirée-là qu'on vous redemandera.",
        },
      ],
    },
    {
      id: 'news', text: "Une bonne nouvelle arrive.",
      windows: [
        {
          voice: "Voilà. Ça, c'est juste. J'ai beau chercher, je ne trouve rien à redire.",
          here: "Ici, on aime que les efforts finissent par payer. Ce jour-là, le monde est bien rangé.",
          open: "On vous dira seulement : c'est mérité. On avait compté toutes les fois où vous avez recommencé.",
        },
        {
          voice: "Viens là que je te serre. Non mais viens là. Je vais pleurer, moi.",
          here: "Ici, le bonheur des autres réchauffe autant que le sien. Parfois plus.",
          open: "C'était une bonne nouvelle. Le temps d'un câlin, elle a doublé de taille.",
        },
        {
          voice: "Yes. On l'a fait. Je le savais. Et la suite, c'est quand ?",
          here: "Ici, une arrivée donne déjà envie de repartir. S'arrêter pour savourer, c'est presque un sport.",
          open: "Le soir même, on vous demande : et toi, tu rêves de quoi ? Vous vous entendez répondre.",
        },
        {
          voice: "Chut, ne dis plus rien. Je veux me souvenir de la lumière, et de ta voix.",
          here: "Ici, les grandes joies serrent un peu la gorge, parce que l'instant passe. On les sent d'autant plus fort.",
          open: "Vous oublierez la date. Quelqu'un saura encore vous dire comment votre voix tremblait.",
        },
        {
          voice: "C'est immense. Je souris jusqu'aux oreilles, là. Quoi, ça ne se voit pas ?",
          here: "Ici, la joie se vit d'abord à l'intérieur. Dehors, ça se voit un peu plus tard, et ça dure.",
          open: "Pas de cri, sur le moment. Deux jours après, une question très précise. On n'avait pensé qu'à ça.",
        },
        {
          voice: "C'est sûr ? C'est écrit quelque part ? Bon. Alors là, oui, je saute de joie.",
          here: "Ici, on craint de se réjouir trop vite et de tomber de haut. Une fois le sol testé, on danse.",
          open: "On croisait les doigts pour vous depuis des semaines, sans rien dire. Vous l'apprenez ce soir.",
        },
        {
          voice: "On fête ça. Maintenant. Avec quoi ? Avec ce qu'il y a dans le frigo.",
          here: "Ici, une joie se mange chaude. Pourquoi la garder pour samedi ?",
          open: "Vous trinquez un jeudi, au sirop, avec un reste de quiche. Et c'est une vraie fête.",
        },
        {
          voice: "Ah, tu vois. Qui disait qu'on n'y arriverait jamais ? Qui ? Qu'on l'appelle.",
          here: "Ici, une victoire se crie par la fenêtre, surtout quand la bataille a été longue.",
          open: "Tout l'immeuble est au courant, et fier de vous. Vous qui comptiez le dire tout doucement.",
        },
        {
          voice: "Oh, c'est bien, ça. Regarde, tout le monde sourit en même temps.",
          here: "Ici, le plus beau dans la nouvelle, c'est la pièce entière qui se détend d'un coup.",
          open: "Vous regardiez la lettre. En face, on regardait vos visages, sans en perdre une miette.",
        },
      ],
    },
  ],
  en: [
    {
      id: 'rain', text: "It's raining, and the day out is canceled.",
      windows: [
        {
          voice: "But it was supposed to be today. The sandwiches are made. The bottles are full.",
          here: "Here, making a plan is like giving your word. The rain might have warned us.",
          open: "If they tell you Saturday, it will be Saturday. Even a picnic is a real promise.",
        },
        {
          voice: "Oh no, Grandma baked a cake just for this. We have to call her right now.",
          here: "Here, a day out is first of all the people you were going to see. You picture them, table already set.",
          open: "Everyone was watching the sky. Without that call, the cake would still be waiting, and so would Grandma.",
        },
        {
          voice: "Okay. Ping-pong tournament on the dining table. I'll draw up the bracket.",
          here: "Here, it feels good to go to bed knowing the day was a success. Rain is no excuse.",
          open: "By noon, nobody's talking about the weather anymore: the semifinals are on.",
        },
        {
          voice: "I kind of love this gray. It's like the house is at the bottom of the sea.",
          here: "Here, rain has a color and a mood. A day that's a little sad can still be a lovely one.",
          open: "Stay at the window a minute. You were about to close the curtain on something beautiful.",
        },
        {
          voice: "Canceled? So I have the whole afternoon, and a door that closes.",
          here: "Here, going out takes energy. Getting a few quiet hours back is almost a present.",
          open: "The same rain ruins one person's day and makes another's, two doors down.",
        },
        {
          voice: "I knew it. I checked the weather last night. And this morning. And again just now.",
          here: "Here, you look at the sky before anyone else does. Once everybody's dry, your shoulders drop.",
          open: "The day this window tells you it'll be sunny, leave the umbrella. The sky has been checked three times.",
        },
        {
          voice: "What if we have the picnic in the living room? With the tent?",
          here: "Here, disappointment lasts until the next idea. And the next idea is never far off.",
          open: "Ten years from now, you'll have forgotten where you were headed. But not the tent on the rug.",
        },
        {
          voice: "Canceled by who? It's water. Put your boots on, we're going.",
          here: "Here, if you want something, you stand up for it. Letting a cloud run the day doesn't sit well.",
          open: "You come home with soaking wet socks. It may be the best walk you've had all month.",
        },
        {
          voice: "Okay, so we stay in. This is nice, isn't it? Listen to it on the roof.",
          here: "Here, the point was to be together. Indoors or out, it works just the same.",
          open: "You were still working out how to save the day. On the couch, it had already started.",
        },
      ],
    },
    {
      id: 'glass', text: "A glass tips over at the table.",
      windows: [
        {
          voice: "I saw that glass. Way too close to the edge. I should have said something.",
          here: "Here, you spot what's off before anyone else. And you're a little mad at yourself when it happens.",
          open: "Follow that gaze: the pitcher is on the edge too. This time, there's a hand to move it back.",
        },
        {
          voice: "Oh, their ears are turning red. Quick, say it happens to me all the time.",
          here: "Here, a face comes before a tablecloth. Someone feels bad, and the rest can wait.",
          open: "The stain will come out in the wash. The kind word whispered in an ear is going to stay.",
        },
        {
          voice: "Sponge, towel, clean glass. Twenty seconds, and it never happened.",
          here: "Here, you fix a hiccup fast and well, so that a good dinner stays a good dinner.",
          open: "Dinner is back on before anyone can feel awkward. Your fork was still in midair.",
        },
        {
          voice: "We were finally talking about real things. And now we're talking about a sponge.",
          here: "Here, you wait a long time for people to really talk. The smallest thing can scare the moment off.",
          open: "The tablecloth's been changed, dessert comes up. And a voice asks you: so, what were you saying?",
        },
        {
          voice: "Huh, it's running to the left. So the table's crooked. Since when?",
          here: "Here, when everyone else jumps up, you take a step back. From there, you can see the whole scene.",
          open: "Tomorrow there'll be a wedge under the table leg. You'd been eating at a slant for months.",
        },
        {
          voice: "Nobody move. There could be broken glass, and we're all barefoot.",
          here: "Here, caring about people means checking under the table too. You're already thinking about what could happen next.",
          open: "You didn't move. The sliver was right there, under your chair.",
        },
        {
          voice: "Red alert, the tide's coming in. Fries first, save the fries.",
          here: "Here, a quiet dinner is nice. A dinner with a tidal wave is better.",
          open: "You had a sigh all ready. And now you're holding a plate of fries over your head.",
        },
        {
          voice: "Nobody gets yelled at over a glass. Not at this table.",
          here: "Here, you're quick to notice who's shrinking in their chair. And you step in front of them.",
          open: "At the far end of the table, a head comes back up. Someone just had to say it out loud.",
        },
        {
          voice: "It's nothing, it's nothing. Look, it's already drying. We're not going to fight, right?",
          here: "Here, you can feel an argument coming from far away. So you make it all tiny before anyone gets loud.",
          open: "The argument never happened. That's why nobody thought to say thank you.",
        },
      ],
    },
    {
      id: 'late', text: "We're leaving late.",
      windows: [
        {
          voice: "We said eight o'clock. It is eight twelve. Twelve.",
          here: "Here, being on time is respect. Over there, people are waiting and looking at the clock.",
          open: "A text goes out: we'll be there at eight twenty-four. When you arrive, the coffee is hot.",
        },
        {
          voice: "You, your jacket. You, your snack. And me… oh. I'm in my slippers.",
          here: "Here, you think of everyone, and find yourself at the very bottom of your own list.",
          open: "Looking for your scarf? It's in the bag. Someone thought of it, in their slippers.",
        },
        {
          voice: "If we cut through the park and run to the bridge, we'll make it right on time.",
          here: "Here, running late is a race you can still win. Giving up costs more than running.",
          open: "You'd given up hope, and here you are ringing the bell a minute early, with red cheeks.",
        },
        {
          voice: "Not this sweater. In this sweater, I'm not me. Two minutes.",
          here: "Here, you don't leave the house without feeling like yourself. The right sweater matters as much as the right time.",
          open: "A yellow sweater on a gray street. You'll see, it was worth the two minutes.",
        },
        {
          voice: "Ten minutes of everyone running around. I got to finish my chapter.",
          here: "Here, the commotion is more tiring than the trip. So you find yourself a quiet corner.",
          open: "In all that noise, one pair of shoes was already tied. It was waiting by the door.",
        },
        {
          voice: "Lights, okay. Faucet, okay. The door. Wait. The door?",
          here: "Here, you leave with a light heart once you've checked. Otherwise, that door stays on your mind until tonight.",
          open: "On the road, you're singing at the top of your lungs. Door locked, faucet off, and it never crosses your mind.",
        },
        {
          voice: "We're late anyway. Should we stop for croissants?",
          here: "Here, the ride is part of the outing. It'd be a shame to spend it staring at the clock.",
          open: "You'll get there five minutes later, with crumbs on your coat. And in a good mood.",
        },
        {
          voice: "Come on, everybody out. We'll deal with hair in the car.",
          here: "Here, when things drag, you take charge. Waiting for it to sort itself out takes forever.",
          open: "Three minutes ago, you were all waiting for each other in the hallway. Now you're on the road.",
        },
        {
          voice: "I'm finishing my toast. There's always somebody missing anyway.",
          here: "Here, yelling on the stairs hurts more than being late. Might as well leave without a fight.",
          open: "In the middle of the rush, someone is chewing in peace. Funny, you'd been holding your breath.",
        },
      ],
    },
    {
      id: 'guests', text: "The doorbell rings: guests nobody was expecting.",
      windows: [
        {
          voice: "They saw the hallway. It's too late. They saw the hallway.",
          here: "Here, you don't do company halfway. Ten more minutes and everything would have been ready.",
          open: "A cushion straightened in a hurry, a glass wiped twice: that's another way to say welcome.",
        },
        {
          voice: "Come in, come in. We just happened to make way too much lasagna.",
          here: "Here, people at the door are people who thought of us. That deserves a plate.",
          open: "The lasagna was for four, there are seven of you, and they swear there's plenty left.",
        },
        {
          voice: "Laundry under the bed, a candle, a smile. Okay, you can open the door.",
          here: "Here, a great evening takes some prep, even at the last minute. You want people to go home happy.",
          open: "The house changed its look in two minutes. All you noticed was the candle.",
        },
        {
          voice: "Other people always know what to say in a doorway. I must have missed that class.",
          here: "Here, it often feels like others have something you don't. So you do things your own way.",
          open: "Toward the end, they'll ask you just one question. You'll still be talking about it in the car.",
        },
        {
          voice: "If I don't make a sound, then officially I'm not here.",
          here: "Here, seeing people is like getting into cold water. You like to dip a toe in first.",
          open: "When this door finally opens, it's never to be polite. Someone really wants to see you.",
        },
        {
          voice: "Were we expecting people? No. So who is it? Look out the window first.",
          here: "Here, you want to know who it is before you open up. One familiar voice, and the bolt slides back.",
          open: "When it's you, no need to call ahead. Ring at midnight, someone will come down and let you in.",
        },
        {
          voice: "People, on a Tuesday. I'm getting all the chairs, even the one from the yard.",
          here: "Here, a surprise smells like a party. And an ordinary night turns into a story.",
          open: "You ran out of plates and ate out of bowls. You've never laughed so hard on a Tuesday.",
        },
        {
          voice: "Nobody asked me. Fine. Now that you're here, you're staying.",
          here: "Here, you don't like having your evening decided for you. Once they're inside, though, a guest is sacred.",
          open: "You were going to stay five minutes. Your coats are already gone, and it's not up for discussion.",
        },
        {
          voice: "And my hot chocolate was still hot. Oh well, scoot over, there's room.",
          here: "Here, leaving your quiet spot costs you a little. Leaving people on the doorstep would be much worse.",
          open: "Nobody rushed, nobody apologized. You feel like you've always been here.",
        },
      ],
    },
    {
      id: 'door', text: "A door slams.",
      windows: [
        {
          voice: "You close a door with the handle. That's what the handle is for.",
          here: "Here, you're allowed to be angry, but properly. Even anger has its rules.",
          open: "Fifteen minutes later, someone comes to tell you: on one point, I was wrong. Just one, but it's been said.",
        },
        {
          voice: "I'm going in. No, I'll wait a bit. Okay, I'm going in, with a grilled cheese.",
          here: "Here, a closed door hurts on both sides. It's hard to stay in your chair.",
          open: "There's a plate on the floor outside your door. Some things are easier to say in grilled cheese.",
        },
        {
          voice: "Okay, we can fix this. Everybody says what they want, and it's settled by dinner.",
          here: "Here, leaving a fight hanging feels like failing at something. So you get right to it.",
          open: "Someone knocks with an idea, when you were expecting a lecture. And it's not a bad idea.",
        },
        {
          voice: "That was a sad sound. Did nobody else hear it?",
          here: "Here, you listen mostly to the silence afterward. You can hear a hidden hurt right through the wood.",
          open: "You heard a door slam. Behind this window, they heard a person.",
        },
        {
          voice: "A fight or a draft? No yelling beforehand. I'd say a draft.",
          here: "Here, you try to understand before you move. Stepping in too soon would just add noise.",
          open: "So far, nobody's been blamed for anything. Someone went to check for an open window first.",
        },
        {
          voice: "What was that? Who was that? Is everybody okay? Answer me.",
          here: "Here, one sharp noise and you count your people. Calm comes back once everyone has answered.",
          open: "That question shouted up the stairs is a kind of roll call. And you're on the list.",
        },
        {
          voice: "Ten out of ten for volume. Do I try a joke, or is it too soon?",
          here: "Here, an angry house ties your stomach in knots. The nearest way out is often a laugh.",
          open: "You were planning to sulk until tomorrow. Your mouth smiled before you did.",
        },
        {
          voice: "Oh no. Come back here and say it to my face. I'd much rather have that.",
          here: "Here, honest anger is more reassuring than an awkward smile. At least you know where you stand.",
          open: "Ten minutes later, it's all out in the open and nothing's left hanging. You won't lie awake over it tonight.",
        },
        {
          voice: "I didn't hear anything. Okay, I did. But they're both kind of right.",
          here: "Here, raised voices echo for a long time. You're already looking for a way back to each other.",
          open: "Ask what happened. You'll get both sides of the story, and nobody to blame.",
        },
      ],
    },
    {
      id: 'nothing', text: "An evening with nothing planned.",
      windows: [
        {
          voice: "Finally. I can sort out that drawer that's been staring at me since Monday.",
          here: "Here, it's easier to rest when everything's in its place. Cleaning out a drawer feels amazing.",
          open: "Tomorrow, you'll find the scissors on the first try. And someone will have had a wonderful evening.",
        },
        {
          voice: "We haven't seen the neighbor in a while. Is she okay? I'm going to go knock.",
          here: "Here, any free moment brings someone to mind. Keeping an hour for yourself takes effort.",
          open: "One night when you're not expecting anything, there's a knock. It's just to see how you're doing.",
        },
        {
          voice: "A whole evening? Tonight's the night I learn to flip pancakes.",
          here: "Here, a free evening makes you want to try something. Getting better at it is how you unwind.",
          open: "At nine o'clock, you're served a perfect pancake. It's the twelfth. The others were practice.",
        },
        {
          voice: "The little lamp, this song, and nobody talk to me until it's over.",
          here: "Here, empty never stays empty for long. Three notes are enough, and it all comes back.",
          open: "You knew this song by heart. Tonight, under the little lamp, you finally hear it.",
        },
        {
          voice: "Nothing. Nobody. An armchair. Honestly, I can't think what I'd add.",
          here: "Here, silence finally lets you follow an idea all the way. Just one, but the whole thing.",
          open: "At breakfast, you learn why the moon follows the car. That kind of thing takes a whole evening.",
        },
        {
          voice: "This is suspicious, right? Are we forgetting something? A birthday?",
          here: "Here, a night that's too quiet makes you wonder. You recheck the calendar, then flop down for good.",
          open: "Well, yes: the birthday's tomorrow. And it's on your side of the family, too.",
        },
        {
          voice: "Nothing planned, so anything goes. Movie? Karaoke? Tacos? All three?",
          here: "Here, an empty evening looks like a buffet. Pick one dish and you're already missing the others.",
          open: "You were thinking couch. By ten o'clock, you were singing into a hairbrush.",
        },
        {
          voice: "Tonight, nobody tells me what to do. Not even me.",
          here: "Here, you're at the wheel for everyone, almost every day. For once, you can let go of it.",
          open: "A head comes to rest on your shoulder, and stays there. Not many people get to see that soft side.",
        },
        {
          voice: "Ah, nothing. I love nothing. Everybody under the blanket?",
          here: "Here, when nothing's planned, everyone agrees. It's rare, and you savor it.",
          open: "Four empty mugs and not one photo. Yet this is the evening they'll ask you for again.",
        },
      ],
    },
    {
      id: 'news', text: "Good news arrives.",
      windows: [
        {
          voice: "There. That's how it should be. I keep looking, and I can't find a thing wrong with it.",
          here: "Here, it feels right when hard work pays off. On a day like this, the world is neat and tidy.",
          open: "All you'll hear is: you earned it. Someone had counted every time you started over.",
        },
        {
          voice: "Come here, let me hug you. No, really, come here. I'm going to cry.",
          here: "Here, other people's happiness warms you as much as your own. Sometimes more.",
          open: "It was good news. In the time it takes to hug, it doubled in size.",
        },
        {
          voice: "Yes. We did it. I knew it. So what's next, and when do we start?",
          here: "Here, crossing a finish line makes you want to start again. Stopping to enjoy it is almost a sport.",
          open: "That same night, someone asks: what about you, what's your dream? And you hear yourself answer.",
        },
        {
          voice: "Shh, don't say anything else. I want to remember the light, and your voice.",
          here: "Here, big joys catch in your throat a little, because the moment is passing. You feel them all the more.",
          open: "You'll forget the date. Someone will still be able to tell you how your voice was shaking.",
        },
        {
          voice: "This is huge. I'm grinning from ear to ear right now. What, you can't tell?",
          here: "Here, joy happens on the inside first. It shows up on the outside a little later, and it lasts.",
          open: "No shouting, at the time. Two days later, a very precise question. They'd thought about nothing else.",
        },
        {
          voice: "Are we sure? Is it in writing? Okay. Then yes, now I'm jumping for joy.",
          here: "Here, celebrating too soon feels like a long way to fall. Once the floor's been tested, you dance.",
          open: "Someone's been crossing their fingers for you for weeks, without a word. Tonight you find out.",
        },
        {
          voice: "We're celebrating. Now. With what? With whatever's in the fridge.",
          here: "Here, joy is best served hot. Why save it for Saturday?",
          open: "You're raising a glass of lemonade on a Thursday, over leftover quiche. And it's a real party.",
        },
        {
          voice: "Ha, see? Who said we'd never make it? Who? Get them on the phone.",
          here: "Here, you shout a win out the window, especially after a long fight.",
          open: "The whole building knows, and they're proud of you. And you were going to mention it quietly.",
        },
        {
          voice: "Oh, that's nice. Look, everyone's smiling at the same time.",
          here: "Here, the best part of the news is the whole room relaxing at once.",
          open: "You were looking at the letter. Across from you, someone was watching your faces, not missing a thing.",
        },
      ],
    },
  ],
};

/** The moment of the day: the same all day, the next one tomorrow. */
export const momentOfDay = (d: Date): number =>
  Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000) % MOMENTS.fr.length;
