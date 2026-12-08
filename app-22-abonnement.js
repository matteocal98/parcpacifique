/* KALEA — application (app.html) : « Mon abonnement », pour les sociétés dont le paiement passe par Stancer.
 *
 * Fichier chargé par app.html après les autres ; tous partagent la même portée globale.
 * Après toute modification : node outils/maj-empreinte-csp.mjs
 *
 * Qui voit quoi : c'est le SERVEUR qui dit quel prestataire concerne la société (prestataire_paiement). Tant qu'il répond
 * « stripe » — le cas de tous les clients aujourd'hui — rien de ce fichier ne s'affiche et l'application ne change pas.
 * L'application ne calcule aucun montant à débiter : elle demande, le serveur décide.
 */
// ───────────────────────── début du code ─────────────────────────

const ABO = { societe: null, prestataire: null, details: null, factures: [] };

function aboStancer() { return ABO.societe === UI.companyId && String(ABO.prestataire || '').startsWith('stancer'); }

// Un abonnement qui prélève : en cours ou en retard.
function aboEnCours() {
  const d = ABO.details;
  return aboStancer() && d && (d.statut === 'actif' || d.statut === 'en_retard') ? d : null;
}

// La section « Mon abonnement » remplace les lignes d'offre de « Mon compte » pour l'administrateur seulement.
// Jamais sur iPhone (Apple interdit d'y vendre), jamais pour une institution (facturée sur facture).
function aboSectionVisible() {
  return aboStancer() && estAdministrateur() && !estInstitution() && !estAppliIOS();
}

// Hors connexion ou fonction absente : on ne sait rien de plus, l'écran reste celui d'avant.
async function chargerAbonnement() {
  const societe = UI.companyId;
  if (!societe) return;
  try {
    const { data: prestataire, error } = await sb.rpc('prestataire_paiement');
    if (error) return;
    let details = null;
    let factures = [];
    if (String(prestataire || '').startsWith('stancer') && estAdministrateur()) {
      const [a, f] = await Promise.all([sb.rpc('mon_abonnement'), sb.rpc('mes_factures')]);
      if (a.error || f.error) return;
      details = a.data || null;
      factures = Array.isArray(f.data) ? f.data : [];
    }
    Object.assign(ABO, { societe, prestataire: prestataire || 'stripe', details, factures });
  } catch (err) { /* réseau : voir ci-dessus */ }
}

// Relit, et ne redessine « Mon compte » que si quelque chose a changé.
async function rafraichirAbonnement() {
  const avant = JSON.stringify(ABO);
  await chargerAbonnement();
  if (JSON.stringify(ABO) !== avant && UI.view === 'account') renderApp();
}

// ── Mise en forme ─────────────────────────────────────────────────────────────
const aboEuros = (centimes) => prixEuros((Number(centimes) || 0) / 100);

function aboDate(jour) {
  const [a, m, j] = String(jour || '').slice(0, 10).split('-').map(Number);
  if (!a || !m || !j) return '—';
  return new Date(a, m - 1, j).toLocaleDateString(localeActive(), { day: 'numeric', month: 'long', year: 'numeric' });
}

const ABO_MARQUES = { visa: 'Visa', mastercard: 'Mastercard', cb: 'CB', amex: 'American Express', maestro: 'Maestro', vpay: 'V Pay' };

function aboCarte(carte) {
  if (!carte) return null;
  const marque = ABO_MARQUES[String(carte.marque || '').toLowerCase()] || trad('Carte');
  const fin = carte.mois && carte.annee ? `${String(carte.mois).padStart(2, '0')}/${carte.annee}` : '';
  return { nom: `${marque} •••• ${carte.fin}`, fin };
}

// ── La section de « Mon compte » ──────────────────────────────────────────────
// data-essentiel : sur téléphone, montants, dates et messages ne sont jamais repliés derrière la pastille « i ».
function aboLigne(icone, nom, sous, action, classe) {
  return `
    <div class="ui-ligne is-deux${classe ? ' ' + classe : ''}">
      <div class="ui-ligne-id">
        <div class="ui-ligne-icone">${picto(icone)}</div>
        <div class="ui-ligne-textes"><span class="ui-ligne-nom">${nom}</span>${sous ? `<span class="ui-ligne-sous" data-essentiel>${sous}</span>` : ''}</div>
      </div>
      ${action ? `<div class="ui-ligne-action">${action}</div>` : ''}
    </div>`;
}

