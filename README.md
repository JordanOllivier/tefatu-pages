# tefatu-pages

Pages publiques de tefatu.fr (GitHub Pages). Aucun code ni donnée du service.

## Carte de visite NFC (`/c`)

Les puces NFC et le QR code portent **`https://tefatu.fr/c`**, jamais autre chose : pour changer la carte,
on modifie la page, pas les puces déjà distribuées.

- Tout se règle dans `CARTE` (`scripts/carte.ts`) : nom, titre, phrase, mail, téléphone, LinkedIn, liens.
- `bun install` une fois, puis `bun scripts/carte.ts` régénère `c/index.html` (depuis `scripts/carte.modele.html`),
  `c/jordan-ollivier.vcf` et `c/qr.svg`. Ne pas modifier `c/index.html` à la main.
- Aperçu local : servir le dossier (port 4390) et ouvrir `/c/`.
- Rien n’est stocké pour l’instant : « Envoyer mes infos » prépare un mail vers contact@tefatu.fr.
