// Pré-remplit la fiche officielle FFJDA (licence 2026/2027) pour un adhérent.
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
const MODELE = require('./ffjda-modele.js');

const K = 72 / 110;            // pixels (rendu 110 dpi) -> points
const TOP = 850.08;            // haut de la page (MediaBox de la fiche)
const X = (px) => px * K;
const Y = (py) => TOP - py * K;
const NUIT = rgb(0.05, 0.1, 0.4);

const CEINTURES = { 'Blanche': 'BA', 'Blanche-jaune': 'BJ', 'Jaune': 'JA', 'Jaune-orange': 'JO', 'Orange': 'Or', 'Orange-verte': 'OV', 'Verte': 'VE', 'Bleue': 'BE', 'Marron': 'MA', 'Noire': 'Noire', 'Pas encore / Débutant': 'BA' };
const fr = (d) => (d || '').split('-').reverse().join('/');
const age = (d) => { if (!d) return null; const n = new Date(d), t = new Date(); let a = t.getFullYear() - n.getFullYear(); const m = t.getMonth() - n.getMonth(); if (m < 0 || (m === 0 && t.getDate() < n.getDate())) a--; return a; };

async function licencePdf(d, k) {
  const p = k === 1 ? '' : 'e' + k + '_';
  const g = (x) => String(d[p + x] || '');
  const doc = await PDFDocument.load(Buffer.from(MODELE, 'base64'));
  const f = await doc.embedFont(StandardFonts.Helvetica), fb = await doc.embedFont(StandardFonts.HelveticaBold);
  const page = doc.getPages()[0];
  const nettoie = (t, font) => String(t == null ? '' : t).replace(/[’‘]/g, "'").replace(/[–—]/g, '-').split('').map((c) => { try { font.encodeText(c); return c; } catch (e) { return '?'; } }).join('');
  const txt = (t, px, py, size = 10, font = fb, maxPx = 0) => {
    t = nettoie(t, font); if (!t) return;
    if (maxPx) { while (t.length > 1 && font.widthOfTextAtSize(t, size) > maxPx * K) size -= 0.5, size < 6 && (t = t.slice(0, -1)); }
    page.drawText(t, { x: X(px), y: Y(py), size, font, color: NUIT });
  };
  const croix = (cx, cy, s = 7) => { // coche en forme de X centrée en pixels
    const x = X(cx), y = Y(cy), r = s;
    page.drawLine({ start: { x: x - r, y: y - r }, end: { x: x + r, y: y + r }, thickness: 2, color: NUIT });
    page.drawLine({ start: { x: x - r, y: y + r }, end: { x: x + r, y: y - r }, thickness: 2, color: NUIT });
  };
  const centre = (t, cx, py, size = 12) => { t = nettoie(t, fb); const w = fb.widthOfTextAtSize(t, size); page.drawText(t, { x: X(cx) - w / 2, y: Y(py), size, font: fb, color: NUIT }); };

  const a = age(g('naissance'));
  const mineur = a !== null && a < 18;

  txt('690630', 505, 70, 12);                                    // N° Club
  txt(g('licence'), 87, 153, 11, fb, 380);                        // N° de licence
  txt('Judo', 505, 153, 11);                                      // Discipline
  if (g('sexe') === 'M') croix(92, 204); else if (g('sexe') === 'F') croix(139, 204);
  txt(g('nom').toUpperCase(), 181, 210, 11, fb, 290);             // Nom de naissance
  txt(g('prenom'), 505, 210, 11, fb, 290);                        // Prénom
  txt(fr(g('naissance')), 467, 266, 11);                          // Date de naissance
  txt(d.adresse, 87, 321, 10, fb, 350);                           // Adresse
  txt(d.cp, 467, 321, 11);                                        // Code postal
  txt(d.ville, 594, 321, 11, fb, 200);                            // Commune
  txt(d.email, 87, 376, 10, fb, 315);                             // E-mail
  txt(d.telephone || d.resp_tel, 423, 378, 11, fb, 140);          // Téléphone
  if (g('handicap') === 'Oui') croix(660, 372, 7); else if (g('handicap') === 'Non') croix(722, 372, 7);
  const code = CEINTURES[g('grade')];
  if (code) centre(code, 92, 433, 11);                            // Couleur de ceinture
  txt(fr(g('ceinture_date')), 262, 473, 11, fb, 180);             // Date d'obtention
  centre('A', 495, 473, 13);                                      // Dojo
  croix(245, 616, 7);                                             // Certificat : du sport en compétition
  // Offres des partenaires FFJDA (entourer OUI ou NON)
  const oui = d.offres_ffjda === 'Oui';
  const cx = X(oui ? 765 : 793), cy = Y(746);
  page.drawEllipse({ x: cx, y: cy, xScale: oui ? 12 : 13, yScale: 7, borderColor: NUIT, borderWidth: 1.4 });
  // Bénéficiaire décès
  if (d.beneficiaire === 'Autres') { croix(81, 962, 3.5); txt(d.beneficiaire_autres, 412, 978, 9, fb, 385); }
  else croix(81, 917, 3.5);
  // Signature et mentions
  let sigImg = null;
  try { sigImg = await doc.embedPng(Buffer.from(String(d.signature_png || '').split(',')[1] || '', 'base64')); } catch (e) { /* sans signature */ }
  const date = (d.fait_le || '');
  if (d.assurance_ac === 'Refuse') {                              // refus d'assurance
    txt(date, 118, 1078, 10);
    if (sigImg) page.drawImage(sigImg, { x: X(90), y: Y(1136), width: X(150), height: X(150) * sigImg.height / sigImg.width });
  }
  const qual = d.qualite || (mineur ? 'Représentant légal' : 'Adhérent majeur');
  txt('Lu et approuve - ' + (d.signataire || '') + ' (' + qual + ')', 326, 1190, 8.5, fb, 345);
  txt('Signe electroniquement le ' + date + ' - ref. ' + (d.reference || ''), 326, 1205, 7.5, f, 345);
  if (sigImg) { const h = X(40), w = h * sigImg.width / sigImg.height; page.drawImage(sigImg, { x: X(803) - Math.min(w, X(120)) - 4, y: Y(1213), width: Math.min(w, X(120)), height: Math.min(w, X(120)) * sigImg.height / sigImg.width }); }
  return Buffer.from(await doc.save());
}
module.exports = { licencePdf };
