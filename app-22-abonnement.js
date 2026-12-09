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

const ABO = { societe: null, prestataire: null, details: null, factures: [], adresse: null };

function aboStancer() { return ABO.societe === UI.companyId && String(ABO.prestataire || '').startsWith('stancer'); }

// Un abonnement qui prélève : en cours ou en retard.
function aboEnCours() {
  const d = ABO.details;
  return aboStancer() && d && (d.statut === 'actif' || d.statut === 'en_retard') ? d : null;
}

// L'onglet « Mon abonnement » (à côté de « Mon compte ») remplace les lignes d'offre, pour l'administrateur seulement.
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
    let adresse = null;
    if (String(prestataire || '').startsWith('stancer') && estAdministrateur()) {
      const [a, f] = await Promise.all([sb.rpc('mon_abonnement'), sb.rpc('mes_factures')]);
      if (a.error || f.error) return;
      details = a.data || null;
      factures = Array.isArray(f.data) ? f.data : [];
      const c = await sb.from('companies').select('adresse_facturation').eq('id', societe).maybeSingle();
      adresse = (c.data && c.data.adresse_facturation) || null;
    }
    Object.assign(ABO, { societe, prestataire: prestataire || 'stripe', details, factures, adresse });
  } catch (err) { /* réseau : voir ci-dessus */ }
}

// Relit, et ne redessine « Mon compte » ou « Mon abonnement » que si quelque chose a changé.
async function rafraichirAbonnement() {
  const avant = JSON.stringify(ABO);
  await chargerAbonnement();
  if (JSON.stringify(ABO) !== avant && (UI.view === 'account' || UI.view === 'abonnement')) renderApp();
}

