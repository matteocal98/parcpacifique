// Console superviseur — page « Abonnements » (prélèvements gérés par KALEA via Stancer).
// Lecture seule des tables d'abonnement (sécurité par ligne : personnel avec double authentification).
// La seule écriture possible est l'interrupteur « qui encaisse les nouveaux abonnés » (admin_definir_prestataire).
// Utilise sb, el et echapper du script principal de admin.html.

const ABOA_OFFRES = { eco: 'Starter', pro: 'Business', paid: 'Enterprise' };
const ABOA_MOTIFS = { souscription: 'Souscription', echeance: 'Mensualité', solde_final: 'Solde final', changement_carte: 'Changement de carte' };
const ABOA_STATUTS = {
  actif: ['Actif', 'bg-secondary-container text-on-secondary-container'],
  en_retard: ['En retard', 'bg-error-container text-on-error-container'],
  suspendu: ['Suspendu', 'bg-surface-container-high text-on-surface'],
  resilie: ['Résilié', 'bg-surface-container text-on-surface-variant'],
};
const ABOA_RESULTATS = {
  reussi: ['Réussi', 'bg-secondary-container text-on-secondary-container'],
  refuse: ['Refusé', 'bg-error-container text-on-error-container'],
  incertain: ['Incertain', 'bg-surface-container-high text-on-surface'],
  envoye: ['En cours', 'bg-surface-container-high text-on-surface'],
  prevu: ['Page non payée', 'bg-surface-container text-on-surface-variant'],
  abandonne: ['Abandonné', 'bg-surface-container text-on-surface-variant'],
};
const ABOA_ALERTES = ['paiement_a_rembourser', 'double_paiement_a_rembourser', 'montant_incoherent', 'solde_final_impaye', 'paiement_apres_suppression'];
// Mêmes délais que le serveur (_shared/abonnement-logique.ts).
const ABOA_SEUIL_CENTIMES = 50;
const ABOA_RETARD_MAXIMAL_JOURS = 7;
const ABOA_SUSPENSION_JOURS = 14;
const ABOA_MARGE_APRES_RAPPEL_JOURS = 7;

let ABOA = null;        // dernières données lues
let ABOA_MODE = null;   // 'live' ou 'test'

// ── Mise en forme ─────────────────────────────────────────────────────────────
function aboaEuros(centimes) {
  return ((Number(centimes) || 0) / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
}
function aboaAujourdhui() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Noumea' }).format(new Date());
}
function aboaJour(iso) {             // « 2026-12-09 » → « 09/12/2026 »
  if (!iso) return '—';
  const [a, m, j] = String(iso).slice(0, 10).split('-');
  return `${j}/${m}/${a}`;
}
function aboaMoment(ts) {            // horodatage → jour de Nouméa
  return ts ? new Date(ts).toLocaleDateString('fr-FR', { timeZone: 'Pacific/Noumea' }) : '—';
}
function aboaAjouterJours(iso, n) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function aboaEcartJours(de, a) {
  return Math.round((Date.parse(`${a}T00:00:00Z`) - Date.parse(`${de}T00:00:00Z`)) / 86400000);
}
function aboaPastille([libelle, classes]) {
  return `<span class="inline-block px-space-xs py-0.5 rounded font-label-sm text-label-sm whitespace-nowrap ${classes}">${libelle}</span>`;
}

