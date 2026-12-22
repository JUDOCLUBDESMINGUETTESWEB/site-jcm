// Se déclenche automatiquement à chaque envoi de formulaire (Netlify).
// Génère le dossier PDF prérempli et signé, puis l'envoie par e-mail au club via Resend.
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
const CG = require('./cg.json');
const LOGO = require('./logo.js');

const BLEU = rgb(0.125, 0.329, 0.706), GRIS = rgb(0.36, 0.42, 0.55), NOIR = rgb(0.05, 0.08, 0.15), LIGNE = rgb(0.78, 0.83, 0.93);
const ROUGE = rgb(0.878, 0.031, 0.173), NUIT = rgb(0.055, 0.082, 0.145), CIEL = rgb(0.945, 0.965, 1), ROSE = rgb(1, 0.94, 0.95), BLANC = rgb(1, 1, 1);
const W = 595.28, H = 841.89, M = 40;
function degrade(page, x, y, w, h, c1, c2, n = 48) {
  const sw = w / n;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    page.drawRectangle({ x: x + i * sw, y, width: sw + 0.6, height: h, color: rgb(c1.red + (c2.red - c1.red) * t, c1.green + (c2.green - c1.green) * t, c1.blue + (c2.blue - c1.blue) * t) });
  }
}
function pied(page, f, fb, ref, i, n) {
  page.drawRectangle({ x: 0, y: 0, width: W, height: 38, color: CIEL });
  degrade(page, 0, 38, W, 2.5, BLEU, rgb(0.05, 0.16, 0.42));
  page.drawRectangle({ x: 0, y: 38, width: 90, height: 2.5, color: ROUGE });
  page.drawText("Judo Club des Minguettes - Association loi 1901 - SIREN 888 334 737", { x: M, y: 23, size: 7.5, font: fb, color: BLEU });
  page.drawText("1 Avenue Jean Cagne, 69200 Venissieux - jcminguettes.com", { x: M, y: 12, size: 7.5, font: f, color: GRIS });
  const t = 'Ref. ' + (ref || '') + '  -  page ' + i + '/' + n, w = f.widthOfTextAtSize(t, 7.5);
  page.drawText(t, { x: W - M - w, y: 17, size: 7.5, font: f, color: GRIS });
}

function propre(s, font) {
  s = String(s == null ? '' : s).replace(/[\r\n\t]+/g, ' ').replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\u00A0/g, ' ');
  let o = '';
  for (const ch of s) { try { font.encodeText(ch); o += ch; } catch (e) { o += '?'; } }
  return o;
}
function lignes(txt, font, size, max) {
  const mots = propre(txt, font).split(' '), L = []; let cur = '';
  for (const m of mots) {
    const t = cur ? cur + ' ' + m : m;
    if (font.widthOfTextAtSize(t, size) > max && cur) { L.push(cur); cur = m; } else cur = t;
  }
  if (cur) L.push(cur);
  return L;
}

