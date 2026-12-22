// Reçoit le dossier complet (champs + certificats PDF), génère les PDF et envoie UN SEUL e-mail au club.
const { fabriquerPdf } = require('./submission-created.js');
const { licencePdf } = require('./licence-ffjda.js');

const rep = (code, body) => ({ statusCode: code, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const nomSur = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9._-]+/g, '_').slice(0, 60);

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return rep(405, { ok: false });
  let corps; try { corps = JSON.parse(event.body || '{}'); } catch (e) { return rep(400, { ok: false, erreur: 'json' }); }
  const d = corps.fields || {}, files = Array.isArray(corps.files) ? corps.files : [];
  if (d['bot-field']) return rep(200, { ok: true });
  if (!/^JCM-\d{8}-[A-Z0-9]{6}$/.test(d.reference || '') || !d.nom || !d.prenom || !d.email || !d.signature_png) return rep(400, { ok: false, erreur: 'champs' });
  const cle = process.env.RESEND_API_KEY, club = process.env.MAIL_CLUB;
  if (!cle || !club) return rep(500, { ok: false, erreur: 'config' });
  const nb = Math.min(Math.max(parseInt(d.nb_enfants || '1', 10) || 1, 1), 5);

  const pj = [];
  try {
    pj.push({ filename: 'Dossier-inscription-' + d.reference + '.pdf', content: (await fabriquerPdf(d, club)).toString('base64') });
    for (let k = 1; k <= nb; k++) {
      const p = k === 1 ? '' : 'e' + k + '_';
      if (!d[p + 'nom']) continue;
      const pdf = await licencePdf(d, k);
      pj.push({ filename: 'Licence-FFJDA-' + nomSur(d[p + 'nom']) + '-' + nomSur(d[p + 'prenom']) + '.pdf', content: pdf.toString('base64') });
    }
  } catch (e) { return rep(500, { ok: false, erreur: 'pdf' }); }

  let total = 0;
  for (const fi of files.slice(0, 5)) {
    const n = parseInt(fi.n, 10); if (!(n >= 1 && n <= nb)) continue;
    const buf = Buffer.from(String(fi.b64 || ''), 'base64');
    if (buf.length < 100 || buf.length > 1300000 || buf.slice(0, 4).toString() !== '%PDF') continue;
    total += buf.length; if (total > 3800000) break;
    const p = n === 1 ? '' : 'e' + n + '_';
    pj.push({ filename: 'Certificat-medical-' + nomSur(d[p + 'nom']) + '-' + nomSur(d[p + 'prenom']) + '.pdf', content: buf.toString('base64') });
  }

  const liste = [];
  for (let k = 1; k <= nb; k++) { const p = k === 1 ? '' : 'e' + k + '_'; if (d[p + 'nom']) liste.push('- ' + d[p + 'nom'].toUpperCase() + ' ' + d[p + 'prenom'] + ' (' + (d[p + 'categorie'] || 'categorie a definir') + ') : ' + (d['cert_' + k + '_nom'] ? 'certificat medical joint' : 'certificat a remettre au dojo')); }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + cle, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'Dossiers JCM <onboarding@resend.dev>', to: [club], reply_to: d.email,
      subject: 'Dossier signé : ' + d.nom.toUpperCase() + ' ' + d.prenom + (nb > 1 ? ' + ' + (nb - 1) + ' adhérent(s)' : '') + ' (' + d.reference + ')',
      text: 'Nouveau dossier d\'inscription signé electroniquement.\n\nReference : ' + d.reference + '\nSignataire : ' + (d.signataire || '') + ' (' + (d.qualite || '') + ')\nE-mail : ' + d.email + '\n\nAdherent(s) :\n' + liste.join('\n') + '\n\nPieces jointes : le dossier signe, la fiche de licence FFJDA pre-remplie de chaque adherent, et les certificats medicaux joints.\nCes certificats sont des donnees de sante : ne pas les transferer, les supprimer apres verification.',
      attachments: pj
    })
  });
  if (r.status >= 300) return rep(502, { ok: false, erreur: 'mail' });
  return rep(200, { ok: true });
};
