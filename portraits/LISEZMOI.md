# PorTraits, test de personnalité

Chaque personne ouvre un lien, écrit son prénom et fait le test sur son appareil. Une seule personne a un compte, pour créer et supprimer des tests à l'adresse /gestion.

## Mettre en ligne
1. Dans https://console.firebase.google.com, crée un projet. Reste sur le plan gratuit Spark. Google Analytics n'est pas nécessaire. Note l'identifiant du projet, il devient l'adresse du site.
2. Sur ton Mac, ouvre Terminal. Écris `bash ` avec une espace, glisse le fichier mettre-en-ligne.sh dans la fenêtre, puis appuie sur Entrée.
3. Écris l'identifiant du projet et ton adresse Google. Connecte-toi quand la page s'ouvre, puis écris oui.
4. Ouvre l'adresse /gestion affichée à la fin, connecte-toi avec Google, crée un test et copie son lien.

Sans questions, une fois connecté avec `firebase login` : `bash mettre-en-ligne.sh IDENTIFIANT_DU_PROJET TON_ADRESSE_GOOGLE oui`

S'il manque l'outil de Firebase, le script te donne la commande officielle pour l'installer. Pour changer de projet ou d'adresse, efface le fichier .reglages.

Si le script bloque à la connexion ou à la base de données, fais ces deux étapes dans la console, puis relance-le :
* Authentication, Sign-in method : active Anonymous et Google.
* Firestore, Create database : édition Standard, base (default), lieu northamerica-northeast1 (Montréal), mode production. Le lieu ne peut plus changer après.

## Changer un texte, le titre, le logo ou un animal
Tout est dans `public/js/textes.js` et `public/img/`. Une fois le changement dans la branche main sur GitHub, le site se met à jour tout seul.

## Mise en ligne automatique
Chaque changement dans `portraits/` qui arrive sur main met à jour le site, avec `.github/workflows/firebase-hosting-merge.yml`. Le résultat se voit dans l'onglet Actions du repo. Les PR ne mettent rien en ligne.

* Seul le site (Hosting) est automatique. Le workflow fabrique un `firebase.json` avec la partie hosting de `firebase.json.modele`, sans adresse courriel.
* Les règles Firestore et la connexion restent à la main : après un changement dans `firestore.rules.modele` ou dans la partie auth de `firebase.json.modele`, relance `mettre-en-ligne.sh` sur ton Mac.
* Après un changement d'animal (un JPG de `public/img/animaux/`), lance `npm run photos` et ajoute les fichiers `.webp` au commit : ce sont eux que le site montre. Les visiteurs déjà venus peuvent voir l'ancienne photo quelques jours.
* Après un changement dans `src/`, lance `npm run build` et ajoute les fichiers de `public/js/` au commit. Le workflow ne le fait pas.
* La clé du compte de service est seulement dans les secrets du repo GitHub (`FIREBASE_SERVICE_ACCOUNT_TESTPERSONALITE_AF2E6`). Ne la mets jamais dans un fichier. Pour la remplacer, relance `firebase init hosting:github`, puis efface l'ancienne clé dans la console Google Cloud.

## Ce qui est gardé
Le prénom, les quatre scores et la date. Les 28 réponses restent sur l'appareil et s'effacent à la fin. Aucun mot de passe et aucune clé secrète dans les fichiers.

## Résultats cachés, puis ouverts
Un nouveau test est caché : chaque personne voit seulement son portrait. Quand la famille est réunie, ouvre /gestion et appuie sur « Ouvrir les résultats ». Les pages déjà ouvertes se mettent à jour en quelques secondes, et chacun clique sur son nom. Le verrou est dans les règles Firestore. Tant que c'est caché, la gestion montre qui a fini, pas les résultats.

## Limites à connaître
* Une personne malveillante qui a le lien pourrait ajouter beaucoup de cartes, avec un nouvel identifiant à chaque fois. Supprime le test et crée-en un autre si ça arrive.
* Toute personne qui a le lien peut ajouter une carte, et voir toutes les cartes une fois les résultats ouverts. Personne ne peut modifier ou effacer celle d'un autre. Toi, tu peux supprimer.
* La demande de ne pas indexer est respectée par Google. Un robot malhonnête peut l'ignorer, mais il lui faudrait quand même le lien.
* Si une personne efface les données de son navigateur ou change d'appareil, elle peut encore voir sa carte, mais plus la refaire. Supprime l'ancienne dans la gestion.

## Pour le code
`npm install`, puis `npm run build` après un changement dans `src/`. Essais : émulateurs Auth, Firestore et Hosting, puis `node essais/regles.mjs`, `node essais/parcours.mjs` et `node essais/reseau.mjs` (paquets firebase-tools, @firebase/rules-unit-testing et jsdom, Java 25). Mets admin@exemple.test comme adresse pour les essais. Dans un vrai navigateur, ajoute `http://127.0.0.1:8080 http://127.0.0.1:9099` à `connect-src` dans ta copie de `firebase.json`, sinon la protection CSP bloque les émulateurs.

Polices Young Serif et Instrument Sans, licence SIL OFL. Photos CC0, liste dans photos-sources.json.