// Une machine ajoutée, archivée, restaurée ou supprimée : le serveur recompte tout de suite, sans attendre le matin.
async function recompterMachinesStancer() {
  try {
    await chargerAbonnement();
    if (!aboStancer()) return;
    await sb.functions.invoke('stancer-abonnement', { method: 'POST', body: { action: 'machines' } });
    await rafraichirAbonnement();
  } catch (err) { /* réseau : la tournée quotidienne rattrapera */ }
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

// ── L'adresse de facturation (obligatoire sur la facture) ─────────────────────
const aboAdresseTexte = (a) => (a ? [a.rue, [a.code_postal, a.ville].filter(Boolean).join(' ')].filter(Boolean).join(', ') : '');

function aboChampsAdresse(a) {
  const v = a || {};
  return `
    <label for="abo-rue">${esc(trad('Adresse (rue ou boîte postale)'))} <span class="requis">*</span></label>
    <input id="abo-rue" maxlength="120" autocomplete="street-address" value="${esc(v.rue || '')}">
    <div class="field-row abo-cp-ville">
      <div>
        <label for="abo-cp">${esc(trad('Code postal'))}</label>
        <input id="abo-cp" maxlength="12" autocomplete="postal-code" value="${esc(v.code_postal || '')}">
      </div>
      <div>
        <label for="abo-ville">${esc(trad('Ville'))} <span class="requis">*</span></label>
        <input id="abo-ville" class="majuscules" maxlength="60" autocomplete="address-level2" autocapitalize="characters" value="${esc(v.ville || '')}">
      </div>
    </div>`;
}

// Branche les trois champs ; renvoie la fonction qui les relit (null tant qu'il manque l'adresse ou la ville).
function aboBrancherAdresse(overlay, surSaisie) {
  const champ = (id) => overlay.querySelector('#' + id);
  forcerPremiereMajuscule(champ('abo-rue'));
  forcerMajuscules(champ('abo-ville'));
  const lire = () => {
    const rue = champ('abo-rue').value.trim();
    const ville = champ('abo-ville').value.trim();
    if (rue.length < 3 || ville.length < 2) return null;
    return { rue, code_postal: champ('abo-cp').value.trim(), ville };
  };
  ['abo-rue', 'abo-ville'].forEach((id) => champ(id).addEventListener('input', surSaisie));
  return lire;
}

function ouvrirAdresseFacturation() {
  const overlay = document.createElement('div');
  overlay.className = 'overlay';
  overlay.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="abo-adresse-titre">
      <h2 id="abo-adresse-titre">${esc(trad('Adresse de facturation'))}</h2>
      <p class="sub" data-essentiel>${esc(trad('Elle sera imprimée sur vos prochaines factures.'))}</p>
      ${aboChampsAdresse(ABO.adresse)}
      <div class="ui-aide" data-essentiel id="abo-msg" role="status" aria-live="polite"></div>
      <div class="modal-actions">
        <button type="button" class="secondary" id="abo-fermer">${trad('Annuler')}</button>
        <button type="button" class="primary" id="abo-enregistrer">${trad('Enregistrer')}</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  const bouton = overlay.querySelector('#abo-enregistrer');
  const actualiser = () => { bouton.disabled = !lire(); };
  const lire = aboBrancherAdresse(overlay, () => actualiser());
  actualiser();
  overlay.querySelector('#abo-fermer').addEventListener('click', () => overlay.remove());
  bouton.addEventListener('click', async () => {
    const adresse = lire();
    if (!adresse) return;
    bouton.disabled = true;
    const r = await demanderAbonnement({ action: 'adresse', adresse });
    if (r.statut === 'ok') {
      overlay.remove();
      await rafraichirAbonnement();
      showToast(trad('Adresse enregistrée.'));
      return;
    }
    bouton.disabled = false;
    overlay.querySelector('#abo-msg').textContent = messageAbonnement(r);
  });
}

// ── L'onglet « Mon abonnement » ───────────────────────────────────────────────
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
  const enPlus = phraseMachinesEnPlus(d.offre, d.machines_facturees);
  const solde = Number(d.solde_centimes) || 0;
  // Sous 0,50 € (refusé par Stancer), le serveur ne prélève rien et reporte la somme sur le mois suivant.
  const total = (Number(d.mensuel_centimes) || 0) + solde;
  const prochain = total >= 50 ? total : 0;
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
      : total > 0 && total < 50 ? tR('les {montant} restants seront ajoutés au mois suivant', { montant: aboEuros(total) })
      : total < 0 ? tR('{montant} resteront à déduire les mois suivants', { montant: aboEuros(-total) })
      : solde > 0 ? tR('dont {montant} de régularisation', { montant: aboEuros(solde) })
      : tR('après {montant} déduits', { montant: aboEuros(-solde) });
    lignes.push(aboLigne('calendrier', esc(tR('Prochain prélèvement : {montant}', { montant: aboEuros(prochain) })),
      esc(tR('le {date}', { date: aboDate(d.echeance) })) + (ajustement ? `, ${esc(ajustement)}` : ''), ''));
  }

  if (carte && !resilie) {
    lignes.push(aboLigne('paiement', esc(carte.nom), carte.fin ? esc(tR('Expire fin {date}', { date: carte.fin })) : '',
      retard ? '' : aboBouton('carte', trad('Changer de carte'))));
  }
  lignes.push(aboLigne('mail', esc(trad('Adresse de facturation')),
    esc(aboAdresseTexte(ABO.adresse) || trad('À compléter pour vos factures.')),
    aboBouton('adresse', ABO.adresse ? trad('Modifier') : trad('Ajouter'))));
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

  return `
    <section class="ui-section" id="acc-abonnement">
      ${teteSectionKit('paiement', trad('Offre et paiement'), trad('Prélèvement mensuel et carte.'),
        d && d.mode === 'test' ? `<span class="ui-tag">${trad('MODE ESSAI')}</span>` : '')}
      <div class="ui-section-corps">
        <div class="ui-liste">${lignes.join('')}</div>
        <div class="ui-aide" data-essentiel id="acc-abo-msg" role="status" aria-live="polite"></div>
        ${fin}
      </div>
    </section>`;
}