const aboBouton = (action, texte, classe) =>
  `<button type="button" class="ui-btn ui-btn-pastille${classe ? ' ' + classe : ''}" data-abo="${action}">${texte}</button>`;

function aboLignesEnCours(d) {
  const offre = offreNom(d.offre) || d.offre;
  const resilie = Boolean(d.resiliation_demandee_le);
  const retard = d.statut === 'en_retard';
  const statut = retard ? ['is-retard', trad('Paiement en attente')]
    : resilie ? ['is-bientot', trad('Résiliation demandée')]
    : ['is-ok', trad('ACTIF')];
  const enPlus = phraseMachinesEnPlus();
  const solde = Number(d.solde_centimes) || 0;
  const prochain = Math.max(0, (Number(d.mensuel_centimes) || 0) + solde);
  const carte = aboCarte(d.carte);

  const lignes = [aboLigne('reglages',
    `${esc(offre)} <span class="ui-statut ${statut[0]}">${esc(statut[1])}</span>`,
    esc(tR('{montant} par mois', { montant: aboEuros(d.mensuel_centimes) })) + (enPlus ? `<br>${esc(enPlus)}` : ''),
    (!retard && !resilie) ? aboBouton('offre', trad('Changer d\'offre')) : '')];

  if (retard) {
    lignes.push(aboLigne('alerte', esc(tR('La mensualité du {date} n\'a pas pu être prélevée', { date: aboDate(d.echeance) })),
      esc(trad('Réglez-la pour garder votre offre. La carte utilisée servira pour les mois suivants.')),
      `<button type="button" class="ui-btn ui-btn-plein" data-abo="regler">${trad('Régler maintenant')}</button>`, 'is-retard'));
  } else if (resilie) {
    lignes.push(aboLigne('calendrier', esc(tR('Fin de l\'abonnement le {date}', { date: aboDate(d.echeance) })),
      esc(solde >= 50
        ? tR('Votre offre reste active jusque-là. Les machines en plus déjà utilisées ({montant}) seront prélevées ce jour-là.', { montant: aboEuros(solde) })
        : trad('Votre offre reste active jusque-là. Aucun nouveau prélèvement.')),
      aboBouton('reprendre', trad('Annuler la résiliation'))));
  } else {
    const ajustement = !solde ? ''
      : solde > 0 ? tR('dont {montant} de régularisation au prorata', { montant: aboEuros(solde) })
      : tR('après {montant} déduits', { montant: aboEuros(-solde) });
    lignes.push(aboLigne('calendrier', esc(tR('Prochain prélèvement : {montant}', { montant: aboEuros(prochain) })),
      esc(tR('le {date}', { date: aboDate(d.echeance) })) + (ajustement ? `, ${esc(ajustement)}` : ''), ''));
  }

  if (carte && !resilie) {
    lignes.push(aboLigne('paiement', esc(carte.nom), carte.fin ? esc(tR('Expire fin {date}', { date: carte.fin })) : '',
      retard ? '' : aboBouton('carte', trad('Changer de carte'))));
  }
  return lignes;
}