// ── Calculs ───────────────────────────────────────────────────────────────────
function aboaSolde(a) {
  return ABOA.ajustements.filter((j) => j.abonnement_id === a.id).reduce((s, j) => s + j.centimes, 0);
}
// Ce qui sera réellement prélevé à la prochaine échéance (sous 0,50 € : rien, reporté).
function aboaProchain(a) {
  if (a.statut !== 'actif' && a.statut !== 'en_retard') return null;
  const total = (a.resiliation_demandee_le ? 0 : a.mensuel_centimes) + aboaSolde(a);
  return total >= ABOA_SEUIL_CENTIMES ? total : 0;
}
function aboaOubliee(a) {
  return a.statut === 'actif' && !a.resiliation_demandee_le && !!a.echeance
    && aboaEcartJours(a.echeance, aboaAujourdhui()) > ABOA_RETARD_MAXIMAL_JOURS;
}
function aboaRetourGratuit(a) {
  if (!a.lien_le) return null;
  const prevue = aboaAjouterJours(a.lien_le, ABOA_SUSPENSION_JOURS);
  const apresRappel = a.rappel2_le ? aboaAjouterJours(a.rappel2_le, ABOA_MARGE_APRES_RAPPEL_JOURS) : prevue;
  return apresRappel > prevue ? apresRappel : prevue;
}
function aboaSociete(id) {
  return ABOA.noms.get(id) || (id ? 'Organisation inconnue' : 'Organisation supprimée');
}

function aboaATraiter(abonnements) {
  const liste = [];
  const parId = new Map(ABOA.abonnements.map((a) => [a.id, a]));
  for (const a of abonnements) {
    if (a.statut === 'en_retard') {
      const relances = [a.rappel1_le && `1er rappel le ${aboaJour(a.rappel1_le)}`, a.rappel2_le && `2e rappel le ${aboaJour(a.rappel2_le)}`].filter(Boolean).join(', ');
      const texte = a.lien_le
        ? `Lien de paiement envoyé le ${aboaJour(a.lien_le)}${relances ? ' ; ' + relances : ''}. Retour à l’offre gratuite prévu le ${aboaJour(aboaRetourGratuit(a))}.`
        : 'Le lien de paiement partira à la prochaine tournée quotidienne.';
      liste.push({ societe: a.company_id, titre: 'Paiement refusé', texte });
    }
    if (aboaOubliee(a)) {
      liste.push({ societe: a.company_id, titre: 'Échéance oubliée', texte: `Échéance du ${aboaJour(a.echeance)} non prélevée depuis plus de ${ABOA_RETARD_MAXIMAL_JOURS} jours : aucun prélèvement automatique ne sera fait. À examiner.` });
    }
  }
  for (const e of ABOA.alertes) {
    const a = parId.get(e.abonnement_id);
    const d = e.detail || {};
    const mode = a ? a.mode : d.mode;
    if (mode && mode !== ABOA_MODE) continue;
    let titre = 'À rembourser';
    let texte = '';
    if (e.quoi === 'paiement_a_rembourser') texte = `${aboaEuros(d.centimes)} encaissés alors que rien n’était dû. À rembourser depuis l’espace Stancer.`;
    else if (e.quoi === 'double_paiement_a_rembourser') texte = `${aboaEuros(d.centimes)} payés une seconde fois. À rembourser depuis l’espace Stancer.`;
    else if (e.quoi === 'montant_incoherent') { titre = 'Montant incohérent'; texte = `Reçu ${aboaEuros(d.recu)} au lieu de ${aboaEuros(d.attendu)}. À contrôler dans l’espace Stancer.`; }
    else if (e.quoi === 'paiement_apres_suppression') { titre = 'Paiement après suppression'; texte = `${aboaEuros(d.centimes)} encaissés pour une organisation supprimée, sans facture. À vérifier, puis à rembourser depuis l’espace Stancer.`; }
    else { titre = 'Solde final impayé'; texte = `${aboaEuros(d.centimes)} restés dus après la résiliation.`; }
    liste.push({ societe: e.company_id, titre, texte: `${aboaMoment(e.created_at)} — ${texte}` });
  }
  const hier = new Date(Date.now() - 86400000).toISOString();
  for (const p of ABOA.paiements) {
    if (p.mode === ABOA_MODE && p.statut === 'incertain' && p.created_at < hier) {
      liste.push({ societe: p.company_id, titre: 'Paiement sans réponse', texte: `${aboaEuros(p.montant_centimes)} du ${aboaMoment(p.created_at)} : Stancer n’a pas encore donné de résultat clair.` });
    }
  }
  return liste;
}

