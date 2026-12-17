# tefatu-pages

Pages publiques de tefatu.fr (GitHub Pages). Aucun code ni donnée du service.

## Carte de visite NFC (`/c`)

Les puces NFC et le QR code portent **`https://tefatu.fr/c`**, jamais autre chose : pour changer la carte,
on modifie la page, pas les puces déjà distribuées.

- `c/index.html` : la page (photo, « Ajouter à mes contacts », mail, et Appeler/WhatsApp si un numéro est renseigné).
- `c/jordan-ollivier.vcf` et `c/qr.svg` : la fiche contact et le QR code, générés.
- Rien n'est stocké : le formulaire « On s'est croisés » prépare un mail vers contact@tefatu.fr.
- Changer une coordonnée : éditer `CARTE` dans `scripts/carte.ts`, puis `bun scripts/carte.ts`.