function aboSectionHtml() {
  if (!aboSectionVisible()) return '';
  const d = ABO.details;
  const enCours = aboEnCours();
  let lignes;
  let fin = '';
  if (enCours) {
    lignes = aboLignesEnCours(enCours);
    if (!enCours.resiliation_demandee_le) {
      fin = `<div><button type="button" class="ui-btn ui-btn-pastille is-danger" data-abo="resilier">${trad('Résilier l\'abonnement')}</button></div>`;
    }
  } else {
    const plan = UI.company.plan || UI.companyPlan || 'free';
    const raison = d && d.statut === 'suspendu' ? trad('Faute de règlement, votre compte est revenu à l\'offre gratuite. Vos données sont conservées.')
      : d && d.statut === 'resilie' ? trad('Votre abonnement a pris fin. Vos données sont conservées.')
      : '';
    lignes = [aboLigne('reglages', esc(libellePalier(plan)), esc(raison), aboBouton('offre', trad('Choisir une offre')))];
  }

  const factures = ABO.factures.length ? `
    <span class="ui-etiquette">${trad('Factures')}</span>
    <div class="ui-liste${ABO.factures.length > 5 ? ' is-defilant' : ''}">
      ${ABO.factures.map((f, i) => `
        <div class="ui-ligne">
          <div class="ui-ligne-id">
            <div class="ui-ligne-icone">${picto('carnet')}</div>
            <div class="ui-ligne-textes" style="flex:1"><span class="ui-ligne-nom">${esc(f.numero)}</span><span class="ui-ligne-sous" data-essentiel>${esc(aboDate(f.date_emission))} — ${esc(aboEuros(f.total_ttc_centimes))}</span></div>
            <button type="button" class="ui-btn ui-btn-pastille" data-facture="${i}" aria-label="${esc(tR('Télécharger la facture {numero}', { numero: f.numero }))}">${picto('export')}<span>PDF</span></button>
          </div>
        </div>`).join('')}
    </div>` : '';

  return `
    <section class="ui-section" id="acc-abonnement">
      ${teteSectionKit('paiement', trad('Mon abonnement'), trad('Offre, prélèvement mensuel, carte et factures.'),
        d && d.mode === 'test' ? `<span class="ui-tag">${trad('MODE ESSAI')}</span>` : '')}
      <div class="ui-section-corps">
        <div class="ui-liste">${lignes.join('')}</div>
        <div class="ui-aide" data-essentiel id="acc-abo-msg" role="status" aria-live="polite"></div>
        ${factures}
        ${fin}
      </div>
    </section>`;
}

function brancherAbonnement(root) {
  const section = root.querySelector('#acc-abonnement');
  if (!section) return;
  section.querySelectorAll('[data-abo]').forEach((bouton) => {
    bouton.addEventListener('click', () => {
      const action = bouton.dataset.abo;
      if (action === 'offre') openUpgradeNotice(UI.companyId);
      else if (action === 'resilier') resilierAbonnement(bouton);
      else if (action === 'reprendre') agirAbonnement(bouton, { action: 'reprendre' }, trad('La résiliation est annulée.'));
      else if (action === 'carte') changerCarteAbonnement(bouton);
      else if (action === 'regler') agirAbonnement(bouton, { action: 'regler' });
    });
  });
  section.querySelectorAll('[data-facture]').forEach((bouton) => {
    bouton.addEventListener('click', () => telechargerFacture(ABO.factures[Number(bouton.dataset.facture)], bouton));
  });
}

// ── Les demandes au serveur ───────────────────────────────────────────────────
// Renvoie toujours un objet : { statut: 'ok' | 'deja_paye' | 'en_cours' | 'refuse' | 'erreur', url?, raison? }.
async function demanderAbonnement(corps) {
  try {
    const { data, error } = await sb.functions.invoke('stancer-abonnement', { method: 'POST', body: corps });
    if (!error) return data || { statut: 'erreur' };
    let reponse = null;
    try { reponse = await error.context.json(); } catch (err) { reponse = null; }
    if (reponse && reponse.statut === 'refuse') return reponse;
    return { statut: 'erreur' };
  } catch (err) {
    return { statut: 'erreur' };
  }
}

function messageAbonnement(r) {
  if (r.statut === 'refuse' && r.raison) return trad(r.raison);
  if (r.statut === 'deja_paye') return trad('Ce paiement a déjà été reçu.');
  if (r.statut === 'en_cours') return trad('Un paiement est en cours de vérification. Réessayez dans quelques minutes.');
  return trad('Le paiement est momentanément indisponible. Réessayez dans quelques minutes.');
}