// ── Les factures : celles des 3 derniers mois sur la page, toutes dans une fenêtre ──
function aboFacturesRecentes() {
  const t = new Date();
  const limite = new Date(t.getFullYear(), t.getMonth() - 3, t.getDate());
  return ABO.factures.filter((f) => {
    const [a, m, j] = String(f.date_emission || '').slice(0, 10).split('-').map(Number);
    return new Date(a, m - 1, j) > limite;
  });
}

function aboListeFactures(factures) {
  return `<div class="ui-liste">${factures.map((f) => aboLigne('carnet', esc(f.numero),
    `${esc(aboDate(f.date_emission))} — <span class="abo-montant">${esc(aboEuros(f.total_ttc_centimes))}</span>`,
    `<button type="button" class="ui-btn ui-btn-pastille" data-facture="${esc(f.numero)}" aria-label="${esc(tR('Télécharger la facture {numero}', { numero: f.numero }))}">${picto('export')}<span>PDF</span></button>`)).join('')}</div>`;
}

function brancherFactures(racine) {
  racine.querySelectorAll('[data-facture]').forEach((bouton) => {
    bouton.addEventListener('click', () => telechargerFacture(ABO.factures.find((f) => f.numero === bouton.dataset.facture), bouton));
  });
}

function aboFacturesHtml() {
  if (!aboSectionVisible()) return '';
  const recentes = aboFacturesRecentes();
  const total = ABO.factures.length;
  const vide = total ? trad('Aucune facture sur les 3 derniers mois.') : trad('Votre première facture apparaîtra ici après votre premier paiement.');
  return `
    <section class="ui-section" id="acc-factures">
      ${teteSectionKit('carnet', trad('Factures'), trad('Les 3 derniers mois.'), '')}
      <div class="ui-section-corps">
        ${recentes.length ? aboListeFactures(recentes) : `<div class="ui-aide" data-essentiel>${esc(vide)}</div>`}
        ${total ? `<div><button type="button" class="ui-btn ui-btn-pastille" id="acc-toutes-factures">${esc(tR('Toutes les factures ({n})', { n: total }))}</button></div>` : ''}
      </div>
    </section>`;
}

function ouvrirToutesLesFactures() {
  const overlay = document.createElement('div');
  overlay.className = 'overlay';
  overlay.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="abo-factures-titre">
      <h2 id="abo-factures-titre">${esc(trad('Toutes les factures'))}</h2>
      <div class="ui-section abo-fenetre">${aboListeFactures(ABO.factures)}</div>
      <div class="modal-actions">
        <button type="button" class="secondary" id="abo-factures-fermer">${trad('Fermer')}</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  brancherFactures(overlay);
  overlay.querySelector('#abo-factures-fermer').addEventListener('click', () => overlay.remove());
}

function brancherAbonnement(root) {
  root.querySelectorAll('[data-abo]').forEach((bouton) => {
    bouton.addEventListener('click', () => {
      const action = bouton.dataset.abo;
      if (action === 'offre') openUpgradeNotice(UI.companyId);
      else if (action === 'adresse') ouvrirAdresseFacturation();
      else if (action === 'resilier') resilierAbonnement(bouton);
      else if (action === 'reprendre') agirAbonnement(bouton, { action: 'reprendre' }, trad('La résiliation est annulée.'));
      else if (action === 'carte') changerCarteAbonnement(bouton);
      else if (action === 'regler') agirAbonnement(bouton, { action: 'regler' });
    });
  });
  brancherFactures(root);
  root.querySelector('#acc-toutes-factures')?.addEventListener('click', ouvrirToutesLesFactures);
}

VIEWS.abonnement = {
  fondBlanc: true,
  title: trad('Mon abonnement'),
  subtitle: () => UI.company.name || UI.companyName || trad('Société'),
  render() {
    return `
      <div class="ui-page abo-page"><div class="ui-colonnes">
        <div class="ui-colonne">${aboSectionHtml()}</div>
        <div class="ui-colonne">${aboFacturesHtml()}</div>
      </div></div>`;
  },
  mount() {
    const root = document.getElementById('view-root');
    if (!root) return;
    brancherAbonnement(root);
    rafraichirAbonnement();
  },
};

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
  if (dansApplication()) {
    ABO.pageOuverte = true;
    ouvrirLienExterne(url);
  } else window.location.assign(url);
}

