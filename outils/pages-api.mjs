// Page publique « API KALEA » (documentation), en français ET en anglais.
// Source du texte : communication/api-documentation-brouillon-2026-12.md (adresses, paramètres, formes de réponse et codes d'erreur
// vérifiés en réel le 2026-12-17 sur la société de démonstration ; exemple Python exécuté tel quel).
// Mise en page : outils/generer-pages-publiques.mjs (la page est dans PAGES avec doc: true, donc absente des listes « À lire aussi »).
//
// EXEMPLE EXCEL / POWER QUERY : écrit mais NON ESSAYÉ (pas d'Excel sur le poste de développement). Il n'est donc PAS publié.
// Pour le publier : l'essayer avec une vraie clé, puis passer EXCEL_TESTE à true.
export const EXCEL_TESTE = false;

const BASE = 'https://tiayvmnodsbygmuemeuy.supabase.co/functions/v1/kalea-api/v1';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// mini-balisage : `code` et **gras** ; tout le reste est échappé
const t = (s) => esc(s)
  .replace(/`([^`]+)`/g, '<code class="rounded bg-slate-100 px-1.5 py-0.5 text-[0.85em] text-brand-ink">$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
const p = (s) => `<p class="mt-3 text-slate-600 leading-relaxed">${t(s)}</p>`;
const ul = (items) => `<ul class="mt-4 space-y-2 text-slate-600 leading-relaxed list-disc pl-5 marker:text-brand-teal">${items.map((i) => `<li>${t(i)}</li>`).join('')}</ul>`;
const ol = (items) => `<ol class="mt-4 space-y-2 text-slate-600 leading-relaxed list-decimal pl-5 marker:font-bold marker:text-brand-teal">${items.map((i) => `<li>${t(i)}</li>`).join('')}</ol>`;
const code = (txt) => `<pre class="mt-4 overflow-x-auto rounded-xl bg-brand-ink p-4 text-xs sm:text-sm leading-relaxed text-slate-100" data-sans-traduction><code>${esc(txt)}</code></pre>`;
const alerte = (s) => `<div class="mt-4 rounded-xl border border-brand-amber/40 bg-brand-amber/10 p-4 text-slate-700 leading-relaxed">${t(s)}</div>`;
const table = (entetes, lignes) => `<div class="mt-4 overflow-x-auto"><table class="w-full min-w-[34rem] border-collapse text-left text-sm text-slate-600">
<thead><tr>${entetes.map((h) => `<th class="border-b border-brand-borderMuted px-3 py-2 font-semibold text-brand-ink">${t(h)}</th>`).join('')}</tr></thead>
<tbody>${lignes.map((l) => `<tr class="align-top">${l.map((c) => `<td class="border-b border-brand-borderMuted px-3 py-2">${t(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const PYTHON = (lg) => `import os
import time
import requests

BASE = os.environ["KALEA_API_URL"]   # ${lg === 'fr' ? 'ex.' : 'e.g.'} ${BASE}
CLE = os.environ["KALEA_API_KEY"]    # ${lg === 'fr' ? 'votre clé « kla_… » (jamais écrite dans le code)' : 'your "kla_…" key (never written in the code)'}


def lire(adresse, **parametres):
    """${lg === 'fr' ? "Lit TOUTES les pages d'une adresse et renvoie la liste complète des lignes." : 'Reads ALL the pages of an address and returns the full list of rows.'}"""
    lignes, decalage = [], 0
    while decalage is not None:
        reponse = requests.get(
            BASE + adresse,
            headers={"Authorization": f"Bearer {CLE}"},
            params={**parametres, "limite": 200, "decalage": decalage},
            timeout=30,
        )
        if reponse.status_code == 429:                      # ${lg === 'fr' ? 'limite de 60 appels par minute' : 'limit of 60 calls per minute'}
            time.sleep(int(reponse.headers.get("Retry-After", "60")))
            continue
        reponse.raise_for_status()
        page = reponse.json()
        lignes += page["donnees"]
        decalage = page["pagination"]["suivant"]            # ${lg === 'fr' ? 'None après la dernière page' : 'None after the last page'}
    return lignes


machines = lire("/machines")
${lg === 'fr' ? 'a_reapprovisionner' : 'to_reorder'} = lire("/stock", sous_seuil=1)
${lg === 'fr' ? 'ordres' : 'open_orders'} = lire("/ordres-travail", statut="a_faire")`;

const POWER_QUERY = (lg) => `let
    Base = "${BASE}",
    Cle = "kla_${lg === 'fr' ? 'VOTRE_CLE' : 'YOUR_KEY'}",
    Lire = (adresse as text, decalage as number) =>
        Json.Document(Web.Contents(Base, [
            RelativePath = adresse,
            Headers = [Authorization = "Bearer " & Cle],
            Query = [limite = "200", decalage = Text.From(decalage)]
        ])),
    Pages = List.Generate(
        () => Lire("machines", 0),
        each _ <> null,
        each if [pagination][suivant] = null then null else Lire("machines", [pagination][suivant]),
        each [donnees]
    ),
    Lignes = List.Combine(Pages),
    Resultat = Table.FromRecords(Lignes)
in
    Resultat`;

const ERREUR = (lg) => `{ "erreur": { "code": "cle_invalide", "message": "Clé d'API invalide ou révoquée.", "message_en": "Invalid or revoked API key." } }`;

// ───────────────────────────── FRANÇAIS
const SECTIONS_FR = () => [
  { h2: '1. Créer une clé', html: [
    ol(['Dans KALEA, ouvrez **Compte**, puis la rubrique **API pour vos outils**.',
      'Touchez **Créer une clé**, donnez-lui un nom qui rappelle son usage (par exemple « Tableau de bord de la direction »).',
      'La clé s\'affiche **une seule fois**. Copiez-la tout de suite et rangez-la dans un endroit sûr : KALEA n\'en garde pas le texte et ne pourra pas vous la redonner. Si vous la perdez, révoquez-la et créez-en une autre.']),
    p('Une clé commence par `kla_`. Vous pouvez avoir **cinq clés actives** au plus (une par outil, c\'est le plus simple à suivre). Chaque clé indique sa dernière utilisation, et la rubrique **Derniers appels** montre ce qui a été demandé et quand.'),
    alerte('**Une clé donne l\'accès d\'un administrateur** à la lecture de vos données, **montants compris** (prix d\'achat, coûts, bons de commande). Ne la partagez pas, ne la collez pas dans un document partagé, un e-mail ou un dépôt de code. Au moindre doute, **révoquez-la** : elle cesse de fonctionner immédiatement.'),
  ].join('\n') },
  { h2: '2. Faire un premier appel', html: [
    p('Remplacez `kla_VOTRE_CLE` par votre clé :'),
    code(`curl -H "Authorization: Bearer kla_VOTRE_CLE" \\\n  "${BASE}/societe"`),
    p('Réponse :'),
    code('{ "donnees": { "id": "3631dbcd-…", "nom": "Ma société", "devise": "EUR", "pays": "NC", "offre": "enterprise" } }'),
  ].join('\n') },
  { h2: '3. S\'identifier', html: [
    p('La clé se place **dans un en-tête**, jamais dans l\'adresse :'),
    ul(['`Authorization: Bearer kla_…` (recommandé), ou', '`X-API-Key: kla_…`']),
    p('Une clé placée dans l\'adresse est refusée : les adresses finissent dans des journaux de serveurs et de navigateurs.'),
  ].join('\n') },
  { h2: '4. Les adresses', html: [
    p(`Adresse de base : \`${BASE}\` (affichée aussi dans **Compte → API pour vos outils → Comment s'en servir**). Seule la méthode **GET** est permise.`),
    table(['Adresse', 'Ce qu\'elle renvoie', 'Paramètres facultatifs'], [
      ['`/`', 'La liste de ces adresses', '—'],
      ['`/societe`', 'Votre société : nom, devise, pays, offre', '—'],
      ['`/machines`', 'Le parc : compteurs, prix d\'achat, valeur de revente estimée…', '`limite`, `decalage`'],
      ['`/echeances`', 'Entretiens en retard ou à venir', '`jours` (0 à 365, 30 par défaut), `limite`, `decalage`'],
      ['`/interventions`', 'L\'historique, avec coûts des pièces et de la main-d\'œuvre', '`machine` (identifiant), `limite`, `decalage`'],
      ['`/machines/{id}/cout`', 'Le coût d\'une machine sur 12 mois', '—'],
      ['`/alertes-usage`', 'Relevés de compteur oubliés et rythme d\'usage accéléré', '`limite`, `decalage`'],
      ['`/stock`', 'Le stock par pièce et par magasin, avec coûts et valeur', '`sous_seuil` (1 = seulement ce qui est à réapprovisionner), `limite`, `decalage`'],
      ['`/ordres-travail`', 'Les ordres de travail', '`statut` (`a_faire`, `en_cours`, `termine`, `valide`, `annule`), `machine`, `limite`, `decalage`'],
      ['`/bons-commande`', 'Les bons de commande, avec leurs lignes, leurs montants et leur devise', '`statut` (`brouillon`, `envoyee`, `partielle`, `recue`, `annulee`), `limite`, `decalage`'],
    ]),
    p('Vous ne choisissez jamais la société dans la requête : elle est fixée par la clé. Un paramètre `societe` ajouté à l\'adresse est ignoré.'),
  ].join('\n') },
  { h2: '5. Les listes : pagination', html: [
    p('Les adresses qui renvoient une liste donnent **100 lignes** par défaut, **200 au plus** (`limite`). Pour lire la suite, utilisez `decalage`.'),
    code('{\n  "donnees": [ { "id": "…", "nom": "Camion benne 8x4", "…": "…" } ],\n  "pagination": { "total": 6, "limite": 1, "decalage": 0, "suivant": 1 }\n}'),
    p('`total` est le nombre total de lignes, `suivant` est le `decalage` à demander pour la page suivante (`null` quand il n\'y en a plus).'),
  ].join('\n') },
  { h2: '6. Les champs', html: [
    p('Les montants sont dans la devise indiquée (celle de la société ; pour les bons de commande, celle du bon). Les dates sont au format `AAAA-MM-JJ`, les dates avec heure au format ISO 8601 (UTC). Un champ non renseigné vaut `null`. De nouveaux champs pourront être ajoutés : votre outil doit ignorer ceux qu\'il ne connaît pas.'),
    ul([
      '**machines** : `id`, `nom`, `marque_modele`, `numero_serie`, `immatriculation`, `annee_modele`, `statut`, `archivee`, `compteur`, `unite` (`hours` ou `km`), `compteur_2`, `unite_2`, `date_mise_en_service`, `prix_achat`, `date_achat`, `valeur_revente_estimee`, `reference_externe`, `cree_le`',
      '**echeances** : `plan_id`, `machine_id`, `machine`, `mode` (`hours`, `km` ou `days`), `echeance_date`, `echeance_compteur`, `compteur`, `unite`, `reste`, `en_retard`, `taches`',
      '**interventions** : `id`, `machine_id`, `machine`, `date_intervention`, `compteur`, `compteur_2`, `type`, `composant`, `gravite`, `en_retard`, `description`, `travaux` (liste), `cout_pieces`, `cout_main_oeuvre`, `heures_main_oeuvre`',
      '**machines/{id}/cout** : `machine_id`, `machine`, `interventions`, `cout_pieces`, `cout_main_oeuvre`, `cout_total`, `prix_achat`',
      '**alertes-usage** : `machine_id`, `machine`, `compteur_numero`, `type` (`releve_oublie`…), `detail`',
      '**stock** : `piece_id`, `reference`, `designation`, `unite`, `ean`, `fournisseur`, `magasin`, `emplacement`, `statut`, `quantite`, `seuil`, `sous_le_seuil`, `cout_moyen_unitaire`, `valeur`, `prix_catalogue`, `dernier_inventaire`, `modifie_le`',
      '**ordres-travail** : `id`, `numero`, `machine_id`, `machine`, `titre`, `description`, `source`, `priorite`, `statut`, `assigne_a` (nom), `echeance`, `duree_estimee_h`, `travaux` (liste), `note_statut`, `cree_le`, `demarre_le`, `termine_le`, `valide_le`, `annule_le`',
      '**bons-commande** : `id`, `numero`, `reference`, `fournisseur` (nom), `statut`, `devise`, `total_estime` (dans la devise du bon), `total_estime_devise_societe`, `livraison_souhaitee`, `note`, `note_cloture`, `cree_le`, `envoye_le`, `cloture_le`, `lignes` (liste : `reference`, `designation`, `conditionnement`, `quantite_commandee`, `quantite_recue`, `prix_unitaire`)',
    ]),
    p('**Ce que l\'API ne renvoie jamais** : coordonnées bancaires, fiches détaillées des fournisseurs (téléphones, e-mails), identifiants de connexion, photos, positions GPS.'),
  ].join('\n') },
  { h2: '7. Limites et erreurs', html: [
    p('**60 appels par minute et par clé.** Au-delà, l\'API répond 429 avec l\'en-tête `Retry-After` (en secondes) : attendez, puis recommencez.'),
    p('Chaque erreur a la même forme, en français et en anglais :'),
    code(ERREUR('fr')),
    table(['Code HTTP', '`code`', 'Signification'], [
      ['400', '`parametre_invalide`', 'Un paramètre est incorrect (le message dit lequel)'],
      ['401', '`cle_invalide`', 'Clé absente, mal écrite, inconnue ou révoquée (même message pour ces cas)'],
      ['403', '`offre_insuffisante`', 'La société n\'est plus en offre Enterprise'],
      ['404', '`adresse_inconnue` / `introuvable`', 'Adresse inconnue, ou élément inexistant dans votre société'],
      ['405', '`methode_non_permise`', 'Autre méthode que GET : l\'API est en lecture seule'],
      ['429', '`limite_atteinte`', 'Plus de 60 appels dans la minute'],
      ['500', '`erreur_interne`', 'Problème de notre côté : réessayez plus tard'],
      ['503', '`service_suspendu`', 'API suspendue temporairement'],
    ]),
  ].join('\n') },
  { h2: '8. Exemples', html: [
    p('**curl : le stock à réapprovisionner**'),
    code(`curl -H "Authorization: Bearer kla_VOTRE_CLE" \\\n  "${BASE}/stock?sous_seuil=1"`),
    p('**Python : lire toutes les pages** (nécessite `pip install requests`). La clé est lue dans une variable d\'environnement, jamais écrite dans le code.'),
    code(PYTHON('fr')),
    ...(EXCEL_TESTE ? [
      p('**Excel ou Power BI : Power Query.** Dans Excel : **Données → Obtenir des données → À partir d\'autres sources → Requête vide**, ouvrez l\'**éditeur avancé**, collez ceci, puis **Fermer et charger**. Si Excel demande le mode d\'accès au site, choisissez **Anonyme** (la clé est envoyée dans l\'en-tête de la requête).'),
      code(POWER_QUERY('fr')),
      p('Changez `"machines"` (deux fois) pour lire une autre adresse. Attention : une clé écrite dans un fichier Excel donne l\'accès à quiconque ouvre ce fichier : ne partagez pas un classeur qui contient une clé, ou créez une clé dédiée à ce classeur que vous pourrez révoquer.'),
    ] : []),
  ].join('\n') },
  { h2: '9. Bon à savoir', html: ul([
    '**Les données sont lues en direct** : à chaque appel, vous obtenez l\'état du moment.',
    '**Version** : l\'adresse commence par `/v1`. Si un changement devait casser les outils existants, il paraîtrait sous `/v2`, et `/v1` continuerait de fonctionner pendant une période annoncée.',
    '**Besoin d\'une donnée ou d\'une adresse qui manque ?** Écrivez-nous depuis **Aide & support** dans l\'application, ou à support@kalea.pro.',
  ]) },
];

// ───────────────────────────── ENGLISH
const SECTIONS_EN = () => [
  { h2: '1. Create a key', html: [
    ol(['In KALEA, open **Account** (labelled "Compte" in French), then the **API for your tools** section.',
      'Tap **Create a key** and give it a name that tells you what it is for (for example "Management dashboard").',
      'The key is shown **only once**. Copy it right away and store it somewhere safe: KALEA does not keep its text and cannot show it again. If you lose it, revoke it and create another one.']),
    p('A key starts with `kla_`. You can have **five active keys** at most (one per tool is the easiest to follow). Each key shows its last use, and the **Latest calls** section shows what was requested and when.'),
    alerte('**A key gives an administrator\'s read access** to your data, **amounts included** (purchase prices, costs, purchase orders). Do not share it, and do not paste it into a shared document, an e-mail or a code repository. If in doubt, **revoke it**: it stops working immediately.'),
  ].join('\n') },
  { h2: '2. Make a first call', html: [
    p('Replace `kla_YOUR_KEY` with your key:'),
    code(`curl -H "Authorization: Bearer kla_YOUR_KEY" \\\n  "${BASE}/societe"`),
    p('Response (the field names are in French; they are the same in every response):'),
    code('{ "donnees": { "id": "3631dbcd-…", "nom": "My company", "devise": "EUR", "pays": "NC", "offre": "enterprise" } }'),
  ].join('\n') },
  { h2: '3. Authenticate', html: [
    p('Put the key **in a header**, never in the address:'),
    ul(['`Authorization: Bearer kla_…` (recommended), or', '`X-API-Key: kla_…`']),
    p('A key placed in the address is rejected: addresses end up in server and browser logs.'),
  ].join('\n') },
  { h2: '4. Addresses', html: [
    p(`Base address: \`${BASE}\` (also shown in **Account → API for your tools → How to use it**). Only the **GET** method is allowed.`),
    table(['Address', 'What it returns', 'Optional parameters'], [
      ['`/`', 'The list of these addresses', '—'],
      ['`/societe`', 'Your company: name, currency, country, plan', '—'],
      ['`/machines`', 'The fleet: meters, purchase price, estimated resale value…', '`limite`, `decalage`'],
      ['`/echeances`', 'Maintenance that is overdue or coming up', '`jours` (0 to 365, default 30), `limite`, `decalage`'],
      ['`/interventions`', 'History, with parts and labour costs', '`machine` (identifier), `limite`, `decalage`'],
      ['`/machines/{id}/cout`', 'A machine\'s cost over 12 months', '—'],
      ['`/alertes-usage`', 'Forgotten meter readings and accelerated usage', '`limite`, `decalage`'],
      ['`/stock`', 'Stock per part and per warehouse, with costs and value', '`sous_seuil` (1 = only what needs reordering), `limite`, `decalage`'],
      ['`/ordres-travail`', 'Work orders', '`statut` (`a_faire`, `en_cours`, `termine`, `valide`, `annule`), `machine`, `limite`, `decalage`'],
      ['`/bons-commande`', 'Purchase orders, with their lines, amounts and currency', '`statut` (`brouillon`, `envoyee`, `partielle`, `recue`, `annulee`), `limite`, `decalage`'],
    ]),
    p('You never choose the company in the request: it is set by the key. A `societe` parameter added to the address is ignored.'),
  ].join('\n') },
  { h2: '5. Lists: pagination', html: [
    p('Addresses that return a list give **100 rows** by default and **200 at most** (`limite`). To read further, use `decalage` (the offset).'),
    code('{\n  "donnees": [ { "id": "…", "nom": "8x4 tipper truck", "…": "…" } ],\n  "pagination": { "total": 6, "limite": 1, "decalage": 0, "suivant": 1 }\n}'),
    p('`total` is the total number of rows, and `suivant` ("next") is the `decalage` to request for the next page (`null` when there are no more).'),
  ].join('\n') },
  { h2: '6. Fields', html: [
    p('Amounts are in the stated currency (the company\'s, or for purchase orders, the order\'s own). Dates use `YYYY-MM-DD`; date-times use ISO 8601 (UTC). A field without a value is `null`. New fields may be added: your tool should ignore those it does not know.'),
    ul([
      '**machines**: `id`, `nom` (name), `marque_modele` (make/model), `numero_serie` (serial no.), `immatriculation` (registration), `annee_modele` (model year), `statut`, `archivee` (archived), `compteur` (meter), `unite` (`hours` or `km`), `compteur_2`, `unite_2`, `date_mise_en_service`, `prix_achat` (purchase price), `date_achat`, `valeur_revente_estimee` (estimated resale value), `reference_externe`, `cree_le` (created)',
      '**echeances**: `plan_id`, `machine_id`, `machine`, `mode` (`hours`, `km` or `days`), `echeance_date`, `echeance_compteur`, `compteur`, `unite`, `reste` (remaining), `en_retard` (overdue), `taches` (tasks)',
      '**interventions**: `id`, `machine_id`, `machine`, `date_intervention`, `compteur`, `compteur_2`, `type`, `composant`, `gravite`, `en_retard`, `description`, `travaux` (list of tasks), `cout_pieces` (parts cost), `cout_main_oeuvre` (labour cost), `heures_main_oeuvre` (labour hours)',
      '**machines/{id}/cout**: `machine_id`, `machine`, `interventions`, `cout_pieces`, `cout_main_oeuvre`, `cout_total`, `prix_achat`',
      '**alertes-usage**: `machine_id`, `machine`, `compteur_numero` (meter number), `type` (`releve_oublie` = forgotten reading…), `detail`',
      '**stock**: `piece_id`, `reference`, `designation`, `unite`, `ean`, `fournisseur` (supplier), `magasin` (warehouse), `emplacement` (location), `statut`, `quantite`, `seuil` (reorder point), `sous_le_seuil` (below the reorder point), `cout_moyen_unitaire` (average unit cost), `valeur`, `prix_catalogue`, `dernier_inventaire`, `modifie_le`',
      '**ordres-travail**: `id`, `numero`, `machine_id`, `machine`, `titre`, `description`, `source`, `priorite`, `statut`, `assigne_a` (assignee name), `echeance` (due date), `duree_estimee_h`, `travaux` (list), `note_statut`, `cree_le`, `demarre_le`, `termine_le`, `valide_le`, `annule_le`',
      '**bons-commande**: `id`, `numero`, `reference`, `fournisseur` (supplier name), `statut`, `devise` (currency), `total_estime` (in the order\'s currency), `total_estime_devise_societe` (in the company currency), `livraison_souhaitee`, `note`, `note_cloture`, `cree_le`, `envoye_le`, `cloture_le`, `lignes` (list: `reference`, `designation`, `conditionnement`, `quantite_commandee`, `quantite_recue`, `prix_unitaire`)',
    ]),
    p('**What the API never returns**: bank details, detailed supplier records (phone numbers, e-mails), login identifiers, photos, GPS positions.'),
  ].join('\n') },
  { h2: '7. Limits and errors', html: [
    p('**60 calls per minute per key.** Beyond that the API answers 429 with a `Retry-After` header (in seconds): wait, then try again.'),
    p('Every error has the same shape, in French and English:'),
    code(ERREUR('en')),
    table(['HTTP code', '`code`', 'Meaning'], [
      ['400', '`parametre_invalide`', 'A parameter is wrong (the message says which one)'],
      ['401', '`cle_invalide`', 'Key missing, malformed, unknown or revoked (same message for all of these)'],
      ['403', '`offre_insuffisante`', 'The company is no longer on the Enterprise plan'],
      ['404', '`adresse_inconnue` / `introuvable`', 'Unknown address, or the item does not exist in your company'],
      ['405', '`methode_non_permise`', 'Any method other than GET: the API is read-only'],
      ['429', '`limite_atteinte`', 'More than 60 calls in the minute'],
      ['500', '`erreur_interne`', 'A problem on our side: try again later'],
      ['503', '`service_suspendu`', 'API temporarily suspended'],
    ]),
  ].join('\n') },
  { h2: '8. Examples', html: [
    p('**curl: stock to reorder**'),
    code(`curl -H "Authorization: Bearer kla_YOUR_KEY" \\\n  "${BASE}/stock?sous_seuil=1"`),
    p('**Python: read every page** (needs `pip install requests`). The key is read from an environment variable and never written in the code.'),
    code(PYTHON('en')),
    ...(EXCEL_TESTE ? [
      p('**Excel or Power BI: Power Query.** In Excel: **Data → Get Data → From Other Sources → Blank Query**, open the **Advanced Editor**, paste the following, then **Close & Load**. If Excel asks how to access the site, choose **Anonymous** (the key is sent in the request header).'),
      code(POWER_QUERY('en')),
      p('Change `"machines"` (twice) to read another address. Note: a key written inside an Excel file gives access to anyone who opens that file. Do not share a workbook that contains a key, or create a key dedicated to that workbook so you can revoke it.'),
    ] : []),
  ].join('\n') },
  { h2: '9. Good to know', html: ul([
    '**Data is read live**: every call returns the current state.',
    '**Version**: addresses start with `/v1`. If a change were to break existing tools, it would appear under `/v2`, and `/v1` would keep working for an announced period.',
    '**Need a field or an address that is missing?** Write to us from **Help & support** in the app, or at support@kalea.pro.',
  ]) },
];

export const PAGE_API = {
  id: 'api',
  doc: true,   // page technique : n'apparaît pas dans les listes « À lire aussi » des autres pages (voir generer-pages-publiques.mjs)
  fr: {
    fichier: 'api.html',
    titre: 'API KALEA : lire vos données de maintenance depuis vos outils | KALEA',
    description: 'API en lecture seule de KALEA (offre Enterprise) : machines, échéances, interventions, stock, ordres de travail et bons de commande, avec une clé secrète et des exemples.',
    fil: 'API KALEA',
    h1: 'API KALEA : reliez vos données de maintenance à vos propres outils',
    intro: 'L\'API de KALEA permet à un autre logiciel de <strong>lire</strong> les données de votre société : machines, échéances d\'entretien, interventions et coûts, stock, ordres de travail, bons de commande. Elle est en <strong>lecture seule</strong> : rien de ce que vous faites avec l\'API ne peut modifier ou supprimer vos données. Elle est réservée à l\'offre <strong>Enterprise</strong> (voir <a href="{{accueil}}#tarifs">les tarifs</a>) ; les clés se créent dans l\'application, par un administrateur ou la direction.',
    sections: SECTIONS_FR(),
    faq: [
      { q: 'L\'API peut-elle modifier mes données ?', r: 'Non. Elle est en lecture seule : seule la méthode GET est permise, toute autre méthode est refusée.' },
      { q: 'Quelle offre faut-il pour utiliser l\'API ?', r: 'L\'offre Enterprise. Si la société quitte cette offre, les clés cessent de fonctionner.' },
      { q: 'Que se passe-t-il si ma clé est perdue ou volée ?', r: 'Révoquez-la dans Compte, rubrique « API pour vos outils » : elle cesse de fonctionner immédiatement. KALEA ne conserve pas le texte de la clé : on ne peut pas vous la redonner, il faut en créer une nouvelle.' },
      { q: 'Combien d\'appels puis-je faire ?', r: '60 appels par minute et par clé. Au-delà, l\'API répond 429 avec le délai d\'attente à respecter.' },
    ],
  },
  en: {
    fichier: 'en/api.html',
    titre: 'KALEA API: read your maintenance data from your own tools | KALEA',
    description: 'KALEA read-only API (Enterprise plan): machines, due dates, interventions, stock, work orders and purchase orders, with a secret key and ready-to-use examples.',
    fil: 'KALEA API',
    h1: 'KALEA API: connect your maintenance data to your own tools',
    intro: 'The KALEA API lets another piece of software <strong>read</strong> your company\'s data: machines, maintenance due dates, interventions and costs, stock, work orders and purchase orders. It is <strong>read-only</strong>: nothing you do with the API can change or delete your data. It is reserved for the <strong>Enterprise</strong> plan (see <a href="{{accueil}}#tarifs">pricing</a>); keys are created in the application by an administrator or the management role.',
    sections: SECTIONS_EN(),
    faq: [
      { q: 'Can the API change my data?', r: 'No. It is read-only: only the GET method is allowed, and any other method is refused.' },
      { q: 'Which plan do I need to use the API?', r: 'The Enterprise plan. If the company leaves that plan, the keys stop working.' },
      { q: 'What if my key is lost or stolen?', r: 'Revoke it in Account, in the "API for your tools" section: it stops working immediately. KALEA does not keep the text of the key, so it cannot be shown again; create a new one.' },
      { q: 'How many calls can I make?', r: '60 calls per minute per key. Beyond that, the API answers 429 with the waiting time to respect.' },
    ],
  },
};
