# tefatu-pages

Pages publiques de tefatu.fr (GitHub Pages). Aucun code ni donnée du service.

## Carte de visite NFC (`/c`)

Les puces NFC et le QR code portent **`https://tefatu.fr/c`**, jamais autre chose : pour changer la carte,
on modifie la page, pas les puces déjà distribuées.

- `c/index.html` : la page (photo, « Ajouter à mes contacts », mail, et Appeler/WhatsApp si un numéro est renseigné).
- `c/jordan-ollivier.vcf` : la fiche contact, générée.
- Changer une coordonnée : éditer `CARTE` dans `scripts/carte.ts`, puis `bun scripts/carte.ts`.
