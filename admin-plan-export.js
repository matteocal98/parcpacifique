/* KALEA — console d'administration : « Plans à exporter ».
   Lit un manuel (PDF ou photos) avec la fonction d'analyse existante (extract-maintenance-plan), laisse relire et corriger le résultat,
   puis produit un fichier CSV que le client importe dans SON logiciel de maintenance. Rien n'est enregistré en base ni conservé.
   La partie « fichier » (planVersCsv…) est pure : elle est testée dans kalea-serveur/tests/plan-export.test.mjs. */
(function () {
'use strict';

const NATURES = { periodique: 'Périodique', conditionnelle: 'Sur condition', a_choisir: 'À choisir' };
const UNITES = ['heures', 'km', 'jours', 'semaines', 'mois', 'ans'];
const COLONNES = ['Client', 'Machine', 'Marque', 'Modèle', 'Numéro de série', 'N°', 'Opération', 'Type de fréquence', 'Intervalle', 'Unité',
  'Fréquence (texte du manuel)', 'Produit ou spécification', 'Quantité', 'Remarque'];

// Une tâche rendue par l'analyse → une ligne modifiable à l'écran.
function lignesDepuisAnalyse(items) {
  return (Array.isArray(items) ? items : []).map((brut) => {
    const it = typeof brut === 'string' ? { label: brut } : (brut || {});
    const f = it.frequence || {};
    const nature = NATURES[f.nature] ? f.nature : '';
    const periodique = nature === 'periodique';
    return {
      operation: String(it.label || ''),
      nature,
      intervalle: periodique && Number(f.interval) > 0 ? String(f.interval) : '',
      unite: periodique && UNITES.includes(f.unite) ? f.unite : '',
      frequence: String(it.frequency || ''),
      produit: String(it.spec || ''),
      quantite: String(it.qty || ''),
      remarque: String(it.note || ''),
    };
  });
}

// Une cellule CSV : sur une ligne, protégée contre les formules de tableur, entre guillemets si besoin.
function celluleCsv(valeur) {
  let s = String(valeur == null ? '' : valeur).replace(/\s*[\r\n]+\s*/g, ' ').trim();
  if (/^[=@\t]/.test(s) || /^[+-](?![\d\s.,])/.test(s)) s = "'" + s;
  return /[;"]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

// Une ligne du fichier par opération ; les renseignements de la machine sont répétés (un import n'a pas d'en-tête de fiche).
// Séparateur « ; » et marque d'ordre des octets : Excel en français ouvre le fichier avec les accents et les colonnes.
function planVersCsv(infos, lignes) {
  const i = infos || {};
  const utiles = (lignes || []).filter((l) => String(l.operation || '').trim());
  const corps = utiles.map((l, n) => [i.client, i.machine, i.marque, i.modele, i.serie, n + 1, l.operation, NATURES[l.nature] || '',
    l.nature === 'periodique' ? l.intervalle : '', l.nature === 'periodique' ? l.unite : '', l.frequence, l.produit, l.quantite, l.remarque]);
  return '﻿' + [COLONNES, ...corps].map((r) => r.map(celluleCsv).join(';')).join('\r\n') + '\r\n';
}

// Lignes périodiques sans intervalle ou sans unité : à compléter avant de livrer.
function lignesIncompletes(lignes) {
  return (lignes || []).map((l, n) => ({ l, n: n + 1 }))
    .filter(({ l }) => String(l.operation || '').trim() && l.nature === 'periodique' && (!(Number(String(l.intervalle).replace(',', '.')) > 0) || !l.unite))
    .map(({ n }) => n);
}

function nomFichier(infos, date) {
  const net = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const morceaux = [infos && infos.client, infos && (infos.machine || [infos.marque, infos.modele].filter(Boolean).join(' '))].map(net).filter(Boolean);
  // Date de l'ordinateur, pas la date universelle : à Nouméa, celle-ci donne la veille jusqu'à 11 h.
  const d = date || new Date();
  const jour = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((v) => String(v).padStart(2, '0')).join('-');
  return ['plan-entretien', ...morceaux, jour].join('_') + '.csv';
}

// Le serveur ne renvoie rien avant la fin : l'avancement suit la durée habituelle (mesures du 30/11/2026), sans jamais
// atteindre 100 %. Même règle que la barre de l'application (app-11).
function dureeEstimee({ photos = 0, octets = 0 } = {}) {
  if (photos > 0) return Math.round(20 + 2 * photos);
  return Math.round(Math.min(100, 40 + 2.5 * (octets / (1024 * 1024))));
}

function avancement(ecoulees, estimees) {
  const part = ecoulees < estimees ? 0.9 * (ecoulees / estimees) : 0.9 + 0.08 * (1 - Math.exp(-(ecoulees - estimees) / 40));
  const pourcent = Math.max(0, Math.min(98, Math.floor(part * 100)));
  const suite = estimees - ecoulees > 3 ? `environ ${Math.ceil((estimees - ecoulees) / 5) * 5} secondes restantes`
    : ecoulees - estimees > 30 ? 'plus long que d\'habitude, patientez encore…' : 'encore quelques instants…';
  return { pourcent, texte: `${pourcent} % — ${suite}` };
}

const API = { dureeEstimee, avancement, lignesDepuisAnalyse, celluleCsv, planVersCsv, lignesIncompletes, nomFichier, COLONNES };
if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }

// ── Écran ────────────────────────────────────────────────────────────────────
const $ = (id) => document.getElementById(id);
const PDF_DIRECT_MAX = 7 * 1024 * 1024;   // au-delà, le PDF part en octets bruts (comme dans l'application)
const PDF_MAX = 30 * 1024 * 1024;
const PAGES_MAX = 6;
const CHAMP = 'w-full h-10 px-space-sm rounded bg-surface-container-low text-on-surface font-body-sm text-body-sm';
let lignes = [];

const dire = (texte, erreur) => {
  const z = $('pex-etat');
  z.textContent = texte || '';
  z.classList.toggle('text-error', !!erreur);
};

const infos = () => ({
  client: $('pex-client').value.trim(), machine: $('pex-machine').value.trim(), marque: $('pex-marque').value.trim(),
  modele: $('pex-modele').value.trim(), serie: $('pex-serie').value.trim(),
});

const lireBase64 = (blob) => new Promise((ok, ko) => {
  const r = new FileReader();
  r.onload = () => ok(String(r.result).split(',')[1] || '');
  r.onerror = () => ko(new Error('Lecture du fichier impossible.'));
  r.readAsDataURL(blob);
});

// Photo réduite à 1 600 px : suffisant pour lire un tableau, bien plus léger à envoyer.
async function reduirePhoto(fichier) {
  const image = await createImageBitmap(fichier);
  const echelle = Math.min(1, 1600 / Math.max(image.width, image.height));
  const toile = document.createElement('canvas');
  toile.width = Math.round(image.width * echelle);
  toile.height = Math.round(image.height * echelle);
  toile.getContext('2d').drawImage(image, 0, 0, toile.width, toile.height);
  const blob = await new Promise((ok) => toile.toBlob(ok, 'image/jpeg', 0.85));
  return { mimeType: 'image/jpeg', data: await lireBase64(blob) };
}

// Lance la barre et rend la fonction qui l'arrête.
function suivre(fichiers) {
  const pdf = fichiers.find((f) => f.type === 'application/pdf');
  const estimees = dureeEstimee(pdf ? { octets: pdf.size } : { photos: fichiers.length });
  const depart = Date.now();
  const dessiner = () => {
    const a = avancement((Date.now() - depart) / 1000, estimees);
    $('pex-barre').value = a.pourcent;
    $('pex-reste').textContent = a.texte;
  };
  dessiner();
  $('pex-avancement').classList.remove('hidden');
  const minuteur = setInterval(dessiner, 500);
  return () => { clearInterval(minuteur); $('pex-avancement').classList.add('hidden'); };
}

async function analyser(fichiers, compteur) {
  const contexte = { trackingMode: compteur > 0 ? 'hours' : 'days', currentHours: compteur > 0 ? compteur : null, serviceDate: null };
  const pdf = fichiers.find((f) => f.type === 'application/pdf');
  if (pdf) {
    if (fichiers.length > 1) throw new Error('Choisissez UN seul PDF, ou des photos, mais pas les deux.');
    if (pdf.size > PDF_MAX) throw new Error('PDF trop volumineux : 30 Mo maximum. Gardez les pages d\'entretien.');
    if (pdf.size > PDF_DIRECT_MAX) {
      const { data: { session } } = await sb.auth.getSession();
      if (!session) throw new Error('Session expirée : reconnectez-vous.');
      const reponse = await fetch(`${SUPABASE_URL}/functions/v1/extract-maintenance-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/pdf', apikey: SUPABASE_KEY, Authorization: `Bearer ${session.access_token}`, 'x-keeva-contexte': encodeURIComponent(JSON.stringify(contexte)) },
        body: pdf,
      });
      const donnees = await reponse.json().catch(() => ({}));
      if (!reponse.ok || donnees.error) throw new Error(donnees.error || `Analyse refusée (${reponse.status}).`);
      return donnees;
    }
    return appeler({ fileBase64: await lireBase64(pdf), mimeType: 'application/pdf', ...contexte });
  }
  if (fichiers.length > PAGES_MAX) throw new Error(`${PAGES_MAX} photos au maximum par analyse.`);
  const pages = [];
  for (const f of fichiers) pages.push(await reduirePhoto(f));
  return appeler({ pages, ...contexte });
}

async function appeler(corps) {
  const { data, error } = await sb.functions.invoke('extract-maintenance-plan', { body: corps });
  if (error) {
    let detail = null;
    try { detail = await error.context.json(); } catch (_) { /* réponse sans détail */ }
    throw new Error((detail && detail.error) || error.message || 'Analyse impossible.');
  }
  if (!data || data.error) throw new Error((data && data.error) || 'Réponse vide.');
  return data;
}

function ligneHtml(l, n) {
  const option = (v, t, choisi) => `<option value="${v}"${v === choisi ? ' selected' : ''}>${t}</option>`;
  const saisie = (cle, large) => `<td class="p-1" style="min-width:${large}"><input data-cle="${cle}" value="${echapper(l[cle])}" class="${CHAMP}"></td>`;
  return `<tr data-n="${n}">
    <td class="p-1 font-code-sm text-code-sm text-outline">${n + 1}</td>
    ${saisie('operation', '14rem')}
    <td class="p-1" style="min-width:9rem"><select data-cle="nature" class="${CHAMP}">${option('', '—', l.nature)}${Object.entries(NATURES).map(([v, t]) => option(v, t, l.nature)).join('')}</select></td>
    ${saisie('intervalle', '6rem')}
    <td class="p-1" style="min-width:8rem"><select data-cle="unite" class="${CHAMP}">${option('', '—', l.unite)}${UNITES.map((u) => option(u, u, l.unite)).join('')}</select></td>
    ${saisie('frequence', '16rem')}${saisie('produit', '12rem')}${saisie('quantite', '7rem')}${saisie('remarque', '16rem')}
    <td class="p-1"><button type="button" data-retirer class="h-10 px-space-sm rounded text-error hover:bg-surface-container" aria-label="Retirer la ligne ${n + 1}">Retirer</button></td>
  </tr>`;
}

function afficher() {
  $('pex-resultat').classList.toggle('hidden', !lignes.length);
  $('pex-corps').innerHTML = lignes.map(ligneHtml).join('');
  majBouton();
}

function majBouton() {
  const incompletes = lignesIncompletes(lignes);
  $('pex-manques').textContent = incompletes.length ? `À compléter avant de livrer (intervalle ou unité manquant) : ligne(s) ${incompletes.join(', ')}.` : '';
  $('pex-telecharger').disabled = !($('pex-relu').checked && lignes.some((l) => l.operation.trim()) && !incompletes.length);
}

// Toute modification annule la case « relu » : on certifie ce qui part, pas une version précédente.
function modifie() { $('pex-relu').checked = false; majBouton(); }

function brancher() {
  if (!$('vue-plans')) return;
  $('pex-analyser').addEventListener('click', async () => {
    const fichiers = [...$('pex-fichiers').files];
    if (!fichiers.length) { dire('Choisissez d\'abord un manuel (PDF) ou des photos des pages d\'entretien.', true); return; }
    const bouton = $('pex-analyser');
    bouton.disabled = true;
    dire('Analyse en cours : ne fermez pas cette page.');
    const arreter = suivre(fichiers);
    try {
      const donnees = await analyser(fichiers, Number(String($('pex-compteur').value).replace(',', '.')) || 0);
      lignes = lignesDepuisAnalyse(donnees.items);
      $('pex-relu').checked = false;
      $('pex-notes').textContent = donnees.notes || '';
      $('pex-notes').classList.toggle('hidden', !donnees.notes);
      afficher();
      const reste = donnees.quota_restant == null ? '' : ` Analyses restantes ce mois-ci sur votre compte : ${donnees.quota_restant}.`;
      dire((lignes.length ? `${lignes.length} opération(s) trouvée(s). Comparez-les au manuel avant d'exporter.` : 'Aucune opération lisible dans ce document.') + reste, !lignes.length);
    } catch (err) {
      dire(err.message || 'Analyse impossible.', true);
    } finally {
      arreter();
      bouton.disabled = false;
    }
  });
  const surSaisie = (ev) => {
    const cle = ev.target.dataset.cle;
    const tr = ev.target.closest('tr[data-n]');
    if (!cle || !tr) return;
    lignes[Number(tr.dataset.n)][cle] = ev.target.value;
    modifie();
  };
  $('pex-corps').addEventListener('input', surSaisie);
  $('pex-corps').addEventListener('change', surSaisie);
  $('pex-corps').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-retirer]');
    if (!b) return;
    lignes.splice(Number(b.closest('tr').dataset.n), 1);
    modifie();
    afficher();
  });
  $('pex-ajouter').addEventListener('click', () => {
    lignes.push({ operation: '', nature: 'periodique', intervalle: '', unite: '', frequence: '', produit: '', quantite: '', remarque: '' });
    modifie();
    afficher();
  });
  $('pex-relu').addEventListener('change', majBouton);
  $('pex-telecharger').addEventListener('click', () => {
    const lien = document.createElement('a');
    lien.href = URL.createObjectURL(new Blob([planVersCsv(infos(), lignes)], { type: 'text/csv;charset=utf-8' }));
    lien.download = nomFichier(infos());
    document.body.appendChild(lien);
    lien.click();
    lien.remove();
    setTimeout(() => URL.revokeObjectURL(lien.href), 10000);
    dire('Fichier téléchargé. Envoyez-le au client en lui rappelant de le valider avec son mécanicien.');
  });
}

window.exportPlan = API;
brancher();
})();