async function fabriquerPdf(d, mailClub) {
  const pdf = await PDFDocument.create();
  const f = await pdf.embedFont(StandardFonts.Helvetica), fb = await pdf.embedFont(StandardFonts.HelveticaBold);
  let page, y;
  const nouvelle = () => { page = pdf.addPage([W, H]); degrade(page, 0, H - 9, W, 9, rgb(0.05, 0.16, 0.42), BLEU); page.drawRectangle({ x: 0, y: H - 11.5, width: 90, height: 2.5, color: ROUGE }); y = H - M - 4; };
  const garde = (h) => { if (y - h < M + 30) nouvelle(); };
  const txt = (t, x, yy, size = 10, font = f, color = NOIR) => page.drawText(propre(t, font), { x, y: yy, size, font, color });
  let nSec = 0;
  const titre = (t) => {
    garde(44); y -= 12; nSec++;
    page.drawRectangle({ x: M, y: y - 15, width: 15, height: 15, color: BLEU });
    page.drawRectangle({ x: M + 15, y: y - 15, width: 3.5, height: 15, color: ROUGE });
    txt(String(nSec), M + (nSec > 9 ? 3.5 : 5.2), y - 11, 9.5, fb, BLANC);
    txt(t.toUpperCase(), M + 28, y - 11.5, 10.5, fb, BLEU);
    page.drawLine({ start: { x: M + 28 + fb.widthOfTextAtSize(propre(t, fb).toUpperCase(), 10.5) + 10, y: y - 7.5 }, end: { x: W - M, y: y - 7.5 }, thickness: 0.6, color: LIGNE });
    y -= 30;
  };
  const champ = (label, val, x, largeur, hauteur = 26) => {
    txt(label, x + 2, y - 7.5, 6.5, fb, GRIS);
    const L = lignes(val || '', fb, 10.5, largeur - 14);
    txt(L[0] || '', x + 2, y - 19.5, 10.5, fb, NUIT);
    page.drawLine({ start: { x: x + 2, y: y - hauteur + 2 }, end: { x: x + largeur - 10, y: y - hauteur + 2 }, thickness: 0.7, color: LIGNE });
  };
  const rang = (items, hauteur = 30) => {
    garde(hauteur + 2);
    const tot = items.reduce((a, i) => a + (i[2] || 1), 0), U = (W - 2 * M) / tot; let x = M;
    for (const [lab, val, w] of items) { champ(lab, val, x, U * (w || 1), hauteur); x += U * (w || 1); }
    y -= hauteur;
  };
  const case_ = (x, yy, coche) => {
    page.drawRectangle({ x, y: yy, width: 10, height: 10, borderColor: NOIR, borderWidth: 1 });
    if (coche) { page.drawLine({ start: { x: x + 2, y: yy + 2 }, end: { x: x + 8, y: yy + 8 }, thickness: 1.5, color: NOIR }); page.drawLine({ start: { x: x + 2, y: yy + 8 }, end: { x: x + 8, y: yy + 2 }, thickness: 1.5, color: NOIR }); }
  };

  nouvelle();
  degrade(page, 0, H - 150, W, 150, rgb(0.05, 0.16, 0.42), BLEU);
  page.drawSvgPath('M 330 0 L 440 0 L 360 150 L 250 150 Z', { x: 0, y: H, color: BLANC, opacity: 0.06 });
  page.drawSvgPath('M 440 0 L 520 0 L 440 150 L 360 150 Z', { x: 0, y: H, color: BLANC, opacity: 0.1 });
  page.drawSvgPath('M 520 0 L 595 0 L 595 150 L 440 150 Z', { x: 0, y: H, color: ROUGE, opacity: 0.95 });
  page.drawRectangle({ x: 0, y: H - 154, width: W, height: 4, color: ROUGE });
  try {
    const lg = await pdf.embedPng(Buffer.from(LOGO, 'base64'));
    page.drawRectangle({ x: M + 2, y: H - 72, width: 112, height: 56, color: rgb(0.03, 0.1, 0.3), opacity: 0.35 });
    page.drawRectangle({ x: M, y: H - 70, width: 112, height: 56, color: BLANC });
    page.drawImage(lg, { x: M + 4, y: H - 66, width: 104, height: 48 });
  } catch (e) { /* logo facultatif */ }
  txt('JUDO CLUB DES MINGUETTES  -  SAISON 2026-2027', M, H - 96, 9, fb, rgb(0.8, 0.88, 1));
  txt("Dossier d'inscription", M, H - 126, 26, fb, BLANC);
  txt('Document signe electroniquement  -  Reference ' + (d.reference || ''), M, H - 142, 9, f, rgb(0.8, 0.88, 1));
  txt('REF.', W - M - 105, H - 36, 8, fb, BLANC);
  txt(d.reference || '', W - M - 105, H - 52, 10, fb, BLANC);
  y = H - 176;

  titre(parseInt(d.nb_enfants || '1', 10) >= 2 ? "Adherent n°1 et coordonnees communes" : "Informations concernant l'adherent");
  rang([['NOM', (d.nom || '').toUpperCase(), 2], ['PRENOM', d.prenom, 2], ['SEXE', d.sexe === 'F' ? 'F' : 'M', 0.7], ['DATE DE NAISSANCE', (d.naissance || '').split('-').reverse().join('/'), 1.3]]);
  rang([['ADRESSE POSTALE', d.adresse, 3], ['CODE POSTAL ET VILLE', (d.cp || '') + ' ' + (d.ville || ''), 2]]);
  rang([['ADRESSE MAIL', d.email, 3], ['NUMERO DE TELEPHONE', d.telephone, 2]]);
  rang([['GRADE DE JUDO (ceinture)', d.grade, 2], ['NUMERO DE LICENCE JUDO', d.licence, 2], ['CATEGORIE SOUHAITEE', d.categorie, 4]]);
  rang([['MODE DE REGLEMENT PREVU', d.reglement, 3], ["CODE PASS'SPORT", d.pass_sport, 2]]);

  const nbE = Math.min(parseInt(d.nb_enfants || '1', 10) || 1, 5);
  for (let k = 2; k <= nbE; k++) {
    if (!d['e' + k + '_nom']) continue;
    titre('Adherent n°' + k);
    rang([['NOM', (d['e' + k + '_nom'] || '').toUpperCase(), 2], ['PRENOM', d['e' + k + '_prenom'], 2], ['SEXE', d['e' + k + '_sexe'], 0.7], ['DATE DE NAISSANCE', (d['e' + k + '_naissance'] || '').split('-').reverse().join('/'), 1.3]]);
    rang([['GRADE DE JUDO', d['e' + k + '_grade'], 1.5], ['NUMERO DE LICENCE', d['e' + k + '_licence'], 1.5], ['CATEGORIE SOUHAITEE', d['e' + k + '_categorie'], 3]]);
    rang([["CODE PASS'SPORT", d['e' + k + '_pass_sport'], 2], ['PEUT QUITTER SEUL LE DOJO', d['e' + k + '_sortie'] || 'Majeur(e)', 2]]);
  }

  if (d.resp_nom) {
    titre('Responsable legal (adherent mineur)');
    rang([['CIVILITE', d.resp_civilite, 1], ['NOM', (d.resp_nom || '').toUpperCase(), 2], ['PRENOM', d.resp_prenom, 2], ['LIEN', d.resp_lien, 2]]);
    rang([['TELEPHONE', d.resp_tel, 2], ['ADRESSE MAIL', d.resp_email, 3], [nbE >= 2 ? 'ADHERENT 1 : QUITTE SEUL LE DOJO' : 'PEUT QUITTER SEUL LE DOJO', d.sortie_seul, 2]]);
  }

  titre("Contacts d'urgence (communs a tous les adherents)");
  rang([['CIVILITE (n°1)', d.u1_civilite, 1.2], ['NOM', (d.u1_nom || '').toUpperCase(), 2], ['PRENOM', d.u1_prenom, 2], ['TELEPHONE', d.u1_tel, 2], ['ADRESSE MAIL', d.u1_email, 3]]);
  if (d.u2_nom) rang([['CIVILITE (n°2)', d.u2_civilite, 1.2], ['NOM', (d.u2_nom || '').toUpperCase(), 2], ['PRENOM', d.u2_prenom, 2], ['TELEPHONE', d.u2_tel, 2]]);

  garde(190); titre('Cadre reserve au club lors du reglement');
  garde(110);
  const lib = ['ESPECES', 'CHEQUE 1 (N°', 'CHEQUE 2 (N°', 'CHEQUE 3 (N°', 'CHEQUE 4 (N°', 'TOTAL'];
  for (const l of lib) { page.drawRectangle({ x: M, y: y - 17, width: W - 2 * M, height: 17, color: l === 'TOTAL' ? CIEL : BLANC, borderColor: LIGNE, borderWidth: 0.8 }); txt(l, M + 6, y - 12, 9, fb); y -= 17; }
  y -= 6;
  for (const l of lignes("NB : Conformement au reglement interieur du club, aucun remboursement, total ou partiel, ne pourra etre effectue apres le reglement de l'adhesion. Le montant total de l'adhesion est obligatoire pour valider le dossier d'inscription. Vous pouvez regler comptant, en plusieurs echeances (plusieurs cheques) ou en une seule fois.", f, 8, W - 2 * M)) { txt(l, M, y - 8, 8, f, GRIS); y -= 11; }

  // Page conditions
  nouvelle();
  txt("CONDITIONS D'ADHESION ACCEPTEES", M, y - 12, 13, fb, BLEU); y -= 30;
  for (const a of CG) {
    garde(40);
    txt(a.t, M, y - 10, 9.5, fb, BLEU); y -= 15;
    for (const l of lignes(a.p.replace(/\{\{MAIL\}\}/g, mailClub || 'le club'), f, 8.5, W - 2 * M)) { garde(12); txt(l, M, y - 9, 8.5); y -= 11.5; }
    y -= 5;
  }

  // Declarations + signature
  garde(250); titre('Declarations et signature');
  const decl = [
    ["J'ai lu et j'accepte les conditions d'adhesion et le reglement interieur du club.", true],
    ["J'autorise le club a prendre les mesures d'urgence (article 5).", true],
    ["J'ai ete informe(e) de l'interet de souscrire une assurance individuelle accident (article 6).", true],
    ["Je m'engage a remettre le certificat medical et le reglement de l'adhesion.", true],
  ];
  if (d.ok_mineur) decl.push(["J'ai pris connaissance des regles de responsabilite applicables aux mineurs (article 7).", true]);
  for (const [t, c] of decl) { garde(16); case_(M, y - 11, c); txt(t, M + 16, y - 9, 9); y -= 16; }
  y -= 4; txt("Droit a l'image (article 10) :", M, y - 9, 9, fb); y -= 16;
  case_(M, y - 11, d.image === 'Autorise'); txt("J'autorise le club a utiliser l'image de mon enfant / ma propre image, sans contrepartie financiere.", M + 16, y - 9, 8.5); y -= 15;
  case_(M, y - 11, d.image !== 'Autorise'); txt("Je n'autorise pas le club a diffuser l'image de mon enfant / ma propre image.", M + 16, y - 9, 8.5); y -= 24;

  garde(130);
  txt('Fait a ' + (d.fait_a || '') + ', le ' + (d.fait_le || ''), M, y - 9, 10, fb); y -= 16;
  txt('Signataire : ' + (d.signataire || '') + '  (' + (d.qualite || '') + ')', M, y - 9, 10); y -= 14;
  txt('Mention : Lu et approuve - signature electronique', M, y - 9, 9, f, GRIS); y -= 20;
  try {
    const b64 = String(d.signature_png || '').split(',')[1];
    if (b64) {
      const img = await pdf.embedPng(Buffer.from(b64, 'base64')); const w = 200, h = w * img.height / img.width;
      page.drawRectangle({ x: M, y: y - h - 6, width: w + 8, height: h + 8, borderColor: LIGNE, borderWidth: 0.8 });
      page.drawImage(img, { x: M + 4, y: y - h - 2, width: w, height: h }); y -= h + 14;
    }
  } catch (e) { txt('(signature non lisible)', M, y - 10, 9); y -= 16; }

  // Preuve
  garde(60); y -= 6;
  page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.6, color: LIGNE }); y -= 12;
  txt('ELEMENTS DE PREUVE (conserves par le club)', M, y - 6, 8, fb, GRIS); y -= 13;
  for (const t of ['Reference : ' + (d.reference || ''), 'Horodatage : ' + (d.horodatage || ''), 'Empreinte SHA-256 : ' + (d.empreinte_sha256 || ''), 'Version des conditions : ' + (d.version_conditions || '')]) {
    for (const l of lignes(t, f, 7.5, W - 2 * M)) { garde(10); txt(l, M, y - 6, 7.5, f, GRIS); y -= 10; }
  }
  const n = pdf.getPageCount();
  pdf.getPages().forEach((p, i) => pied(p, f, fb, d.reference, i + 1, n));
  return Buffer.from(await pdf.save());
}


