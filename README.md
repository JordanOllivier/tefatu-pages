# tefatu-pages

Pages publiques de tefatu.fr (GitHub Pages). Aucun code ni donnée du service.

## Carte de visite NFC (`/c`)

Les puces NFC et le QR code portent **`https://tefatu.fr/c`**, jamais autre chose : pour changer la carte,
on modifie la page, pas les puces déjà distribuées.

- Tout se règle dans `CARTE` (`scripts/carte.ts`) : nom, titre, phrase, mail, téléphone, LinkedIn, liens.
- `bun install` une fois, puis `bun scripts/carte.ts` régénère `c/index.html` (depuis `scripts/carte.modele.html`),
  `c/jordan-ollivier.vcf` et `c/qr.svg`. Ne pas modifier `c/index.html` à la main.
- Aperçu local : servir le dossier (port 4390) et ouvrir `/c/`.
- Une URL par puce : `https://tefatu.fr/c?p=bureau`, `?p=camion`… (minuscules, chiffres, tirets ; sans `p` : « direct »).
- Suivi (`suivi` dans `CARTE`, ticket #520 de Tefatu) : vide, rien ne part et « Envoyer mes infos » ouvre un mail vers
  jordan@tefatu.fr ; renseigné, chaque lecture est comptée par puce et chaque contact rangé avec une alerte #alertes
  (repli sur le mail si l’envoi échoue). Tableau de bord : brique `f/briques/carte_visite_bilan` dans Windmill.
