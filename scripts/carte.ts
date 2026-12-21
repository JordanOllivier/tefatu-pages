// Carte de visite NFC : toute la carte se règle ici, puis `bun scripts/carte.ts` régénère dans c/ :
// la page (index.html, depuis scripts/carte.modele.html), la fiche contact (jordan-ollivier.vcf) et le QR code (qr.svg).
// Les puces NFC et le QR portent https://tefatu.fr/c, jamais la fiche : on change la page sans réécrire une puce.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import QRCode from "qrcode";

const ICONES = {
  contact: '<circle cx="10" cy="8" r="4"/><path d="M2 21c0-4 3.6-7 8-7s8 3 8 7M19 8v6M16 11h6"/>',
  envoyer: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  tel: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  whatsapp: '<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z"/>',
  site: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"/>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/>',
  agenda: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 17h4v4"/>',
  fleche: '<path d="M7 17 17 7M8 7h9v9"/>',
};
type Icone = keyof typeof ICONES;
type Lien = { libelle: string; detail: string; url: string; icone: Icone };

const CARTE = {
  prenom: "Jordan",
  nom: "Ollivier",
  titre: "Fondateur",
  societe: "Tefatu",
  phrase:
    "Je prépare vos devis, vos réponses aux clients et vos documents à remplir. Vous relisez, vous décidez, vous envoyez.",
  mail: "jordan@tefatu.fr",
  /** Format international, ex. "+33612345678". Le numéro renseigné est public dans la vCard. */
  telephone: "+33627442561",
  afficherTelephone: true,
  afficherWhatsApp: true,
  site: "https://tefatu.fr",
  /** Vide = masqué. */
  linkedin: "https://www.linkedin.com/in/jordan-ollivier-72023a53",
  liens: [
    {
      libelle: "Prendre rendez-vous",
      detail: "30 minutes, sur un cas réel",
      url: "mailto:jordan@tefatu.fr?subject=Rendez-vous%20Tefatu&body=Bonjour%20Jordan%2C%0A%0AMon%20m%C3%A9tier%20%3A%20%0ALa%20t%C3%A2che%20qui%20me%20prend%20du%20temps%20%3A%20%0AMes%20disponibilit%C3%A9s%20%3A%20",
      icone: "agenda",
    },
  ] as Lien[],
  url: "https://tefatu.fr/c",
  /** Suivi des lectures et des contacts (ticket #520 de Tefatu), ex. "https://carte.tefatu.fr:8443". Vide = aucun appel
   * réseau : « Envoyer mes infos » ouvre un mail. Chaque puce porte son nom dans son URL : tefatu.fr/c?p=bureau. */
  suivi: "https://carte.tefatu.fr:8443",
};

const racine = join(import.meta.dir, "..");
const c = (f: string) => join(racine, "c", f);
const svg = (i: Icone) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[i]}</svg>`;
const h = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// --- Fiche contact (vCard 3.0, lue par iPhone et Android) ---
const t = (s: string) => s.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\\;").replace(/\n/g, "\\n");
const plier = (l: string) => l.match(/.{1,74}/g)?.join("\r\n ") ?? l;
const photo = readFileSync(join(racine, "scripts", "photo-vcf.jpg")).toString("base64");
const vcard = [
  "BEGIN:VCARD",
  "VERSION:3.0",
  `N:${t(CARTE.nom)};${t(CARTE.prenom)};;;`,
  `FN:${t(`${CARTE.prenom} ${CARTE.nom}`)}`,
  `ORG:${t(CARTE.societe)}`,
  `TITLE:${t(CARTE.titre)}`,
  `EMAIL;TYPE=INTERNET,WORK:${CARTE.mail}`,
  ...(CARTE.telephone ? [`TEL;TYPE=CELL,VOICE:${CARTE.telephone}`] : []),
  `URL:${CARTE.site}`,
  ...(CARTE.linkedin ? [`X-SOCIALPROFILE;TYPE=linkedin:${CARTE.linkedin}`] : []),
  `NOTE:${t(CARTE.phrase)}`,
  `PHOTO;ENCODING=b;TYPE=JPEG:${photo}`,
  "END:VCARD",
];
writeFileSync(c("jordan-ollivier.vcf"), `${vcard.map(plier).join("\r\n")}\r\n`);

// --- QR code : à montrer depuis le téléphone, à graver sur la carte définitive ---
writeFileSync(
  c("qr.svg"),
  await QRCode.toString(CARTE.url, {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
    color: { dark: "#141210", light: "#ffffff" },
  }),
);

// --- Page ---
const numero = CARTE.telephone.replace(/\D/g, "");
const ligne = (icone: Icone, petit: string, texte: string, url: string, fleche = false) =>
  `<a class="ligne" href="${h(url)}"><span class="tuile">${svg(icone)}</span><span class="txt"><small>${h(petit)}</small>${h(texte)}</span>${fleche ? `<span class="fin">${svg("fleche")}</span>` : ""}</a>`;
const telLisible = CARTE.telephone.replace(/^\+33/, "0").replace(/(\d{2})(?=\d)/g, "$1 ");
const coordonnees = [
  ligne("mail", "Mail", CARTE.mail, `mailto:${CARTE.mail}`),
  ...(CARTE.telephone && CARTE.afficherTelephone ? [ligne("tel", "Appeler", telLisible, `tel:${CARTE.telephone}`)] : []),
  ...(CARTE.telephone && CARTE.afficherWhatsApp ? [ligne("whatsapp", "WhatsApp", "M’écrire", `https://wa.me/${numero}`)] : []),
  ligne("site", "Site", CARTE.site.replace(/^https:\/\//, ""), CARTE.site),
  ...(CARTE.linkedin ? [ligne("linkedin", "LinkedIn", "Mon profil", CARTE.linkedin)] : []),
].join("\n      ");
const liens = CARTE.liens.map((l) => ligne(l.icone, l.detail, l.libelle, l.url, true)).join("\n      ");

const valeurs: Record<string, string> = {
  NOM: h(`${CARTE.prenom} ${CARTE.nom}`),
  TITRE: h(CARTE.titre),
  SOCIETE: h(CARTE.societe),
  PHRASE: h(CARTE.phrase),
  MAIL: h(CARTE.mail),
  COORDONNEES: coordonnees,
  LIENS: liens,
  ICONE_CONTACT: svg("contact"),
  ICONE_ENVOYER: svg("envoyer"),
  ICONE_QR: svg("qr"),
  URL_COURTE: h(CARTE.url.replace(/^https:\/\//, "")),
  SUIVI: JSON.stringify(CARTE.suivi),
};
const modele = readFileSync(join(racine, "scripts", "carte.modele.html"), "utf8");
const page = modele.replace(/\{\{(\w+)\}\}/g, (_: string, k: string) => {
  const v = valeurs[k];
  if (v === undefined) throw new Error(`Valeur inconnue dans le modèle : ${k}`);
  return v;
});
writeFileSync(c("index.html"), page);
console.log(`c/ régénéré : page, fiche contact et QR code (${CARTE.telephone ? "avec" : "sans"} téléphone).`);