// Application installée : la page de paiement s'ouvre à part. Quand on revient, on relit ce que le serveur a constaté,
// même si le téléphone n'a pas ramené le client par le lien de retour.
async function relireApresPaiement() {
  if (!ABO.pageOuverte) return;
  await relirePalier().catch(() => {});
  await rafraichirAbonnement();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) relireApresPaiement(); });
try {
  const applicationCap = window.Capacitor && window.Capacitor.Plugins ? window.Capacitor.Plugins.App : null;
  if (applicationCap) applicationCap.addListener('appStateChange', (etat) => { if (etat && etat.isActive) relireApresPaiement(); });
} catch (err) { /* greffon muet : visibilitychange ci-dessus */ }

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
      ${aboChampsAdresse(ABO.adresse)}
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
  const actualiser = () => { bouton.disabled = !accord.checked || !lire(); };
  const lire = aboBrancherAdresse(overlay, () => actualiser());
  accord.addEventListener('change', actualiser);
  overlay.querySelector('#abo-fermer').addEventListener('click', () => overlay.remove());
  bouton.addEventListener('click', async () => {
    const msg = overlay.querySelector('#abo-msg');
    msg.textContent = '';
    bouton.disabled = true;
    const adresse = lire();
    if (!adresse) return;
    const r = await demanderAbonnement({ action: 'souscrire', offre: cle, consentement: true, adresse });
    // Dans l'application installée, cette fenêtre resterait figée derrière la page de paiement : on la ferme.
    if (r.statut === 'ok' && r.url) { if (dansApplication()) overlay.remove(); allerPayer(r.url); return; }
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
// Le vendeur : son adresse en tête de facture, ses mentions légales en pied de page.
const ABO_VENDEUR = [
  'SAMPORIA SAS',
  'RIDET 1 684 349.001',
  '29 chemin de la Haute Couvelée',
  'BP 490 - 98836 Dumbéa',
  '98835 Dumbéa, Nouvelle-Calédonie',
  'support@kalea.pro',
];
const ABO_MENTIONS = [
  'SAMPORIA SAS - société par actions simplifiée au capital de 20 000 F CFP - RCS Nouméa n° 1 684 349',
  '29 chemin de la Haute Couvelée (BP 490 - 98836 Dumbéa), 98835 Dumbéa, Nouvelle-Calédonie - support@kalea.pro',
];
const ABO_FACTURE = {
  fr: { titre: 'FACTURE', essai: 'FACTURE D\'ESSAI - SANS VALEUR', numero: 'Numéro', date: 'Date', emetteur: 'Émetteur', client: 'Facturé à', designation: 'Désignation', montant: 'Montant', total: 'Total payé', tgc: 'dont TGC', paye: 'Payée par carte bancaire le {date}.', franchise: 'Franchise en base – TGC non applicable', conditions: 'Escompte : néant. Pénalités de retard : trois fois le taux d\'intérêt légal.', forfait: 'Abonnement KALEA {offre} - un mois', machines: 'Machines supplémentaires ({n})', carte: 'Validation d\'une nouvelle carte (déduite de la mensualité suivante)', ajustement: 'Régularisation (prorata, report)' },
  en: { titre: 'INVOICE', essai: 'TEST INVOICE - NOT VALID', numero: 'Number', date: 'Date', emetteur: 'From', client: 'Billed to', designation: 'Description', montant: 'Amount', total: 'Total paid', tgc: 'incl. TGC (tax)', paye: 'Paid by bank card on {date}.', franchise: 'Franchise en base – TGC non applicable (no tax charged)', conditions: 'No early payment discount. Late payment penalty: three times the legal interest rate.', forfait: 'KALEA {offre} subscription - one month', machines: 'Additional machines ({n})', carte: 'New card check (deducted from the next monthly payment)', ajustement: 'Adjustment (pro rata, carry-over)' },
};
const ABO_NOMS = { eco: 'Starter', pro: 'Business', paid: 'Enterprise' };

function aboLibelleLigne(ligne, t) {
  if (ligne.type === 'forfait') return t.forfait.replace('{offre} ', ligne.offre ? ABO_NOMS[ligne.offre] + ' ' : '');
  if (ligne.type === 'machines') return t.machines.replace('{n}', ligne.quantite);
  return ligne.raison === 'carte' ? t.carte : t.ajustement;
}

// La marque KALEA dessinée en vecteurs (mêmes formes que marque.svg) : nette à toute taille, aucune image à charger.
function dessinerMarque(doc, x0, y0, taille) {
  const k = taille / 1228;
  const X = (x) => x0 + (x - 338) * k;
  const Y = (y) => y0 + (y - 248) * k;
  const courbe = (couleur, [px, py], segments) => {
    let x = px;
    let y = py;
    const relatifs = segments.map(([a, b, c, d, e, f]) => {
      const r = [(a - x) * k, (b - y) * k, (c - x) * k, (d - y) * k, (e - x) * k, (f - y) * k];
      x = e;
      y = f;
      return r;
    });
    doc.setFillColor(...couleur);
    doc.lines(relatifs, X(px), Y(py), [1, 1], 'F', true);
  };
  doc.setFillColor(255, 255, 255); doc.setDrawColor(104, 100, 223); doc.setLineWidth(31 * k);
  doc.circle(X(952), Y(862), 598 * k, 'FD');
  doc.setFillColor(24, 24, 58);
  doc.roundedRect(X(694), Y(528), 92 * k, 700 * k, 46 * k, 46 * k, 'F');
  courbe([22, 178, 203], [742, 872], [[850, 780, 1000, 660, 1130, 625], [1190, 610, 1225, 630, 1205, 662], [1185, 700, 1140, 725, 1080, 732], [960, 745, 850, 800, 742, 872]]);
  courbe([231, 139, 32], [742, 872], [[860, 940, 1000, 1010, 1110, 1025], [1180, 1035, 1235, 1055, 1233, 1080], [1230, 1110, 1170, 1118, 1120, 1105], [1000, 1075, 870, 960, 742, 872]]);
  doc.setFillColor(104, 100, 223);
  doc.circle(X(946), Y(878), 73 * k, 'F');
}

// Ce qu'on imprime sous « Facturé à » : nom, adresse, pays (en capitales), numéro d'entreprise, e-mail.
function aboLignesClient(client, locale) {
  const a = client.adresse || {};
  let pays = client.pays || '';
  try { if (/^[A-Z]{2}$/.test(pays)) pays = new Intl.DisplayNames([locale], { type: 'region' }).of(pays).toLocaleUpperCase(locale); } catch (err) { /* ancien navigateur : le code suffit */ }
  const sigle = sigleRegistre(client.pays);
  const numero = client.immatriculation ? (sigle ? `${sigle} ` : '') + client.immatriculation : '';
  return [client.nom, a.rue, [a.code_postal, a.ville].filter(Boolean).join(' '), pays, numero, client.email].filter(Boolean);
}

// Une page A4 : en-tête en haut, les deux adresses, le détail et le total au milieu, les mentions légales en pied.
function composerFacture(doc, f) {
  const t = ABO_FACTURE[f.langue === 'en' ? 'en' : 'fr'];
  const locale = f.langue === 'en' ? 'en-GB' : 'fr-FR';
  const euros = (c) => `${(c / 100).toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
  const jour = String(f.date_emission).split('-').reverse().join('/');
  const ecrire = (texte, x, y, options) => doc.text(pdfTexteSain(texte), x, y, options);
  const police = (taille, gras, gris) => {
    doc.setFont('helvetica', gras ? 'bold' : 'normal'); doc.setFontSize(taille);
    if (gris) doc.setTextColor(105, 110, 125); else doc.setTextColor(24, 24, 58);
  };
  const trait = (y, epaisseur) => { doc.setDrawColor(0, 82, 106); doc.setLineWidth(epaisseur); doc.line(18, y, 192, y); };

  dessinerMarque(doc, 18, 16, 20);
  police(24, true); ecrire('KALEA', 43, 29.5);
  police(22, true); ecrire(t.titre, 192, 23, { align: 'right' });
  police(10); ecrire(`${t.numero} : ${f.numero}`, 192, 30, { align: 'right' }); ecrire(`${t.date} : ${jour}`, 192, 35.5, { align: 'right' });
  trait(43, 0.8);

  const bloc = (x, titre, lignes) => {
    police(9, true, true); ecrire(titre.toUpperCase(), x, 58);
    let y = 58;
    lignes.forEach((ligne, i) => {
      police(i ? 10 : 11, !i);
      doc.splitTextToSize(pdfTexteSain(ligne), 77).forEach((morceau) => { y += 5.5; doc.text(morceau, x, y); });
    });
    return y;
  };
  // La suite descend si une adresse longue passe sur plusieurs lignes.
  const bas = Math.max(bloc(18, t.emetteur, ABO_VENDEUR), bloc(115, t.client, aboLignesClient(f.client || {}, locale)));

  const yEssai = Math.max(96, bas + 5);
  if (String(f.numero).startsWith('TEST-')) {
    doc.setFillColor(253, 238, 222); doc.rect(18, yEssai, 174, 11, 'F');
    police(12, true); ecrire(t.essai, 105, yEssai + 7, { align: 'center' });
  }

  let y = Math.max(126, yEssai + 19);
  doc.setFillColor(238, 243, 245); doc.rect(18, y, 174, 11, 'F');
  police(10, true); ecrire(t.designation, 22, y + 7); ecrire(t.montant, 188, y + 7, { align: 'right' });
  y += 11;
  (f.lignes || []).forEach((ligne) => {
    police(10.5);
    const morceaux = doc.splitTextToSize(pdfTexteSain(aboLibelleLigne(ligne, t)), 130);
    y += 9;
    ecrire(euros(ligne.centimes), 188, y, { align: 'right' });
    morceaux.forEach((morceau, i) => { if (i) y += 5.5; doc.text(morceau, 22, y); });
  });
  y += 7; trait(y, 0.3);
  y += 6; doc.setFillColor(238, 243, 245); doc.rect(105, y, 87, 14, 'F');
  police(13, true); ecrire(t.total, 109, y + 9); ecrire(euros(f.total_ttc_centimes), 188, y + 9, { align: 'right' });
  y += 14;
  if (Number(f.taux_tgc) > 0) { y += 7; police(10); ecrire(`${t.tgc} ${Number(f.taux_tgc)} %`, 109, y); ecrire(euros(f.tgc_centimes), 188, y, { align: 'right' }); }
  else { y += 7; police(10); ecrire(t.franchise, 192, y, { align: 'right' }); }
  y += 22; police(10); ecrire(t.paye.replace('{date}', jour), 18, y);
  y += 5.5; police(9, false, true); ecrire(t.conditions, 18, y);

  trait(272, 0.3);
  police(8, false, true);
  ABO_MENTIONS.forEach((ligne, i) => ecrire(ligne, 105, 278 + i * 4.5, { align: 'center' }));
}

async function telechargerFacture(f, bouton) {
  if (!f) return;
  bouton.disabled = true;
  try {
    const jsPDF = await loadJsPdfLib();
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    composerFacture(doc, f);
    await telechargerFichierBinaire(doc.output('blob'), `facture-${f.numero}.pdf`, 'application/pdf');
  } catch (err) {
    showToast(trad('Impossible de préparer la facture :') + ' ' + (err && err.message ? err.message : ''));
  } finally {
    bouton.disabled = false;
  }
}
