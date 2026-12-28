#!/usr/bin/env bash
# Une seule fiche par panne : ouverte à la première, mise à jour ensuite, fermée quand tout remarche.
set -euo pipefail
titre="Panne du site en ligne"
fiche="$(gh issue list --state open --limit 200 --json number,title,author --jq "[.[] | select(.title == \"$titre\" and .author.is_bot)][0].number // empty")"
if [ -s pannes.md ]; then
  { echo "Le contrôle automatique a trouvé :"; echo; cat pannes.md; echo; echo "Détail : $LIEN"; } > fiche.md
  if [ -n "$fiche" ]; then gh issue edit "$fiche" --body-file fiche.md; else gh issue create --title "$titre" --body-file fiche.md; fi
elif [ -n "$fiche" ] && [ "$RESULTAT" = success ]; then
  gh issue close "$fiche" --comment "Tout remarche. Détail : $LIEN"
fi