// ── Affichage ─────────────────────────────────────────────────────────────────
function aboaAfficherInterrupteur() {
  const r = ABOA.reglages;
  const stancer = r.nouveaux_abonnements === 'stancer';
  el('abo-prestataire').textContent = stancer ? 'Stancer' : 'Stripe';
  el('abo-prestataire-detail').textContent = stancer
    ? 'Les organisations qui s’abonnent à partir de maintenant paient par Stancer. Les abonnés Stripe restent chez Stripe.'
    : 'Les organisations qui s’abonnent paient par Stripe, comme aujourd’hui. Stancer ne sert qu’aux organisations d’essai.';
  el('abo-bascule-libelle').textContent = stancer ? 'Revenir à Stripe' : 'Passer les nouveaux sur Stancer';
  el('abo-bascule').disabled = false;
  const essais = (r.societes_test || []).map((id) => echapper(aboaSociete(id))).join(', ');
  el('abo-reglages').innerHTML = `Organisations en mode essai : <strong>${essais || 'aucune'}</strong> · TGC appliquée aux factures : <strong>${Number(r.taux_tgc).toLocaleString('fr-FR')} %</strong>`;
}

function aboaAfficher() {
  document.querySelectorAll('[data-abo-mode]').forEach((b) => {
    const choisi = b.dataset.aboMode === ABOA_MODE;
    b.className = `min-h-[44px] px-space-md rounded font-label-md text-label-md transition-colors ${choisi ? 'bg-primary-container text-on-primary' : 'text-on-surface hover:bg-surface-container'}`;
    b.setAttribute('aria-pressed', choisi ? 'true' : 'false');
  });
  el('abo-avertissement-essais').classList.toggle('hidden', ABOA_MODE !== 'test');

  const abonnements = ABOA.abonnements.filter((a) => a.mode === ABOA_MODE && a.statut !== 'en_attente');
  const enCours = abonnements.filter((a) => a.statut === 'actif' || a.statut === 'en_retard');
  const revenu = enCours.reduce((s, a) => s + a.mensuel_centimes, 0);
  const partants = enCours.filter((a) => a.resiliation_demandee_le).reduce((s, a) => s + a.mensuel_centimes, 0);
  const mois = ABOA.mois.filter((p) => p.mode === ABOA_MODE);
  const encaisse = mois.reduce((s, p) => s + p.montant_centimes, 0);
  const frais = mois.reduce((s, p) => s + (p.frais_centimes || 0), 0);
  const aTraiter = aboaATraiter(abonnements);

  el('abo-kpi-actifs').textContent = enCours.length;
  el('abo-kpi-revenu').textContent = aboaEuros(revenu);
  el('abo-kpi-revenu-detail').textContent = partants ? `dont ${aboaEuros(partants)} en cours de résiliation` : 'Mensualités des abonnements en cours';
  el('abo-kpi-encaisse').textContent = aboaEuros(encaisse);
  el('abo-kpi-encaisse-detail').textContent = frais ? `Frais Stancer : ${aboaEuros(frais)}` : `${mois.length} paiement${mois.length > 1 ? 's' : ''} réussi${mois.length > 1 ? 's' : ''}`;
  el('abo-kpi-traiter').textContent = aTraiter.length;
  el('abo-kpi-traiter-detail').textContent = aTraiter.length ? 'Détail ci-dessous' : 'Tout est en ordre';
  el('abo-kpi-traiter').classList.toggle('text-error', aTraiter.length > 0);
  el('abo-kpi-traiter').classList.toggle('text-on-surface', aTraiter.length === 0);

  el('abo-a-traiter').innerHTML = aTraiter.length
    ? aTraiter.map((x) => `<li class="p-space-md rounded-lg bg-surface-container-low flex gap-space-sm">
        <span class="material-symbols-outlined text-[20px] text-error">warning</span>
        <div class="min-w-0">
          <div class="font-label-md text-label-md text-on-surface">${echapper(aboaSociete(x.societe))} · ${x.titre}</div>
          <div class="font-body-sm text-body-sm text-on-surface-variant">${echapper(x.texte)}</div>
        </div></li>`).join('')
    : '<li class="p-space-md rounded-lg bg-surface-container-low font-body-sm text-body-sm text-on-surface-variant">Rien à traiter.</li>';

  const ordre = { en_retard: 0, actif: 1, suspendu: 2, resilie: 3 };
  const tries = [...abonnements].sort((x, y) => (ordre[x.statut] - ordre[y.statut]) || String(x.echeance).localeCompare(String(y.echeance)));
  el('abo-corps-abonnements').innerHTML = tries.length ? tries.map((a) => {
    const prochain = aboaProchain(a);
    const statut = a.resiliation_demandee_le && a.statut === 'actif'
      ? ['Résiliation demandée', 'bg-surface-container-high text-on-surface']
      : (ABOA_STATUTS[a.statut] || [echapper(a.statut), 'bg-surface-container text-on-surface']);
    const carte = a.carte_fin
      ? `${echapper(a.carte_marque || 'Carte')} ···· ${echapper(a.carte_fin)}<div class="text-on-surface-variant">${String(a.carte_mois || '').padStart(2, '0')}/${a.carte_annee || ''}</div>`
      : '—';
    const finie = a.statut === 'resilie' || a.statut === 'suspendu';
    return `<tr>
      <td class="py-3 px-space-md font-semibold text-on-surface">${echapper(aboaSociete(a.company_id))}</td>
      <td class="py-3 px-space-md whitespace-nowrap">${ABOA_OFFRES[a.offre] || echapper(a.offre)}<div class="text-on-surface-variant">${a.machines_facturees} machine${a.machines_facturees > 1 ? 's' : ''}</div></td>
      <td class="py-3 px-space-md text-right whitespace-nowrap">${aboaEuros(a.mensuel_centimes)}</td>
      <td class="py-3 px-space-md text-right whitespace-nowrap">${prochain === null ? '—' : aboaEuros(prochain)}</td>
      <td class="py-3 px-space-md">${aboaPastille(statut)}</td>
      <td class="py-3 px-space-md whitespace-nowrap">${finie ? '—' : aboaJour(a.echeance)}${aboaOubliee(a) ? '<div class="text-error font-semibold">à vérifier</div>' : ''}</td>
      <td class="py-3 px-space-md whitespace-nowrap">${carte}</td>
    </tr>`;
  }).join('') : '<tr><td colspan="7" class="py-6 px-space-md text-center text-on-surface-variant">Aucun abonnement.</td></tr>';

  const paiements = ABOA.paiements.filter((p) => p.mode === ABOA_MODE);
  el('abo-corps-paiements').innerHTML = paiements.length ? paiements.map((p) => {
    const resultat = ABOA_RESULTATS[p.statut] || [echapper(p.statut), 'bg-surface-container text-on-surface'];
    return `<tr>
      <td class="py-3 px-space-md whitespace-nowrap">${aboaMoment(p.created_at)}</td>
      <td class="py-3 px-space-md font-semibold text-on-surface">${echapper(aboaSociete(p.company_id))}</td>
      <td class="py-3 px-space-md">${ABOA_MOTIFS[p.motif] || echapper(p.motif)}</td>
      <td class="py-3 px-space-md text-right whitespace-nowrap">${aboaEuros(p.montant_centimes)}</td>
      <td class="py-3 px-space-md whitespace-nowrap">${aboaPastille(resultat)}${p.statut === 'refuse' && p.code_reponse ? ` <span class="text-on-surface-variant">code ${echapper(p.code_reponse)}</span>` : ''}</td>
      <td class="py-3 px-space-md whitespace-nowrap">${echapper(ABOA.numeros.get(p.id) || '—')}</td>
    </tr>`;
  }).join('') : '<tr><td colspan="6" class="py-6 px-space-md text-center text-on-surface-variant">Aucun paiement.</td></tr>';
}