// La page de paiement est chez Stancer : dans le même onglet sur le web (elle ramène à l'application), à part dans
// l'application installée.
function allerPayer(url) {
  if (!/^https:\/\//.test(String(url || ''))) return;
  if (dansApplication()) ouvrirLienExterne(url);
  else window.location.assign(url);
}

async function agirAbonnement(bouton, corps, succes) {
  const dire = (texte) => { const m = document.getElementById('acc-abo-msg'); if (m) m.textContent = texte; };
  dire('');
  bouton.disabled = true;
  const r = await demanderAbonnement(corps);
  bouton.disabled = false;
  if (r.statut === 'ok' && r.url) { allerPayer(r.url); return; }
  await rafraichirAbonnement();
  if (r.statut === 'ok') { if (succes) showToast(succes); return; }
  if (r.statut === 'deja_paye') await relirePalier().catch(() => {});
  dire(messageAbonnement(r));
}

function resilierAbonnement(bouton) {
  const d = aboEnCours();
  if (!d) return;
  const question = d.statut === 'en_retard'
    ? trad('Résilier votre abonnement ? La dernière mensualité n\'étant pas réglée, votre compte passera à l\'offre gratuite dès demain. Vos données sont conservées.')
    : tR('Résilier votre abonnement ? Vous gardez votre offre jusqu\'au {date}, sans nouveau prélèvement. Votre compte passera ensuite à l\'offre gratuite ; vos données sont conservées.', { date: aboDate(d.echeance) });
  if (!window.confirm(question)) return;
  agirAbonnement(bouton, { action: 'resilier' }, trad('Votre résiliation est enregistrée.'));
}

function changerCarteAbonnement(bouton) {
  if (!window.confirm(trad('Pour enregistrer une nouvelle carte, 0,50 € sont prélevés dessus puis déduits de votre prochaine mensualité. Continuer vers la page de paiement ?'))) return;
  agirAbonnement(bouton, { action: 'changer_carte' });
}

// ── Souscrire ─────────────────────────────────────────────────────────────────
// ⚠️ MÊME texte que CONSENTEMENT dans kalea-serveur/supabase/functions/_shared/abonnement-flux.ts (c'est celui que le
// serveur enregistre comme accepté).
const ABO_CONSENTEMENT = 'J\'autorise SAMPORIA à prélever chaque mois sur ma carte le montant de mon abonnement KALEA (offre et machines supplémentaires), jusqu\'à résiliation depuis Mon compte.';

function ouvrirSouscription(cle) {
  const offre = offreDeLaGrille(cle);
  const forfaits = { eco: 12, pro: 39, paid: 79 };
  const n = UI.machines.length;
  const enPlus = machinesEnPlusFacturees(cle, n);
  const supplement = enPlus > 0 ? montantMachinesEnPlus(cle, enPlus) : 0;
  const total = prixEuros(forfaits[cle] + supplement);
  const overlay = document.createElement('div');
  overlay.className = 'overlay';
  overlay.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="abo-titre">
      <h2 id="abo-titre">${esc(tR('Offre {offre}', { offre: trad(offre.offre) }))}</h2>
      <p class="sub" data-essentiel>${esc(tR('{montant} par mois', { montant: total }))}${enPlus > 0 ? ' — ' + esc(tR('dont {enPlus} machine(s) en plus ({montant})', { enPlus, montant: prixEuros(supplement) })) : ''}</p>
      <p>${esc(trad('Premier paiement aujourd\'hui, puis chaque mois à la même date. Résiliable à tout moment depuis « Mon compte ».'))}</p>
      <label class="check-row"><input type="checkbox" id="abo-accord"> ${esc(trad(ABO_CONSENTEMENT))}</label>
      <p class="ui-aide" data-essentiel>${esc(trad('La carte se saisit sur la page sécurisée de Stancer : KALEA ne voit jamais son numéro.'))}</p>
      <div class="ui-aide" data-essentiel id="abo-msg" role="status" aria-live="polite"></div>
      <div class="modal-actions">
        <button type="button" class="secondary" id="abo-fermer">${trad('Annuler')}</button>
        <button type="button" class="primary" id="abo-continuer" disabled>${trad('Continuer vers le paiement')}</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  const accord = overlay.querySelector('#abo-accord');
  const bouton = overlay.querySelector('#abo-continuer');
  accord.addEventListener('change', () => { bouton.disabled = !accord.checked; });
  overlay.querySelector('#abo-fermer').addEventListener('click', () => overlay.remove());
  bouton.addEventListener('click', async () => {
    const msg = overlay.querySelector('#abo-msg');
    msg.textContent = '';
    bouton.disabled = true;
    const r = await demanderAbonnement({ action: 'souscrire', offre: cle, consentement: true });
    if (r.statut === 'ok' && r.url) { allerPayer(r.url); return; }
    if (r.statut === 'deja_paye') { overlay.remove(); boot(trad('Ce paiement a déjà été reçu.')); return; }
    bouton.disabled = false;
    msg.textContent = messageAbonnement(r);
  });
}

// ── Retour de la page de paiement (?paiement=<identifiant>) ───────────────────
const PAIEMENT_PARAM = 'paiement';

function paiementDemande() {
  const valeur = new URLSearchParams(location.search || '').get(PAIEMENT_PARAM) || '';
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valeur) ? valeur : null;
}

