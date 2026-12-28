/* TOUT CE QUI PEUT CHANGER SANS TOUCHER AU CODE : titre, logo, textes, images.
   Change ici, enregistre, puis relance mettre-en-ligne.sh. */

// Titre du site, montré dans l'onglet et lu à voix haute à la place du logo.
const TITRE='PorTraits, test de personnalité';
// Logo : mets le fichier dans public/img/ et écris son adresse, par exemple '/img/logo.svg'. Vide, le titre est écrit en texte.
const LOGO='/img/logo.svg';
// Dossier des 16 animaux, un fichier par portrait : ISTJ.jpg, ENFP.jpg, etc. Après un changement, lance npm run photos.
const ANIMAUX='/img/animaux/';
// Description de chaque photo
const LEG={"ISTJ": "Un castor qui tient sa branche", "ISFJ": "Des chevaux collés pour se réchauffer", "INFJ": "Un hibou aux grands yeux", "INTJ": "Un chat penché sur ses papiers", "ISTP": "Un raton laveur qui examine quelque chose", "ISFP": "Un bourdon dans la lavande", "INFP": "Un koala dans son arbre", "INTP": "Un suricate qui regarde au loin", "ESTP": "Un kangourou aux aguets", "ESFP": "Un ara rouge vif", "ENFP": "Un chien souriant dans la lumière", "ENTP": "Une loutre assise bien droite sur une roche", "ESTJ": "Des outardes qui partent ensemble", "ESFJ": "Des canetons serrés ensemble", "ENFJ": "Un manchot et sa colonie", "ENTJ": "Des chèvres de montagne sur un rocher"};
// Animaux de la bande sur l'accueil
const BANDE=['ENFP','ESFP','INTJ','ENTP','ESFJ','INTP','ISFP','INFP'];
const PHRASE_ACCUEIL='Réponds à 28 affirmations, découvre ton portrait parmi 16, puis compare avec ta famille. Environ 4 minutes, chacun sur son appareil.';
const PHRASE_BANDE='Une carte par personne, et la famille est complète';

// Six phrases adaptées depuis que les titres sont enlevés : [phrase d'origine, phrase montrée]
const PHRASES={"ISTJ": ["On ne la voit pas toujours, mais c'est elle qui tient la maison debout.", "On ne te voit pas toujours, mais c'est toi qui tiens la maison debout."], "INFJ": ["Une lumière douce, qui éclaire en profondeur.", "Tu es une lumière douce, qui éclaire en profondeur."], "ISFP": ["Tu pousses à ta façon, en couleurs, sans demander la permission.", "Tu fais les choses à ta façon, en couleurs, sans demander la permission."], "INFP": ["Un monde entier là-haut, et on y entre sur invitation.", "Tu as un monde entier dans la tête, et on y entre sur invitation."], "INTP": ["Plein de trésors, de boîtes ouvertes et de questions passionnantes.", "Ta tête est pleine de trésors, de boîtes ouvertes et de questions passionnantes."], "ESFJ": ["Tout le monde y a sa place, et tu sais qui n'aime pas les oignons.", "Avec toi, tout le monde a sa place, et tu sais qui n'aime pas les oignons."]};

// Message lu avant la première affirmation
const AVANT=['Réponds comme tu es, naturellement','Sois à l’aise de parler de ton for intérieur brut, de ce qui <b>est</b> naturellement. Ne réponds pas avec la bienséance sociale, donc ce qu’il faudrait faire.'];
// Ce que la famille doit savoir avant de répondre
const VIE='Tu verras ton portrait tout de suite. Les autres le verront, avec ton prénom et tes quatre axes, seulement quand la personne qui gère le test ouvrira les résultats. Tes 28 réponses restent sur ton appareil et s’effacent à la fin.';
// Montré tant que les résultats sont cachés
const CACHES='Les résultats des autres sont cachés. Ils s’ouvriront pour tout le monde quand la famille sera réunie.';
const ETAPES=[['Réponds de ton côté','Une affirmation par carte. Pas de bonne ni de mauvaise réponse, suis ta première idée.'],['Découvre ton portrait','Tes quatre lettres, tes forces et ta carte à garder.'],['Compare avec ta famille','Quand la famille est réunie, les résultats s’ouvrent. Vous voyez qui se ressemble et où ça peut frotter.']];
const CALCUL=["Chaque axe a 7 affirmations, certaines dans un sens, d'autres dans l'autre. Une réponse forte compte 3 points, une moyenne 1 point, celle du milieu 0. Si tu finis pile au milieu, ta dernière réponse tranchée décide.","<b>Ressemblance :</b> la distance moyenne entre deux personnes sur les quatre axes.","<b>Où ça frotte :</b> les grands écarts, surtout concret/imagination et prévu/improvisé, et les cas où deux personnes tirent très fort du même bord, comme deux chefs de l'horaire.","Ces poids sont un choix de jeu, pas une mesure scientifique. Les affirmations sont originales et n'ont pas été validées en laboratoire. À prendre comme un sujet de conversation, pas comme un verdict.","Inspiré des types psychologiques de Jung. Ce n'est pas le test MBTI officiel, qui est une marque déposée, et cette page n'y est pas affiliée."];
const FROTTE="« Ça frotte » veut dire des habitudes qui peuvent agacer l'autre au quotidien. Ça n'empêche personne de s'aimer.";
