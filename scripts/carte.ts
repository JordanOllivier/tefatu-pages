// Carte de visite NFC : fabrique la fiche contact (vCard 3.0, lue par iPhone et Android) de tefatu.fr/c.
// Les puces NFC portent l'URL https://tefatu.fr/c, jamais la fiche elle-même : on change la page sans réécrire une carte.
// Usage : bun scripts/carte.ts   (réécrit c/jordan-ollivier.vcf)
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const CARTE = {
  prenom: "Jordan",
  nom: "Ollivier",
  societe: "Tefatu",
  titre: "Fondateur",
  mail: "contact@tefatu.fr",
  /** Format international, ex. "+33612345678". Vide = pas de téléphone sur la fiche ni sur la page. */
  telephone: "",
  site: "https://tefatu.fr",
  note: "Tefatu prépare devis, réponses aux clients et documents à remplir pour les petites entreprises.",
};

const racine = join(import.meta.dir, "..");

/** Échappement vCard 3.0 des valeurs texte. */
const t = (s: string) => s.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\\;").replace(/\n/g, "\\n");

/** Repli des lignes à 75 octets environ, comme l'exige la norme (continuation par une espace). */
function plier(ligne: string): string {
  const morceaux: string[] = [];
  for (let i = 0; i < ligne.length; i += 74) morceaux.push(ligne.slice(i, i + 74));
  return morceaux.join("\r\n ");
}

const photo = readFileSync(join(racine, "scripts", "photo-vcf.jpg")).toString("base64");

const lignes = [
  "BEGIN:VCARD",
  "VERSION:3.0",
  `N:${t(CARTE.nom)};${t(CARTE.prenom)};;;`,
  `FN:${t(`${CARTE.prenom} ${CARTE.nom}`)}`,
  `ORG:${t(CARTE.societe)}`,
  `TITLE:${t(CARTE.titre)}`,
  `EMAIL;TYPE=INTERNET,WORK:${CARTE.mail}`,
  ...(CARTE.telephone ? [`TEL;TYPE=CELL,VOICE:${CARTE.telephone}`] : []),
  `URL:${CARTE.site}`,
  `NOTE:${t(CARTE.note)}`,
  `PHOTO;ENCODING=b;TYPE=JPEG:${photo}`,
  "END:VCARD",
];

writeFileSync(join(racine, "c", "jordan-ollivier.vcf"), `${lignes.map(plier).join("\r\n")}\r\n`);
console.log(`c/jordan-ollivier.vcf écrit (${CARTE.telephone ? "avec" : "sans"} téléphone).`);

// La page suit la fiche : le bloc Appeler/WhatsApp n'apparaît que si un téléphone est renseigné.
const page = join(racine, "c", "index.html");
const html = readFileSync(page, "utf8");
const bloc = /(<!-- telephone -->)<div class="deux"( hidden)?>([\s\S]*?)(<\/div><!-- \/telephone -->)/;
if (!bloc.test(html)) throw new Error("Bloc téléphone introuvable dans c/index.html");
const numero = CARTE.telephone.replace(/\D/g, "");
const miseAJour = html.replace(bloc, (_, debut, _cache, corps: string, fin) => {
  const corpsAJour = corps
    .replace(/href="tel:[^"]*"/, `href="tel:${CARTE.telephone}"`)
    .replace(/href="https:\/\/wa\.me\/[^"]*"/, `href="https://wa.me/${numero}"`);
  return `${debut}<div class="deux"${CARTE.telephone ? "" : " hidden"}>${corpsAJour}${fin}`;
});
writeFileSync(page, miseAJour);
console.log(`c/index.html : boutons Appeler et WhatsApp ${CARTE.telephone ? "affichés" : "masqués"}.`);

// QR code de la même URL : à montrer depuis le téléphone, et à graver plus tard sur la carte définitive.
const QRCode = (await import("qrcode")).default;
const qr = await QRCode.toString("https://tefatu.fr/c", { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#141210", light: "#ffffff" } });
writeFileSync(join(racine, "c", "qr.svg"), qr);
console.log("c/qr.svg écrit (https://tefatu.fr/c).");