// Ce qu'on annonce : uniquement ce que le serveur a constaté chez Stancer.
function annonceDuPaiement(r) {
  if (r.statut === 'reussi') {
    if (r.motif === 'changement_carte') return [trad('Votre nouvelle carte est enregistrée'), trad('Les 0,50 € prélevés seront déduits de votre prochaine mensualité.')];
    if (r.motif === 'echeance') return [trad('Votre mensualité est réglée'), trad('Merci. La facture est dans « Mon compte ».')];
    const d = aboEnCours();
    return [
      d ? tR('Votre forfait {offre} est actif', { offre: offreNom(d.offre) || d.offre }) : trad('Votre paiement est bien enregistré'),
      d ? tR('Prochain prélèvement le {date}. La facture est dans « Mon compte ».', { date: aboDate(d.echeance) }) : trad('La facture est dans « Mon compte ».'),
    ];
  }
  if (r.statut === 'refuse') return [trad('Le paiement a été refusé'), trad('Aucune somme n\'a été prélevée. Vous pouvez réessayer depuis « Mon compte ».')];
  if (r.statut === 'en_cours' && !r.engage) return [trad('Aucun paiement reçu'), trad('La page de paiement a été quittée avant la fin. Vous pouvez recommencer depuis « Mon compte ».')];
  if (r.statut === 'inconnu') return null;
  return [trad('Paiement en cours de vérification'), trad('Ne payez pas une seconde fois. Le résultat apparaîtra dans « Mon compte » ; en cas de doute, écrivez à support@kalea.pro.')];
}

async function annoncerPaiement(id) {
  let r = { statut: 'erreur' };
  for (const attente of [0, 3000, 6000]) {
    if (attente) await new Promise((ok) => setTimeout(ok, attente));
    r = await demanderAbonnement({ action: 'verifier', paiement: id });
    if (r.statut !== 'en_cours' && r.statut !== 'erreur') break;
  }
  await relirePalier().catch(() => {});
  await rafraichirAbonnement();
  const annonce = annonceDuPaiement(r);
  if (annonce) afficherFenetreConfirmation(esc(annonce[0]), esc(annonce[1]));
}

// ── La facture en PDF ─────────────────────────────────────────────────────────
// Écrite dans la langue de la facture (celle de la société au moment du paiement), pas celle de l'écran.
const ABO_VENDEUR = [
  'SAMPORIA SAS - société par actions simplifiée au capital de 20 000 F CFP',
  '29 chemin de la Haute Couvelée (BP 490 - 98836 Dumbéa), 98835 Dumbéa, Nouvelle-Calédonie',
  'RCS Nouméa n° 1 684 349 - support@kalea.pro',
];
const ABO_FACTURE = {
  fr: { titre: 'FACTURE', essai: 'FACTURE D\'ESSAI - SANS VALEUR', numero: 'Numéro', date: 'Date', client: 'Facturé à', designation: 'Désignation', montant: 'Montant', total: 'Total payé', tgc: 'dont TGC', paye: 'Payée par carte bancaire.', forfait: 'Abonnement KALEA {offre} - un mois', machines: 'Machines supplémentaires ({n})', carte: 'Validation d\'une nouvelle carte (déduite de la mensualité suivante)', ajustement: 'Régularisation (prorata, report)' },
  en: { titre: 'INVOICE', essai: 'TEST INVOICE - NOT VALID', numero: 'Number', date: 'Date', client: 'Billed to', designation: 'Description', montant: 'Amount', total: 'Total paid', tgc: 'incl. TGC (tax)', paye: 'Paid by bank card.', forfait: 'KALEA {offre} subscription - one month', machines: 'Additional machines ({n})', carte: 'New card check (deducted from the next monthly payment)', ajustement: 'Adjustment (pro rata, carry-over)' },
};
const ABO_NOMS = { eco: 'Starter', pro: 'Business', paid: 'Enterprise' };