function aboaErreur(message) {
  el('abo-erreur').textContent = message;
  el('abo-erreur').classList.toggle('hidden', !message);
  el('abo-contenu').classList.toggle('hidden', !!message);
}

// ── Chargement ────────────────────────────────────────────────────────────────
async function chargerAbonnements() {
  const aujourdhui = aboaAujourdhui();
  const debutMois = `${aujourdhui.slice(0, 7)}-01T00:00:00+11:00`;
  const depuis = new Date(Date.now() - 90 * 86400000).toISOString();
  const reponses = await Promise.all([
    sb.from('reglages_paiement').select('nouveaux_abonnements,societes_test,taux_tgc').maybeSingle(),
    sb.from('abonnements').select('id,company_id,mode,offre,statut,echeance,mensuel_centimes,machines_facturees,resiliation_demandee_le,lien_le,rappel1_le,rappel2_le,carte_marque,carte_fin,carte_mois,carte_annee').order('created_at', { ascending: false }),
    sb.from('paiements').select('id,company_id,mode,motif,montant_centimes,statut,code_reponse,created_at').order('created_at', { ascending: false }).limit(50),
    sb.from('paiements').select('mode,montant_centimes,frais_centimes').eq('statut', 'reussi').gte('created_at', debutMois),
    sb.from('ajustements').select('abonnement_id,centimes').is('consomme_le', null),
    sb.from('abonnement_journal').select('abonnement_id,company_id,quoi,detail,created_at').in('quoi', ABOA_ALERTES).gte('created_at', depuis).order('created_at', { ascending: false }),
  ]);
  const erreur = reponses.find((r) => r.error);
  if (erreur) return aboaErreur('Lecture impossible : ' + erreur.error.message);
  const [reglages, abonnements, paiements, mois, ajustements, alertes] = reponses.map((r) => r.data);
  // Sans la double authentification, la sécurité par ligne renvoie des listes vides, sans erreur.
  if (!reglages) return aboaErreur('Aucune donnée lisible. Reconnectez-vous avec le code de double authentification, puis rouvrez cette page.');

  const idsSocietes = [...new Set([...abonnements, ...paiements, ...alertes].map((x) => x.company_id).concat(reglages.societes_test || []).filter(Boolean))];
  const idsPaiements = paiements.map((p) => p.id);
  const [societes, factures] = await Promise.all([
    idsSocietes.length ? sb.from('companies').select('id,name').in('id', idsSocietes) : { data: [] },
    idsPaiements.length ? sb.from('factures').select('numero,paiement_id').in('paiement_id', idsPaiements) : { data: [] },
  ]);

  ABOA = {
    reglages, abonnements, paiements, mois, ajustements, alertes,
    noms: new Map((societes.data || []).map((s) => [s.id, s.name])),
    numeros: new Map((factures.data || []).map((f) => [f.paiement_id, f.numero])),
  };
  if (!ABOA_MODE) ABOA_MODE = abonnements.some((a) => a.mode === 'live' && a.statut !== 'en_attente') ? 'live' : 'test';
  aboaErreur('');
  aboaAfficherInterrupteur();
  aboaAfficher();
}