async function fabriquerPdfPartenaire(d) {
  const pdf = await PDFDocument.create();
  const f = await pdf.embedFont(StandardFonts.Helvetica), fb = await pdf.embedFont(StandardFonts.HelveticaBold);
  const page = pdf.addPage([W, H]);
  const txt = (t, x, yy, size = 10, font = f, color = NOIR) => page.drawText(propre(t, font), { x, y: yy, size, font, color });
  const pro = d.profil === 'Une entreprise' || d.profil === 'Un organisme';

  // Bandeau institutionnel : degrade + formes + filet rouge
  degrade(page, 0, H - 150, W, 150, rgb(0.05, 0.16, 0.42), BLEU);
  page.drawSvgPath('M 330 0 L 440 0 L 360 150 L 250 150 Z', { x: 0, y: H, color: BLANC, opacity: 0.06 });
  page.drawSvgPath('M 440 0 L 520 0 L 440 150 L 360 150 Z', { x: 0, y: H, color: BLANC, opacity: 0.1 });
  page.drawSvgPath('M 520 0 L 595 0 L 595 150 L 440 150 Z', { x: 0, y: H, color: ROUGE, opacity: 0.95 });
  page.drawRectangle({ x: 0, y: H - 154, width: W, height: 4, color: ROUGE });
  try {
    const lg = await pdf.embedPng(Buffer.from(LOGO, 'base64'));
    page.drawRectangle({ x: M + 2, y: H - 72, width: 112, height: 56, color: rgb(0.03, 0.1, 0.3), opacity: 0.35 });
    page.drawRectangle({ x: M, y: H - 70, width: 112, height: 56, color: BLANC });
    page.drawImage(lg, { x: M + 4, y: H - 66, width: 104, height: 48 });
  } catch (e) { /* logo facultatif */ }
  txt('JUDO CLUB DES MINGUETTES', M, H - 96, 9, fb, rgb(0.8, 0.88, 1));
  txt('Demande de partenariat', M, H - 126, 26, fb, BLANC);
  txt('Fiche de contact  -  Reference ' + (d.reference || ''), M, H - 142, 9, f, rgb(0.8, 0.88, 1));
  txt('REF.', W - M - 105, H - 36, 8, fb, BLANC);
  txt(d.reference || '', W - M - 105, H - 52, 10, fb, BLANC);

  let y = H - 190;
  // Synthese
  const synth = [['NATURE DE LA DEMANDE', d.interet], ['PROFIL', d.profil], [pro ? 'ORGANISATION' : 'DEMANDEUR', d.nom_raison]];
  const cw = (W - 2 * M - 24) / 3;
  synth.forEach(([lab, val], i) => {
    const x = M + i * (cw + 12);
    page.drawRectangle({ x: x + 1.5, y: y - 61.5, width: cw, height: 56, color: rgb(0.9, 0.92, 0.97) });
    page.drawRectangle({ x, y: y - 60, width: cw, height: 56, color: BLANC, borderColor: LIGNE, borderWidth: 0.8 });
    page.drawRectangle({ x, y: y - 60, width: 4, height: 56, color: i === 0 ? ROUGE : BLEU });
    txt(lab, x + 14, y - 22, 7, fb, GRIS);
    const l = lignes(val || '-', fb, 11.5, cw - 24);
    txt(l[0] || '-', x + 14, y - 40, 11.5, fb, NUIT);
    if (l[1]) txt(l[1], x + 14, y - 52, 9, fb, NUIT);
  });
  y -= 92;

  const section = (t) => {
    page.drawRectangle({ x: M, y: y - 14, width: 14, height: 14, color: BLEU });
    page.drawRectangle({ x: M + 14, y: y - 14, width: 4, height: 14, color: ROUGE });
    txt(t.toUpperCase(), M + 28, y - 11, 10.5, fb, BLEU);
    page.drawLine({ start: { x: M + 28 + fb.widthOfTextAtSize(t.toUpperCase(), 10.5) + 10, y: y - 7 }, end: { x: W - M, y: y - 7 }, thickness: 0.6, color: LIGNE });
    y -= 30;
  };
  const ligne = (lab, val, i) => {
    page.drawRectangle({ x: M, y: y - 24, width: W - 2 * M, height: 26, color: i % 2 ? BLANC : rgb(0.965, 0.975, 1) });
    txt(lab.toUpperCase(), M + 10, y - 14, 7.5, fb, GRIS);
    txt(lignes(val || '-', fb, 11, W - 2 * M - 200)[0] || '-', M + 175, y - 15, 11, fb, NUIT);
    y -= 26;
  };
  section('Informations du demandeur');
  const rows = [['Je suis', d.profil], [pro ? 'Raison sociale' : 'Nom et prenom', d.nom_raison]].concat(pro ? [['SIRET / SIREN', d.siret], ['Personne en charge', d.contact_nom]] : []).concat([['Telephone', d.tel], ['Adresse e-mail', d.email]]);
  rows.forEach((r, i) => ligne(r[0], r[1], i));
  y -= 22;

  section('Message');
  const L = lignes(d.message || '', f, 11, W - 2 * M - 44).slice(0, 14);
  const hm = 30 + L.length * 15;
  page.drawRectangle({ x: M, y: y - hm, width: W - 2 * M, height: hm, color: rgb(0.965, 0.975, 1) });
  page.drawRectangle({ x: M, y: y - hm, width: 4, height: hm, color: ROUGE });
  let yy = y - 24;
  for (const l of L) { txt(l, M + 22, yy, 11, f, NUIT); yy -= 15; }

  // Engagement + pied
  page.drawRectangle({ x: M, y: 96, width: W - 2 * M, height: 40, color: CIEL, borderColor: LIGNE, borderWidth: 0.8 });
  page.drawRectangle({ x: M, y: 96, width: 4, height: 40, color: BLEU });
  txt('Notre equipe vous recontactera sous 5 jours ouvres.', M + 18, 111, 11, fb, BLEU);
  txt('Demande recue le ' + (d.horodatage || ''), M + 18, 101, 8, f, GRIS);
  pied(page, f, fb, d.reference, 1, 1);
  return Buffer.from(await pdf.save());
}