function aboLibelleLigne(ligne, t) {
  if (ligne.type === 'forfait') return t.forfait.replace('{offre} ', ligne.offre ? ABO_NOMS[ligne.offre] + ' ' : '');
  if (ligne.type === 'machines') return t.machines.replace('{n}', ligne.quantite);
  return ligne.raison === 'carte' ? t.carte : t.ajustement;
}

async function telechargerFacture(f, bouton) {
  if (!f) return;
  bouton.disabled = true;
  try {
    const jsPDF = await loadJsPdfLib();
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const t = ABO_FACTURE[f.langue === 'en' ? 'en' : 'fr'];
    const locale = f.langue === 'en' ? 'en-GB' : 'fr-FR';
    const euros = (c) => `${(c / 100).toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
    const jour = String(f.date_emission).split('-').reverse().join('/');
    const ecrire = (texte, x, y, options) => doc.text(pdfTexteSain(texte), x, y, options);
    let y = 22;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(20); ecrire('KALEA', 18, y);
    ecrire(t.titre, 192, y, { align: 'right' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
    ABO_VENDEUR.forEach((ligne) => { y += 5; ecrire(ligne, 18, y); });
    if (String(f.numero).startsWith('TEST-')) { y += 10; doc.setFont('helvetica', 'bold'); doc.setFontSize(12); ecrire(t.essai, 18, y); doc.setFont('helvetica', 'normal'); }
    y += 12; doc.setFontSize(10);
    ecrire(`${t.numero} : ${f.numero}`, 18, y); ecrire(`${t.date} : ${jour}`, 192, y, { align: 'right' });
    y += 10; doc.setFont('helvetica', 'bold'); ecrire(t.client, 18, y); doc.setFont('helvetica', 'normal');
    const client = f.client || {};
    [client.nom, client.immatriculation, client.pays, client.email].filter(Boolean).forEach((ligne) => { y += 5; ecrire(ligne, 18, y); });
    y += 14; doc.setFont('helvetica', 'bold'); ecrire(t.designation, 18, y); ecrire(t.montant, 192, y, { align: 'right' });
    doc.setLineWidth(0.4); doc.line(18, y + 2.5, 192, y + 2.5); doc.setFont('helvetica', 'normal'); y += 3;
    (f.lignes || []).forEach((ligne) => { y += 7; ecrire(aboLibelleLigne(ligne, t), 18, y); ecrire(euros(ligne.centimes), 192, y, { align: 'right' }); });
    y += 5; doc.line(18, y, 192, y);
    y += 8; doc.setFont('helvetica', 'bold'); ecrire(t.total, 18, y); ecrire(euros(f.total_ttc_centimes), 192, y, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    if (Number(f.taux_tgc) > 0) { y += 6; ecrire(`${t.tgc} ${Number(f.taux_tgc)} %`, 18, y); ecrire(euros(f.tgc_centimes), 192, y, { align: 'right' }); }
    y += 12; ecrire(t.paye, 18, y);
    await telechargerFichierBinaire(doc.output('blob'), `facture-${f.numero}.pdf`, 'application/pdf');
  } catch (err) {
    showToast(trad('Impossible de préparer la facture :') + ' ' + (err && err.message ? err.message : ''));
  } finally {
    bouton.disabled = false;
  }
}