// ── L'interrupteur ────────────────────────────────────────────────────────────
async function aboaBasculer() {
  if (!ABOA) return;
  const vers = ABOA.reglages.nouveaux_abonnements === 'stancer' ? 'stripe' : 'stancer';
  const question = vers === 'stancer'
    ? [
      'Passer les NOUVEAUX abonnés sur Stancer ? Il s’agit d’argent réel.',
      '',
      'À avoir vérifié avant :',
      '• la réponse de Stancer (carte refusée, enregistrement de la carte) ;',
      '• le taux de TGC ;',
      '• les CGU et la politique de confidentialité à jour ;',
      '• un parcours complet réussi en mode essai ;',
      '• la clé réelle STANCER_CLE enregistrée dans les secrets Supabase.',
      '',
      'Les abonnés Stripe actuels restent chez Stripe.',
    ].join(String.fromCharCode(10))
    : 'Revenir à Stripe pour les nouveaux abonnés ? Les abonnements Stancer déjà ouverts continuent d’être prélevés.';
  if (!window.confirm(question)) return;
  const bouton = el('abo-bascule');
  bouton.disabled = true;
  const { error } = await sb.rpc('admin_definir_prestataire', { p_prestataire: vers });
  bouton.disabled = false;
  if (error) {
    window.alert(error.code === 'PGRST202'
      ? 'La fonction d’interrupteur n’est pas encore installée dans la base (migrations/admin-abonnements.sql).'
      : 'Échec : ' + error.message);
    return;
  }
  chargerAbonnements();
}