exports.fabriquerPdf = fabriquerPdf;

exports.handler = async (event) => {
  try {
    const p = JSON.parse(event.body).payload;
    if (!p || (p.form_name !== 'dossier-inscription' && p.form_name !== 'partenaire')) return { statusCode: 200, body: 'ignore' };
    const d = p.data || {};
    if (p.form_name === 'dossier-inscription' && d.envoi_pdf === 'depot') return { statusCode: 200, body: 'deja envoye par depot-dossier' };
    const cle = process.env.RESEND_API_KEY, club = process.env.MAIL_CLUB;
    if (!cle || !club) return { statusCode: 200, body: 'config manquante' };
    if (p.form_name === 'partenaire') {
      d.horodatage = d.horodatage || new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' });
      const pdfP = await fabriquerPdfPartenaire(d);
      const nomP = ('Partenaire-' + (d.nom_raison || 'demande') + '-' + (d.reference || '')).replace(/[^A-Za-z0-9._-]+/g, '_') + '.pdf';
      const rp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + cle, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: 'Dossiers JCM <onboarding@resend.dev>', to: [club],
          subject: 'Demande de partenariat : ' + (d.nom_raison || '') + ' (' + (d.interet || '') + ') ' + (d.reference || ''),
          text: 'Nouvelle demande de partenariat.\n\nProfil : ' + (d.profil || '') + '\nInteresse par : ' + (d.interet || '') + '\nNom / raison sociale : ' + (d.nom_raison || '') + '\nTelephone : ' + (d.tel || '') + '\nE-mail : ' + (d.email || '') + '\nReference : ' + (d.reference || '') + '\n\nLa demande complete est en piece jointe (PDF). Reponse promise sous 5 jours ouvres.',
          reply_to: d.email || undefined,
          attachments: [{ filename: nomP, content: pdfP.toString('base64') }]
        })
      });
      return { statusCode: 200, body: 'mail partenaire ' + rp.status };
    }
    const pdf = await fabriquerPdf(d, club);
    const nom = ('Dossier-' + (d.nom || 'adherent') + '-' + (d.prenom || '') + '-' + (d.reference || '')).replace(/[^A-Za-z0-9._-]+/g, '_') + '.pdf';
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + cle, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Dossiers JCM <onboarding@resend.dev>', to: [club],
        subject: 'Dossier signé : ' + (d.nom || '').toUpperCase() + ' ' + (d.prenom || '') + ' (' + (d.reference || '') + ')',
        text: 'Nouveau dossier d\'inscription signé en ligne.\n\nAdhérent : ' + (d.nom || '') + ' ' + (d.prenom || '') + '\nRéférence : ' + (d.reference || '') + '\n\nLe dossier prérempli et signé est en pièce jointe (PDF), prêt à imprimer.',
        attachments: [{ filename: nom, content: pdf.toString('base64') }]
      })
    });
    return { statusCode: 200, body: 'mail ' + r.status };
  } catch (e) { return { statusCode: 200, body: 'erreur ' + e.message }; }
};
