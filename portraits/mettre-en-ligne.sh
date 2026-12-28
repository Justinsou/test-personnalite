#!/bin/bash
# Met le site en ligne dans TON projet Firebase.
# Avec questions : bash mettre-en-ligne.sh
# Sans question  : bash mettre-en-ligne.sh IDENTIFIANT_DU_PROJET TON_ADRESSE_GOOGLE oui
# La connexion Google se fait à part : firebase login
set -e
cd "$(dirname "$0")"
if command -v firebase >/dev/null 2>&1; then FB=(firebase)
elif command -v npx >/dev/null 2>&1; then FB=(npx -y firebase-tools@16)
else echo "Il manque l'outil de Firebase. Installe-le avec : curl -sL https://firebase.tools | bash"; echo "Puis relance ce script."; exit 1; fi

PROJET=""; ADRESSE=""
if [ -f .reglages ]; then . ./.reglages; fi
PROJET="${1:-$PROJET}"; ADRESSE="${2:-$ADRESSE}"; REP="${3:-}"
if [ -z "$PROJET" ]; then printf "Identifiant du projet Firebase (par exemple portraits-ab12c) : "; read -r PROJET; fi
if [ -z "$ADRESSE" ]; then printf "Ton adresse Google, la seule qui pourra gérer les tests : "; read -r ADRESSE; fi
ADRESSE=$(printf %s "$ADRESSE" | tr '[:upper:]' '[:lower:]' | tr -d ' ')
[[ "$PROJET" =~ ^[a-z][a-z0-9-]{4,28}[a-z0-9]$ ]] || { echo "Cet identifiant de projet n'a pas la bonne forme."; exit 1; }
[[ "$ADRESSE" =~ ^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]+$ ]] || { echo "Cette adresse n'a pas la bonne forme."; exit 1; }
printf 'PROJET=%s\nADRESSE=%s\n' "$PROJET" "$ADRESSE" > .reglages
sed "s|ADRESSE_ADMIN|$ADRESSE|g" firestore.rules.modele > firestore.rules
sed "s|ADRESSE_ADMIN|$ADRESSE|g" firebase.json.modele > firebase.json

if [ "$REP" = "oui" ]; then
  # Sans question : il faut déjà être connecté et voir le projet.
  "${FB[@]}" projects:list --non-interactive | grep -qw -- "$PROJET" || { echo "Projet introuvable avec ce compte. Lance d'abord : ${FB[*]} login"; exit 1; }
  FB+=(--non-interactive)
else
  echo "Connexion à ton compte Google (une page peut s'ouvrir)."
  "${FB[@]}" login
fi
echo; echo "Projet : $PROJET"; echo "Adresse de gestion : $ADRESSE"
if [ -z "$REP" ]; then printf "Mettre le site en ligne maintenant ? Écris oui : "; read -r REP; fi
[ "$REP" = "oui" ] || { echo "Rien n'a été mis en ligne."; exit 0; }
"${FB[@]}" deploy --project "$PROJET" --only auth
"${FB[@]}" deploy --project "$PROJET" --only firestore
"${FB[@]}" deploy --project "$PROJET" --only hosting

SITE="https://$PROJET.web.app"
echo; echo "Vérification"
curl -sI "$SITE/" | grep -qi "x-robots-tag:.*noindex" && echo "Google : le site demande de ne pas être indexé." || echo "À vérifier : l'en-tête noindex n'a pas été vu. Réessaie dans une minute."
curl -s "$SITE/__/firebase/init.json" | grep -q '"apiKey"' && echo "Configuration : trouvée." || echo "À vérifier : la configuration Firebase n'est pas trouvée."
echo; echo "Ta page de gestion : $SITE/gestion"