// ── Export pour la comptabilité ───────────────────────────────────────────────
// Toutes les factures du mode affiché, avec les frais Stancer. Le fichier s'importe dans SAMPORIA Compta
// (page Factures, « Ventes KALEA »), qui refuse d'enregistrer les factures d'essai.
async function aboaExporter() {
  if (!ABOA) return;
  const mode = ABOA_MODE;
  const bouton = el('abo-export');
  const note = el('abo-export-note');
  bouton.disabled = true;
  const lignes = [];
  for (let debut = 0; ; debut += 1000) {
    const { data, error } = await sb.from('factures')
      .select('numero,date_emission,client,lignes,total_ttc_centimes,taux_tgc,tgc_centimes,paiements(frais_centimes)')
      .eq('mode', mode).order('numero').range(debut, debut + 999);
    if (error) {
      bouton.disabled = false;
      note.textContent = 'Export impossible : ' + error.message;
      return;
    }
    lignes.push(...data);
    if (data.length < 1000) break;
  }
  bouton.disabled = false;
  if (!lignes.length) {
    note.textContent = mode === 'live' ? 'Aucune facture réelle à exporter pour le moment.' : 'Aucune facture d’essai à exporter.';
    return;
  }
  const contenu = {
    format: 'kalea-ventes',
    version: 1,
    mode,
    exporte_le: new Date().toISOString(),
    factures: lignes.map((f) => {
      const paiement = Array.isArray(f.paiements) ? f.paiements[0] : f.paiements;
      return {
        numero: f.numero,
        date: f.date_emission,
        client: f.client,
        lignes: f.lignes,
        total_ttc_centimes: f.total_ttc_centimes,
        taux_tgc: Number(f.taux_tgc),
        tgc_centimes: f.tgc_centimes,
        frais_centimes: paiement && paiement.frais_centimes !== null ? paiement.frais_centimes : null,
      };
    }),
  };
  const lien = document.createElement('a');
  lien.href = URL.createObjectURL(new Blob([JSON.stringify(contenu, null, 1)], { type: 'application/json' }));
  lien.download = `kalea-${mode === 'live' ? 'ventes' : 'essais'}-${aboaAujourdhui()}.json`;
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(lien.href), 10000);
  note.textContent = `${lignes.length} facture${lignes.length > 1 ? 's exportées' : ' exportée'} : ${lien.download}`;
}

el('abo-rafraichir').addEventListener('click', chargerAbonnements);
el('abo-bascule').addEventListener('click', aboaBasculer);
el('abo-export').addEventListener('click', aboaExporter);
document.querySelectorAll('[data-abo-mode]').forEach((b) => b.addEventListener('click', () => {
  if (!ABOA) return;
  ABOA_MODE = b.dataset.aboMode;
  el('abo-export-note').textContent = '';
  aboaAfficher();
}));
