/* KALEA — application (app.html) : Vue Mon compte, suppression du compte, feuille « Plus » (mobile).
 *
 * Fichier chargé par app.html, dans l'ordre des numéros (app-01 … app-14), PUIS le petit script de démarrage en ligne.
 * Tous partagent la même portée globale (constantes et fonctions visibles d'un fichier à l'autre), comme avant le découpage.
 * Découpage MÉCANIQUE de l'ancien script unique (étape 2 de l'allègement) : aucun code modifié, seulement coupé.
 * Après toute modification : node outils/maj-empreinte-csp.mjs
 *
 * Sections de ce fichier :
 *   · Vue : Mon compte
 *   · SUPPRIMER MON COMPTE
 *   · Feuille « Plus » (mobile)
 */
// ───────────────────────── début du code ─────────────────────────

// Boutiques d'applications : MÊMES valeurs que BOUTIQUES dans outils/seo-config.mjs (le générateur des pages publiques le contrôle et s'arrête sinon).
// `enLigne` ne passe à true que lorsque la fiche répond VRAIMENT au public. Voir aussi le bloc « Application mobile » de Mon compte.
const BOUTIQUES_APPLI = {
  googlePlay: { enLigne: true, url: 'https://play.google.com/store/apps/details?id=pro.kalea.app' },
  appStore: { enLigne: true, url: 'https://apps.apple.com/fr/app/kalea/id6831331713' },
};

// Liens de téléchargement proposés dans Mon compte. Rien dans l'application installée (inutile, et Apple n'admet pas qu'une appli iPhone renvoie vers une autre plateforme) ;
// dans un navigateur de téléphone, seulement la boutique de CET appareil ; sur ordinateur, toutes celles qui sont en ligne.
function boutiquesPourCompte() {
  try {
    if (dansApplication() || estAppliIOS()) return [];
    const ua = navigator.userAgent || '';
    const iphone = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const android = /Android/i.test(ua);
    const liste = [];
    if (BOUTIQUES_APPLI.googlePlay.enLigne && !iphone) liste.push({ nom: 'Google Play', url: BOUTIQUES_APPLI.googlePlay.url });
    if (BOUTIQUES_APPLI.appStore.enLigne && !android) liste.push({ nom: 'App Store', url: BOUTIQUES_APPLI.appStore.url });
    return liste;
  } catch (err) { return []; }
}
// ── Vue : Mon compte ──────────────────────────────────────────
// ★ TÉLÉMÉTRIE — menu à part (sorti de « Mon compte » le 2026-10-04 pour ne pas le
// surcharger, et pour accueillir la carte GPS des machines — phase 3). Réservé à
// l'offre Enterprise et au gérant ; la logique vit dans telemetrieCarteHtml() /
// preparerCarteTelemetrie() (voir plus haut).
VIEWS.telemetrie = {
  fondBlanc: true,
  title: trad('Télémétrie'),
  subtitle: () => trad('Compteurs automatiques de vos machines'),
  render() {
    const carte = telemetrieCarteHtml();
    const blocCarte = carteGpsHtml();
    return `
      <div class="ui-page tele-page">
        ${blocCarte}
        ${carte || `<section class="ui-section"><p class="ui-aide">${trad('La télémétrie est réservée au gérant, sur l\'offre Enterprise.')}</p></section>`}
      </div>`;
  },
  mount() {
    const root = document.getElementById('view-root');
    if (!root) return;
    preparerCarteTelemetrie(root);
    preparerCarteGps(root);
    // Téléphone : le bloc « Compteur automatique » (sources) est replié ; chaque machine reliée est repliée sur son nom
    // (un toucher sur le nom déplie sa source, son identifiant de boîtier et « Enregistrer »).
    const blocSources = root.querySelector('#acc-telemetrie .ui-colonne:first-child > .ui-section');
    if (blocSources) {
      const tete = blocSources.querySelector(':scope > .ui-section-tete');
      if (tete) {
        blocSources.classList.add('rappels-bloc');
        tete.setAttribute('role', 'button'); tete.setAttribute('tabindex', '0'); tete.setAttribute('aria-expanded', 'false');
        const basculer = () => { const o = blocSources.classList.toggle('is-ouvert'); tete.setAttribute('aria-expanded', String(o)); };
        tete.addEventListener('click', (e) => { if (e.target.closest('button,a,input,select,textarea,.ui-info-btn')) return; basculer(); });
        tete.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); basculer(); } });
      }
    }
    root.addEventListener('click', (e) => {
      const nom = e.target.closest('#acc-tele-machines .ui-ligne-nom');
      if (nom) nom.closest('.ui-ligne').classList.toggle('is-ouvert');
    });
  },
};

// ── Vue : Aide & support (rubrique du menu ; sortie de « Mon compte » le 2026-11-02) ──────────────────────────────────────────────────────────
// Les tickets, avec un compteur de réponses non lues sur l'entrée du menu. Le centre d'aide écrit (procédures illustrées) viendra s'y ajouter.
VIEWS.support = {
  fondBlanc: true,
  title: trad('Aide & support'),
  subtitle: () => trad('Vos demandes au support et leurs réponses. Une question, un blocage : écrivez-nous, l\'équipe vous répond ici.'),
  render() {
    return `
      <div class="ui-page support-page">
        <section class="ui-section">
          ${teteSectionKit('aideCercle', trad('Centre d\'aide'), trad('Des procédures pas à pas, avec des captures d\'écran : modifier une machine, le carnet d\'entretien, les compteurs…'))}
          <div class="ui-section-corps">
            <div><a class="ui-btn ui-btn-teinte" id="support-page-aide" href="${esc(urlCentreAide())}" target="_blank" rel="noopener"><span>${trad('Ouvrir le centre d\'aide')}</span></a></div>
          </div>
        </section>
        <section class="ui-section">
          ${teteSectionKit('message', trad('Mes demandes'), trad('Les réponses du support arrivent ici, avec une notification sur votre téléphone.'))}
          <div class="ui-section-corps">
            <div><button type="button" class="ui-btn ui-btn-plein" id="support-page-nouveau">${picto('croix')}<span>${trad('Nouveau ticket')}</span></button></div>
            <div class="ui-puces" role="group" aria-label="${esc(trad('Filtrer les demandes'))}" id="support-page-filtres"></div>
            <div class="support-liste" id="support-page-liste">${trad('Chargement…')}</div>
          </div>
        </section>
      </div>`;
  },
  mount() { monterPageSupport(); },
};

VIEWS.account = {
  fondBlanc: true,
  title: trad('Mon compte'),
  subtitle: () => UI.company.name || UI.companyName || trad('Société'),
  render() {
    const c = UI.company;
    // Les coordonnées de la société sont réservées à la gestion — administrateur et Direction (update_my_company refuse les autres rôles côté serveur).
    const modifiable = SCHEMA.hasContactNames && estGerant();
    const bloque = modifiable ? '' : ' disabled';
    // L'identité légale (raison sociale, immatriculation), le pays, la devise et l'abonnement : l'administrateur seul. La Direction règle tout le reste.
    const admin = estAdministrateur();
    const bloqueAdmin = (modifiable && admin) ? '' : ' disabled';
    // Le palier vient de la société quand elle le porte, sinon de celui que le
    // chargement a déjà retenu : afficher « undefined » à un client qui paie
    // serait le pire des deux mondes.
    const plan = c.plan || UI.companyPlan || 'free';
    // En-tête commun des sections : icône + titre + sous-titre (+ un repère à droite).
    const tete = (icone, titre, sous, acces) => `
        <div class="ui-section-tete">
          <div class="ui-section-icone">${picto(icone)}</div>
          <div class="ui-section-titres"><h2 class="ui-section-titre">${titre}</h2><p class="ui-section-sous">${sous}</p></div>
          ${acces ? `<div class="ui-section-acces">${acces}</div>` : ''}
        </div>`;
    return `
      <div class="ui-page compte-page"><div class="ui-colonnes"><div class="ui-colonne">
      <section class="ui-section">
        ${tete('batiment', trad('Société & Identité légale'), trad('Renseignements légaux d\'exploitation et de facturation.'),
          c.registrationNumber ? `<span class="ui-statut is-ok">${tR('{registre} renseigné', { registre: libelleRegistre(c.country) })}</span>` : '')}
        <div class="ui-section-corps">
          <div class="ui-grille is-3">
            <div class="ui-champ-groupe">
              <label class="ui-etiquette" for="acc-name">${trad('Raison sociale')}</label>
              <input id="acc-name" class="ui-champ" required value="${esc(c.name || UI.companyName || '')}"${bloqueAdmin}>
            </div>
            <div class="ui-champ-groupe">
              <label class="ui-etiquette" for="acc-activity">${trad('Activité principale')}</label>
              <select id="acc-activity" class="ui-selecteur is-plein"${bloque}>
                ${(() => {
                  // La valeur enregistrée garde sa forme d'origine ; seul le libellé suit la langue, et une même activité n'apparaît qu'une fois.
                  const vus = new Set();
                  return [c.activity, ...SIGNUP_ACTIVITIES].filter(Boolean).filter((a) => { const lib = trad(a); if (vus.has(lib)) return false; vus.add(lib); return true; })
                    .map((a) => `<option value="${esc(a)}"${a === c.activity ? ' selected' : ''}>${esc(trad(a))}</option>`).join('');
                })()}
              </select>
            </div>
            ${SCHEMA.hasCountry ? `
            <div class="ui-champ-groupe">
              <label class="ui-etiquette" for="acc-pays">${trad('Pays')}</label>
              <select id="acc-pays" class="ui-selecteur is-plein"${bloqueAdmin}>${optionsPaysSocieteHtml(c.country)}</select>
            </div>` : ''}
            ${SCHEMA.hasTco ? `
            <div class="ui-champ-groupe">
              <label class="ui-etiquette" for="acc-devise">${trad('Devise')}</label>
              <select id="acc-devise" class="ui-selecteur is-plein"${bloqueAdmin}>
                ${DEVISES_ACHAT.map((d) => `<option value="${d}"${(c.currency || 'EUR') === d ? ' selected' : ''}>${esc(libelleDevise(d))}</option>`).join('')}
              </select>
            </div>` : ''}
            <div class="ui-champ-groupe">
              <label class="ui-etiquette" for="acc-reg" id="acc-reg-etiquette">${libelleRegistre(c.country)}</label>
              <input id="acc-reg" class="ui-champ" value="${esc(c.registrationNumber || '')}"${bloqueAdmin}>
            </div>
          </div>
          ${SCHEMA.hasTco ? `
          <div class="ui-encadre is-attention" id="acc-devise-bloc" hidden>
            ${picto('alerte')}
            <div>
              <p><strong>${trad('Devise non appliquée.')}</strong> <span id="acc-devise-texte"></span></p>
              <button type="button" class="ui-btn ui-btn-pastille" id="acc-devise-appliquer"${bloqueAdmin} hidden></button>
            </div>
          </div>` : ''}
          <div class="ui-encadre">
            ${picto('case')}
            <p>${trad('Version KALEA déployée :')} <strong id="version-application" title="${esc(empreinteCourte())}">${esc(versionAffichee())}</strong> — ${trad('système à jour.')}</p>
          </div>
          ${(modifiable && !admin) ? `<div class="ui-aide">${trad('La raison sociale, le numéro d\'immatriculation, le pays et la devise ne sont modifiables que par l\'administrateur.')}</div>` : ''}
          <div class="ui-aide" id="acc-societe-msg" role="status" aria-live="polite"></div>
          <div><button type="button" class="ui-btn ui-btn-plein" id="acc-save-societe"${bloque}>${trad('Enregistrer les modifications')}</button></div>
          ${aboSectionVisible() ? '' : `
          <div class="ui-liste">
          <div class="ui-ligne is-deux">
            <div class="ui-ligne-id">
              <div class="ui-ligne-icone">${picto('reglages')}</div>
              <div class="ui-ligne-textes">
                <span class="ui-ligne-nom">${esc(libellePalier(plan))}</span>
                <span class="ui-ligne-sous"><span class="ui-statut is-ok">${trad('ACTIF')}</span></span>
                ${phraseMachinesEnPlus() ? `<span class="ui-aide">${esc(phraseMachinesEnPlus())}</span>` : ''}
              </div>
            </div>
            ${estAppliIOS() ? '' : (admin ? `<div class="ui-ligne-action"><button type="button" class="ui-btn ui-btn-pastille" id="account-upgrade">${trad('Changer d\'offre')}</button></div>` : `<div class="ui-ligne-action"><span class="ui-aide">${trad('Géré par l\'administrateur')}</span></div>`)}
          </div>
          ${estInstitution() ? `
          <div class="ui-ligne is-deux">
            <div class="ui-ligne-id">
              <div class="ui-ligne-textes">
                <span class="ui-ligne-nom">${trad('Facturation')}</span>
                <span class="ui-ligne-sous">${trad('Institution : facturation mensuelle sur facture. Pour changer d\'offre ou de facturation, écrivez à support@kalea.pro.')}</span>
              </div>
            </div>
          </div>` : ''}
          ${(admin && PALIERS_PAYANTS.indexOf(plan) !== -1 && !estInstitution() && !estAppliIOS() && !aboStancer()) ? `
          <div class="ui-ligne is-deux">
            <div class="ui-ligne-id">
              <div class="ui-ligne-textes">
                <span class="ui-ligne-nom">${trad('Abonnement')}</span>
                <span class="ui-ligne-sous">${trad('Résilier (à la fin de la période déjà payée), changer de carte, télécharger les factures : tout se fait dans le portail de facturation.')}</span>
                <span class="ui-aide" id="acc-portail-msg" role="status" aria-live="polite"></span>
              </div>
            </div>
            <div class="ui-ligne-action"><button type="button" class="ui-btn ui-btn-pastille" id="acc-portail">${picto('export')}<span>${trad('Gérer mon abonnement')}</span></button></div>
          </div>` : ''}
          </div>`}
        </div>
      </section>

      <section class="ui-section">
        ${tete('cadenas', trad('Identifiants & Connexion'), trad('Modification de l\'accès principal administrateur.'))}
        <div class="ui-section-corps">
          <div class="ui-champ-groupe">
            <span class="ui-etiquette">${trad('E-mail de connexion actuel')}</span>
            <div class="ui-valeur">${esc(UI.email || '—')}</div>
          </div>
          <div class="ui-grille">
            <div class="ui-champ-groupe">
              <label class="ui-etiquette" for="acc-email">${trad('Nouvel e-mail de connexion')}</label>
              <input id="acc-email" class="ui-champ" type="email" autocomplete="off" name="nouvel-email-connexion" placeholder="${trad('nouvelle@adresse.nc')}">
            </div>
            <div class="ui-champ-groupe">
              <label class="ui-etiquette" for="acc-password">${trad('Confirmer par mot de passe actuel')}</label>
              <div class="password-wrap">
                <input id="acc-password" class="ui-champ" type="password" autocomplete="off" name="mot-de-passe-actuel-confirmation">
                <button type="button" class="toggle-pw-btn" aria-pressed="false">${trad('Afficher')}</button>
              </div>
            </div>
          </div>
          <div class="ui-aide">${trad('Le changement est confirmé par email : la nouvelle adresse ne devient active qu\'après validation. Le mot de passe est demandé pour qu\'une session ouverte ne suffise pas à détourner le compte.')}</div>
          <div class="ui-aide" id="acc-email-msg" role="status" aria-live="polite"></div>
          <div><button type="button" class="ui-btn ui-btn-plein" id="acc-save-email">${trad('Mettre à jour l\'e-mail')}</button></div>
        </div>
      </section>

      <section class="ui-section">
        ${tete('telephone', trad('Contact & Alertes'), trad('Coordonnées de contact de la société ; l\'adresse e-mail ci-dessous reçoit les rappels automatiques de maintenance.'))}
        <div class="ui-section-corps">
          <div class="ui-grille">
            <div class="ui-champ-groupe">
              <label class="ui-etiquette" for="acc-first">${trad('Prénom')}</label>
              <input id="acc-first" class="ui-champ" value="${esc(companyFirstName(c))}"${bloque}>
            </div>
            <div class="ui-champ-groupe">
              <label class="ui-etiquette" for="acc-last">${trad('Nom')}</label>
              <input id="acc-last" class="ui-champ" value="${esc(companyLastName(c))}"${bloque}>
            </div>
          </div>
          <div class="ui-champ-groupe">
            ${champTelephoneHtml('acc-phone', c.phone || '', {
              label: trad('Téléphone'),
              disabled: !modifiable,
              aide: trad('Coordonnée de contact de la société.'),
              indicatifSeul: true,
              kit: true,
            })}
          </div>
          ${sousBlocEmailRappelsHtml({ masquerBouton: true })}
          ${sousBlocPushHtml()}
          <div class="ui-aide" id="acc-contact-msg" role="status" aria-live="polite"></div>
          <div><button type="button" class="ui-btn ui-btn-plein" id="acc-save-contact"${bloque}>${trad('Enregistrer')}</button></div>
          ${(SCHEMA.hasContactNames && !modifiable) ? `<div class="ui-aide">${trad('Ces réglages sont réservés au gérant.')}</div>` : ''}
          ${SCHEMA.hasContactNames ? '' : `<div class="ui-aide">${trad('Ce réglage n\'est pas disponible pour le moment. Si cela continue, écrivez-nous depuis « Aide & support ».')}</div>`}
        </div>
      </section>
      </div>
      <div class="ui-colonne">


      ${planCouvreTco() ? `
      <!-- ── CONNECTEUR IA (Claude…) : interrupteur de la société, ÉTEINT par défaut, réservé au gérant ; journal sans contenu. -->
      <section class="ui-section" id="acc-connecteur">
        ${tete('reglages', trad('Connecteur IA'), trad('Consulter KALEA depuis Claude ou un autre assistant IA, en lecture seule.'))}
        <div class="ui-section-corps">
          <div class="ui-groupe">
            <label class="check-row">
              <input type="checkbox" id="acc-connecteur-actif" disabled>
              ${trad('Autoriser la connexion d\'un assistant IA à KALEA')}
            </label>
            <div class="ui-aide">${trad('Éteint par défaut. Une fois activé, chaque personne de la société peut relier son propre assistant IA : il ne voit que ce que cette personne a le droit de voir dans KALEA, en lecture seule — rien n\'est jamais modifié. Éteindre coupe l\'accès aussitôt.')}</div>
            <div class="ui-aide" id="acc-connecteur-msg" role="status" aria-live="polite"></div>
          </div>
          <!-- Le détail des dernières utilisations est REPLIÉ : on ne le charge qu'à l'ouverture (rien n'est demandé au serveur tant qu'on ne le déroule pas). -->
          <details class="ui-groupe bio-detail" id="acc-connecteur-journal-bloc" hidden>
            <summary>${trad('Dernières utilisations')}</summary>
            <div id="acc-connecteur-journal"></div>
            <div class="ui-aide">${trad('Seuls la personne, l\'outil et l\'heure sont notés — jamais les questions ni les réponses. Conservé 90 jours.')}</div>
          </details>
        </div>
      </section>` : ''}

      ${(estGerant() && planCouvreStock()) ? `
      <!-- ── API (lecture seule) : clés secrètes de la société, Enterprise, administrateur et direction. Créer / révoquer par les fonctions api_cle_* (migrations/api-cles.sql) ; la clé n'est montrée qu'UNE fois. -->
      <section class="ui-section" id="acc-api">
        ${tete('cadenas', trad('API pour vos outils'), trad('Relier Excel, Power BI ou un autre logiciel à vos données KALEA, en lecture seule.'))}
        <div class="ui-section-corps">
          <div class="ui-encadre is-attention">
            ${picto('alerte')}
            <p><strong>${trad('Une clé donne l\'accès d\'un administrateur')}</strong><br>${trad('Toute personne qui possède une clé lit les données de la société, montants compris. Ne la partagez pas et ne la collez pas dans un document public. Vous pouvez la révoquer à tout moment : elle cesse alors de fonctionner aussitôt.')}</p>
          </div>
          <div class="ui-aide" id="acc-api-msg" role="status" aria-live="polite"></div>
          <div id="acc-api-liste" class="ui-section-corps">${trad('Chargement des clés…')}</div>
          <div><button type="button" class="ui-btn ui-btn-pastille" id="acc-api-creer">${picto('plusCercle')}<span>${trad('Créer une clé')}</span></button></div>
          <details class="ui-groupe bio-detail" id="acc-api-aide-bloc">
            <summary>${trad('Comment s\'en servir')}</summary>
            <div class="ui-section-corps">
              <p class="ui-aide">${trad('Adresse de base :')}</p>
              <div class="ui-ligne is-deux"><div class="ui-ligne-id"><div class="ui-ligne-textes"><span class="ui-ligne-nom" id="acc-api-url" style="word-break:break-all"></span></div></div>
                <div class="ui-ligne-action"><button type="button" class="ui-btn ui-btn-pastille" id="acc-api-copier-url">${picto('copier')}<span>${trad('Copier')}</span></button></div></div>
              <p class="ui-aide">${trad('Envoyez votre clé dans l\'en-tête « Authorization: Bearer VOTRE_CLÉ ». Jamais dans l\'adresse.')}</p>
              <ul class="ui-aide" style="margin:0;padding-left:18px">
                <li><code>/societe</code> — ${trad('votre société (devise, pays, offre)')}</li>
                <li><code>/machines</code> — ${trad('le parc, avec compteurs et prix d\'achat')}</li>
                <li><code>/echeances</code> — ${trad('les entretiens en retard ou à venir')}</li>
                <li><code>/interventions</code> — ${trad('l\'historique, avec les montants')}</li>
                <li><code>/machines/{id}/cout</code> — ${trad('le coût d\'une machine sur 12 mois')}</li>
                <li><code>/alertes-usage</code> — ${trad('relevés oubliés et rythme accéléré')}</li>
              </ul>
              <p class="ui-aide">${trad('Lecture seule : rien ne peut être modifié. 60 appels par minute au plus. Les montants sont dans la devise de la société.')}</p>
            </div>
          </details>
          <details class="ui-groupe bio-detail" id="acc-api-journal-bloc">
            <summary>${trad('Derniers appels')}</summary>
            <div id="acc-api-journal"></div>
            <div class="ui-aide">${trad('Seuls l\'adresse, le résultat et la durée sont notés — jamais les données échangées. Conservé 90 jours.')}</div>
          </details>
        </div>
      </section>` : ''}


      <section class="ui-section">
        ${tete('bouclier', trad('Données locales & Sécurité'), trad('Mode hors-ligne chantier et langue de l\'interface.'))}
        <div class="ui-section-corps">
          <div class="ui-groupe">
            <label class="check-row">
              <input type="checkbox" id="acc-hors-ligne" ${copieHorsLigneActive() ? 'checked' : ''}>
              ${trad('Garder une copie pour la consultation hors connexion')}
            </label>
            <div class="ui-aide">${trad('Sans cette copie, l\'application demandera le réseau à chaque ouverture. Sur un appareil partagé, mieux vaut la désactiver : elle n\'est jamais affichée sans votre accord explicite, mais elle reste lisible dans le stockage du navigateur.')}</div>
            <div class="ui-aide" id="acc-hors-ligne-msg" role="status" aria-live="polite"></div>
          </div>
          <div class="ui-groupe">
            <span class="ui-etiquette">${trad('Langue de l\'interface')}</span>
            ${basculeLangueHtml()}
          </div>
          <div class="ui-groupe">
            <span class="ui-etiquette">${trad('Thème de l\'interface')}</span>
            <div class="ui-segment theme-segment" role="group" aria-label="${esc(trad('Thème de l\'interface'))}">
              ${[['auto', trad('Auto')], ['clair', trad('Clair')], ['sombre', trad('Sombre')]].map(([cle, nom]) => `<button type="button" data-theme-choix="${cle}" class="${(window.kaleaTheme ? window.kaleaTheme.lire() : 'auto') === cle ? 'is-actif' : ''}" aria-pressed="${(window.kaleaTheme ? window.kaleaTheme.lire() : 'auto') === cle}">${esc(nom)}</button>`).join('')}
            </div>
            <div class="ui-aide">${trad('Auto suit le réglage de votre téléphone ou de votre ordinateur.')}</div>
          </div>
          ${dansApplication() ? `
          <div class="ui-groupe">
            <span class="ui-etiquette">${trad('Verrouillage et reconnexion')}</span>
            <p class="ui-aide" id="acc-bio-etat">${trad('Vérification de ce que ce téléphone sait faire…')}</p>
            <div id="acc-bio-corps"></div>
            <p class="ui-aide" id="acc-acces-etat"></p>
            <div id="acc-acces-corps"></div>
            <div class="ui-aide" id="acc-bio-msg" role="status" aria-live="polite"></div>
            <details class="bio-detail">
              <summary>${trad('Détail technique')}</summary>
              <p class="ui-aide" id="acc-bio-detail"></p>
            </details>
          </div>` : ''}
        </div>
      </section>

      ${boutiquesPourCompte().length ? `
      <!-- ── APPLICATION MOBILE : liens de téléchargement, navigateur seulement (voir boutiquesPourCompte). -->
      <section class="ui-section" id="acc-appli-mobile">
        ${tete('telephone', trad('Application mobile'), trad('KALEA sur l\'écran d\'accueil de votre téléphone, avec le même compte.'))}
        <div class="ui-section-corps">
          <div class="ui-groupe">
            <div class="ui-aide">${trad('Mêmes machines et mêmes plans d\'entretien que sur ordinateur : connectez-vous avec votre compte habituel.')}</div>
            <div class="acc-boutiques" style="display:flex;flex-wrap:wrap;gap:8px">
              ${boutiquesPourCompte().map((b) => `<a class="ui-btn ui-btn-pastille" href="${esc(b.url)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none">${picto('telephone')}<span>${tR('Télécharger sur {boutique}', { boutique: b.nom })}</span></a>`).join('')}
            </div>
          </div>
        </div>
      </section>` : ''}

      <section class="ui-section">
        ${tete('alerte', trad('Zone sensible'), trad('Clôture d\'entreprise et suppression.'))}
        <div class="ui-section-corps">
          <div class="ui-encadre is-attention">
            ${picto('alerte')}
            <p><strong>${trad('Action irréversible')}</strong><br>${trad('La suppression du compte est définitive : machines, plans d\'entretien, entretiens, relevés, photos, carnets, catégories et rappels sont effacés.')}</p>
          </div>
          <div><button type="button" class="ui-btn ui-btn-pastille is-danger" id="acc-supprimer">${picto('corbeille')}<span>${trad('Supprimer mon compte')}</span></button></div>
          <div class="ui-aide" id="acc-supprimer-msg" role="status" aria-live="polite"></div>
        </div>
      </section>
      </div></div></div>`;
  },
  mount() {
    // Téléphone : chaque rubrique du compte est repliée sur son titre ; un toucher sur l'en-tête la déplie.
    document.getElementById('view-root')?.querySelectorAll('.compte-page .ui-section').forEach((sec) => {
      const tete = sec.querySelector(':scope > .ui-section-tete');
      if (!tete) return;
      sec.classList.add('rappels-bloc');
      tete.setAttribute('role', 'button');
      tete.setAttribute('tabindex', '0');
      tete.setAttribute('aria-expanded', 'false');
      const basculer = () => { const ouvert = sec.classList.toggle('is-ouvert'); tete.setAttribute('aria-expanded', String(ouvert)); };
      tete.addEventListener('click', (e) => { if (e.target.closest('button,a,input,select,textarea,.ui-info-btn')) return; basculer(); });
      tete.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); basculer(); } });
    });
    const root = document.getElementById('view-root');
    if (!root) return;

    root.querySelector('#account-upgrade')?.addEventListener('click', () => openUpgradeNotice(UI.companyId));
    wireReglagesRappelsEmail(root);
    wirePush(root);
    root.querySelectorAll('[data-theme-choix]').forEach((bouton) => {
      bouton.addEventListener('click', () => {
        if (window.kaleaTheme) window.kaleaTheme.definir(bouton.getAttribute('data-theme-choix'));
        root.querySelectorAll('[data-theme-choix]').forEach((b) => {
          const actif = b === bouton;
          b.classList.toggle('is-actif', actif);
          b.setAttribute('aria-pressed', actif ? 'true' : 'false');
        });
      });
    });
  const basculeCopie = document.getElementById('acc-hors-ligne');
  if (basculeCopie) {
    basculeCopie.addEventListener('change', () => {
      reglerCopieHorsLigne(basculeCopie.checked);
      const msg = document.getElementById('acc-hors-ligne-msg');
      if (msg) {
        msg.textContent = basculeCopie.checked
          ? trad('Copie locale activée : elle sera refaite à la prochaine connexion.')
          : trad('Copie locale effacée de cet appareil.');
      }
    });
  }
    root.querySelector('#acc-portail')?.addEventListener('click', () => ouvrirPortailAbonnement());
    rafraichirAbonnement(); // fait apparaître l'onglet « Mon abonnement » le cas échéant
    habillerSelect(root.querySelector('#acc-activity'), trad('Activité principale'));
    // ★ LE NAVIGATEUR NE DOIT PAS REMPLIR CES DEUX CHAMPS À LA PLACE DE L'UTILISATEUR. Chrome reconnaît « un champ
    //   e-mail + un champ mot de passe » comme un formulaire de connexion et y recopie l'identifiant enregistré : le
    //   « nouvel e-mail » apparaissait déjà rempli avec l'ADRESSE ACTUELLE d'un autre compte, à un clic d'un changement
    //   d'adresse involontaire. Un champ en lecture seule n'est jamais rempli automatiquement : on le libère dès
    //   que l'utilisateur le touche ou le sélectionne.
    ['#acc-email', '#acc-password'].forEach((sel) => {
      const champ = root.querySelector(sel);
      if (!champ) return;
      champ.readOnly = true;
      const liberer = () => { champ.readOnly = false; };
      champ.addEventListener('focus', liberer, { once: true });
      champ.addEventListener('pointerdown', liberer, { once: true });
    });
    habillerSelect(root.querySelector('#acc-pays'), trad('Pays'));
    habillerSelect(root.querySelector('#acc-devise'), trad('Devise'));
    brancherLibelleRegistre(root.querySelector('#acc-pays'), root.querySelector('#acc-reg-etiquette'));
    habillerSelect(root.querySelector('#acc-membre-role'), trad('Ce qu\'il peut faire dans l\'application'));
    habillerSelect(root.querySelector('#acc-invite-role'), trad('Droit d\'accès'));
    preparerCarteEquipe(root);
    brancherConnecteurIA(root);
    brancherApiOuverte(root);

    // ── CE QUE CHAQUE RÔLE PEUT FAIRE, ET CE QU'ON EN DIT ────────────────────
    // Les droits sont ceux de `migration-roles-equipe.sql` : ce tableau n'est
    // qu'un REFLET. Si le serveur et lui divergent, c'est le serveur qui gagne —
    // et le message d'erreur affiché est le SIEN, jamais une phrase inventée ici.
    const ROLE_DROITS = {
      gerant: { libelle: 'Administrateur', invite: true, change: true, retire: true, nouveauMotDePasse: true },
      direction: { libelle: 'Direction', invite: true, change: true, retire: true, nouveauMotDePasse: true },
      mecanicien: { libelle: 'Droit de gestion', invite: false, change: false, retire: false },
      chauffeur: { libelle: 'Droit de saisie', invite: false, change: false, retire: false },
      achats: { libelle: 'Droit d\'achat', invite: false, change: false, retire: false },
    };
    const monDroit = () => ROLE_DROITS[UI.role] || ROLE_DROITS.mecanicien;
    // Le rôle se lit dans `profiles` avec le reste du profil : s'il manque, on ne
    // suppose RIEN — on dit seulement ce qu'on sait faire.
    const peutGererEquipe = () => monDroit().invite === true;

    async function preparerCarteEquipe(racine) {
      const liste = racine.querySelector('#acc-equipe-liste');
      const zoneInvitation = racine.querySelector('#acc-equipe-invitation');
      const annonce = racine.querySelector('#acc-equipe-msg');
      const annonceAjout = racine.querySelector('#acc-equipe-ajout-msg');
      if (!liste) return;
      const dire = (texte, estErreur) => {
        const classe = estErreur ? 'ui-aide is-late' : 'ui-aide';
        if (annonce) { annonce.textContent = texte; annonce.className = classe; }
        // L'ajout d'un membre se fait dans une FENÊTRE ouverte par-dessus la page : sans ce second emplacement, une erreur (« Indique le prénom ET le nom », plafond atteint…)
        // s'écrivait en haut de la page, cachée derrière la fenêtre.
        if (annonceAjout) { annonceAjout.textContent = texte; annonceAjout.className = classe; }
      };

      // ★ L'ÉTAT SERVEUR EST RELU À CHAQUE OUVERTURE DE CETTE CARTE. Le rôle et
      //   l'offre peuvent avoir changé côté serveur — une mise à niveau, un
      //   changement de rôle par un autre gérant — et afficher un plafond ou un
      //   rôle PÉRIMÉS masque une action légitime. On ne fait donc pas confiance à
      //   l'état du démarrage : on relit ce qu'on s'apprête à afficher. Si la
      //   relecture échoue (hors connexion), on garde l'état connu — mieux que
      //   rien, et l'écran ne ment pas sur le reste.
      if (sb.auth && sb.auth.getUser) {
        try {
          const { data: sessionCourante } = await sb.auth.getUser();
          const moi = sessionCourante && sessionCourante.user ? sessionCourante.user.id : null;
          if (moi) {
            const { data: frais } = await sb.from('profiles').select('role, companies(plan)').eq('id', moi).single();
            if (frais) {
              if (frais.role) UI.role = frais.role;
              const societe = Array.isArray(frais.companies) ? frais.companies[0] : frais.companies;
              if (societe && societe.plan) UI.companyPlan = societe.plan;
            }
          }
        } catch (err) { /* hors connexion : on garde l'état du démarrage */ }
      }

  let membres = [];
      try {
        const { data, error } = await sb.rpc('membres_de_ma_societe');
        if (error) throw error;
        membres = Array.isArray(data) ? data : [];
        // Le compte de la pastille d'en-tête : le SEUL endroit où ce nombre est
        // calculé, repris tel quel de la même liste que le reste de la carte.
        const pastilleCompte = racine.querySelector('#acc-equipe-compte');
        if (pastilleCompte) pastilleCompte.textContent = tR('{n} opérateur(s)', { n: membres.length });
      } catch (err) {
        dire(tR('Impossible de charger l\'équipe : {erreur}', { erreur: String((err && err.message) || err) }), true);
        liste.innerHTML = '';
        return;
      }

      // Heures par semaine de chaque personne (planning d'équipe, offres Business et Enterprise, gérant et Direction seulement) : le champ vit ici, dans la fiche.
      const heuresActives = peutGererEquipe() && typeof planningEquipeDispo === 'function' && planningEquipeDispo() && typeof lireCapacitesEquipe === 'function';
      if (heuresActives) UI.capacitesEquipe = await lireCapacitesEquipe();
      const raccourcis = racine.querySelector('#acc-equipe-raccourcis');
      if (raccourcis) raccourcis.hidden = !(typeof planningEquipeDispo === 'function' && planningEquipeDispo());
      const boutonHeuresDefaut = racine.querySelector('#acc-equipe-heures-defaut');
      if (boutonHeuresDefaut) boutonHeuresDefaut.hidden = !heuresActives;

      const nomAffiche = (m) => (m.email ? String(m.email).split('@')[0] : trad('Membre'));

      // ★ LA VUE DE L'ENSEMBLE DE L'ÉQUIPE EST RÉSERVÉE AU GÉRANT.
      //
      //   Demandé mot pour mot : « seul le gérant a cette vue de l'ensemble de son
      //   équipe ». Ce n'est PAS qu'une politesse d'écran : le serveur refuse
      //   désormais la liste à tout autre rôle (migration-gerant-membres.sql), et
      //   un écran qui appellerait quand même afficherait une ERREUR au milieu de
      //   la carte — une panne apparente, pour une interdiction voulue. On ne
      //   demande donc RIEN, et on écrit la raison : jamais un écran muet.
      //
      //   Ce garde est placé APRÈS la relecture du rôle (juste au-dessus) : c'est
      //   le rôle FRAIS qui décide, jamais celui du démarrage.
      if (!peutGererEquipe()) {
        if (zoneInvitation) {
          zoneInvitation.innerHTML = `<p class="ui-aide">${trad('L\'équipe, ses accès et ses invitations ne sont visibles que du gérant.')}</p>`;
        }
        // ⚠️ La zone de création est écrite PLUS BAS dans cette fonction : on la
        //    vide par le DOM, pas par une `const` déclarée après ce point — la
        //    lire ici jetterait (« Cannot access before initialization »).
        const zoneCreationInterdite = racine.querySelector('#acc-equipe-creation');
        if (zoneCreationInterdite) zoneCreationInterdite.innerHTML = '';
        const blocInvitation = racine.querySelector('#acc-equipe-invitation-bloc');
        if (blocInvitation) blocInvitation.hidden = true;
        // Ce que la personne PEUT faire, elle, reste dit : son propre droit.
        // ⚠️ ON NE LIT ICI NI `roleDe` NI `ceQuIlPeutFaire` : ces `const` sont
        //   déclarées PLUS BAS dans cette fonction, et les lire avant leur ligne
        //   jetait « Cannot access 'roleDe' before initialization ». `ROLE_DROITS`,
        //   lui, est déclaré avant la fonction — on s'en sert directement.
        const monLibelle = trad((ROLE_DROITS[UI.role] || {}).libelle || UI.role || '');
        const mesDroits = estGerant()
          ? trad('Tout, y compris l\'équipe et l\'abonnement')
          : (UI.role === 'mecanicien' ? trad('Le parc et les compteurs') : (UI.role === 'achats' ? trad('Le stock, les fournisseurs et les commandes') : trad('Les compteurs')));
        liste.innerHTML = `<p class="ui-aide">${tR('Votre accès : {role}. {droits}', {
          role: esc(monLibelle),
          droits: esc(mesDroits),
        })}</p>`;
        return;
      }
      // Pas de classe de plus pour la liste ni pour chaque membre : les enfants
      // (`value`, `hint`, `modal-actions`) portent DÉJÀ la mise en forme de la
      // charte. Une classe sans style est refusée par `check-classes.mjs`, et à
      // juste titre : elle ne dit rien et vieillit toute seule.


      // ── LE PLAFOND EST DIT, ET IL COMPTE LES INVITATIONS EN ATTENTE ─────────
      //    Le serveur applique EXACTEMENT la même règle (déclencheur
      //    `profiles_plafond` + fonction Edge `creer-membre`) : l'écran ne fait
      //    que dire ce que le serveur refusera. Un écran qui masquerait le bouton
      //    ne prouverait rien ; un écran qui proposerait une création impossible
      //    ferait perdre du temps au gérant.
      const plafond = plafondUtilisateurs(UI.companyPlan || 'free');
      const placesRestantes = plafond == null ? null : Math.max(0, plafond - membres.length);
      // Les invitations en attente occupent une place : le décompte doit le dire,
      // sinon l'écran annonce de la place alors que le serveur refusera.
      const invitationsVivantes = membres.filter((m) => m.invitation_en_attente).length;
      const placesOccupees = membres.filter((m) => !m.invitation_en_attente).length + invitationsVivantes;
      if (placesRestantes !== null && placesRestantes <= 0) {
        dire(tR('Votre offre permet {plafond} utilisateur(s), et l\'équipe en occupe déjà {occupees}. Passez à une offre supérieure pour ajouter quelqu\'un.', { plafond, occupees: placesOccupees }));
      }

      // ── QUI FAIT QUOI, EN UNE LIGNE, ET SOUS QUEL NOM ON LE MONTRE ─────────
      //    Le gérant a demandé « qui fait quoi » : chaque membre porte donc, sous
      //    son rôle, ce que le rôle autorise. Ce sont les droits que le SERVEUR
      //    applique (`migration-roles-equipe.sql`), pas une promesse d'écran.
      //
      //    ⚠️ CES TABLES SONT DÉCLARÉES AVANT LA LISTE DE L'ÉQUIPE, qui les LIT
      //    juste en dessous : une `const` lue avant sa ligne jetterait
      //    (« Cannot access 'identiteDe' before initialization »), et l'équipe
      //    s'afficherait vide pour tout le monde.
      const ROLE_DESCRIPTIONS = {
        gerant: trad('Tout : le parc, les plans, l\'équipe et l\'abonnement.'),
        direction: trad('Tout le quotidien comme l\'administrateur (parc, ordres de travail, équipe, stock, coûts…), sauf l\'abonnement, les comptes Direction et l\'identité légale.'),
        mecanicien: trad('Le parc et les entretiens : il ajoute, modifie et marque fait. Il ne gère pas l\'équipe.'),
        chauffeur: trad('Il consulte le parc, relève le compteur et prend la photo de sa machine. Il ne modifie rien d\'autre.'),
        achats: trad('Le stock, les fournisseurs et les commandes. Il voit les coûts, consulte le parc et ne modifie ni les machines ni les entretiens.'),
      };
      const roleDe = (role) => trad((ROLE_DROITS[role] || {}).libelle || role || '');
      const ceQuIlPeutFaire = (role) => ROLE_DESCRIPTIONS[role] || trad('Aucun droit connu : demandez au gérant de vérifier son rôle.');
      // Ce qui s'affiche comme identité : le login court quand il existe,
      // l'adresse sinon. L'adresse TECHNIQUE n'est jamais montrée au gérant —
      // elle ne veut rien dire pour lui.
      const estMembreCree = (m) => !!m.login || estAdresseTechniqueMembre(m.email);
      const identiteDe = (m) => m.login || (m.email ? String(m.email).split('@')[0] : trad('Membre'));

      // ── ★ L'ÉQUIPE, GROUPÉE PAR RÔLE : gérant → mécanicien → chauffeur ─────
      //
      //    Demandé mot pour mot : « séparer pour plus de clarté les membres de
      //    l'équipe ». Chaque groupe porte donc un EN-TÊTE, et sous chaque
      //    personne : son nom en titre, ses droits en une ligne, et — pour ceux
      //    qui ont un accès créé par le gérant — son login.
      //
      //    ⚠️ LE MOT DE PASSE N'EST PAS AFFICHÉ, ET C'EST UN CHOIX. La base n'en
      //    garde qu'une EMPREINTE : personne — pas même le gérant, pas même nous —
      //    ne peut le relire. Afficher un champ masqué ferait croire le contraire
      //    et ferait perdre du temps à tout le monde. On écrit donc la vérité
      //    (« non conservé ») et on propose le seul geste qui existe : en générer
      //    un nouveau, qui s'affiche alors UNE fois, dans la zone « Accès ».
      const LIBELLES = {
        gerant: trad('Administrateur'),
        direction: trad('Direction'),
        mecanicien: trad('Droit de gestion'),
        chauffeur: trad('Droit de saisie'),
        achats: trad('Droit d\'achat'),
        autre: trad('Autre'),
      };
      const ORDRE = ['gerant', 'direction', 'mecanicien', 'chauffeur', 'achats', 'autre'];
      const libelleDe = (role) => LIBELLES[role] || roleDe(role);
      // Le nom affiché : `prenom`/`nom` quand la base les porte, le login ou
      // l'adresse sinon. Les sièges créés AVANT la migration n'ont pas encore
      // leur prénom et leur nom : on ne les invente pas, on montre ce qu'on a.
      const morceauxDe = (m) => ({
        prenom: String(m.prenom || '').trim(),
        nom: String(m.nom || '').trim(),
      });
      const estInvitation = (m) => m.invitation_en_attente === true;
      const droitsResumes = (role) => {
        if (role === 'mecanicien') return trad('Le parc, les entretiens, les ordres de travail et les pannes');
        if (role === 'chauffeur') return trad('Les compteurs, ses ordres de travail et les pannes');
        if (role === 'achats') return trad('Le stock, les fournisseurs et les commandes');
        if (role === 'gerant') return trad('Tout, y compris l\'équipe et l\'abonnement');
        if (role === 'direction') return trad('Tout, sauf l\'abonnement et les comptes Direction');
        return trad('À confirmer');
      };
      // « 35 h », suivi de l'origine de la valeur quand elle n'est pas propre à la personne.
      const texteHeuresMembre = (profil) => {
        const c = capaciteEquipe(profil);
        const h = planningEquipeHeuresTexte(c.heures);
        if (c.origine === 'societe') return h + ' · ' + trad('valeur de l\'entreprise');
        if (c.origine === 'pays') return h + ' · ' + trad('valeur de l\'entreprise');
        return h;
      };
      const peutAgirSur = (m) => peutGererEquipe() && !m.est_moi && m.role !== 'gerant' && (m.role !== 'direction' || estAdministrateur());
      const ligneMembre = (m) => {
        const { prenom, nom } = morceauxDe(m);
        // LE NOM DE FAMILLE EN MAJUSCULES — demandé, et appliqué ici AUSSI : la
        // valeur stockée l'est à la création, mais un siège plus ancien peut
        // encore porter un nom en minuscules. L'affichage ne le laisse pas passer.
        // ⚠️ LA LANGUE SE LIT DANS LE DOCUMENT, PAS DANS LA VARIABLE `LANGUE` :
        //   les harnais extraient `preparerCarteEquipe` seule et n'emportent pas
        //   cette variable. `documentElement.lang` est posé par `changerLangue()`,
        //   il vaut « fr » par défaut, et il ne dépend de rien.
        const langueCourante = (document.documentElement && document.documentElement.lang) || 'fr';
        const prenomOk = (p) => (typeof prenomPropre === 'function' ? prenomPropre(p) : p);
        const enMajuscules = (n) => String(n || '').toLocaleUpperCase(langueCourante === 'en' ? 'en' : 'fr');
        const titrePropre = [prenomOk(prenom), enMajuscules(nom)].filter(Boolean).join(' ');
        // Le gérant n'a souvent ni prénom ni nom sur sa ligne : on reprend ceux de la société (« Contact & Alertes ») plutôt que son identifiant.
        const societeLue = UI.company || {};
        const nomDuContact = m.est_moi && typeof companyFirstName === 'function'
          ? [prenomOk(companyFirstName(societeLue)), enMajuscules(companyLastName(societeLue))].filter(Boolean).join(' ') : '';
        const titre = titrePropre || nomDuContact || nomAffiche(m);
        const role = m.role || '';
        const acces = estMembreCree(m) ? identiteDe(m) : String(m.email || trad('Invitation en attente'));
        const metier = String(m.metier || '').trim();
        const boutonHeures = heuresActives ? `
              <button type="button" class="ui-btn ui-btn-teinte" data-equipe-heures="${esc(m.id)}"><span class="material-symbols-outlined" aria-hidden="true">schedule</span>${trad('Heures par semaine')}</button>` : '';
        const actions = boutonHeures + (peutAgirSur(m) ? `
              <button type="button" class="ui-btn ui-btn-teinte" data-pw-reset="${esc(m.id)}"><span class="material-symbols-outlined" aria-hidden="true">key</span>${trad('Nouveau mot de passe')}</button>
              <button type="button" class="ui-btn ui-btn-teinte" data-equipe-role="${esc(m.id)}" data-role-actuel="${esc(role)}"><span class="material-symbols-outlined" aria-hidden="true">swap_horiz</span>${trad('Changer le droit')}</button>
              <button type="button" class="ui-btn ui-btn-teinte is-danger equipe-retirer" data-equipe-retirer="${esc(m.id)}"><span class="material-symbols-outlined" aria-hidden="true">person_remove</span>${trad('Retirer')}</button>` : '');
        // Personne n'a de bouton sur SA PROPRE ligne : on ne se rétrograde pas
        // soi-même, et le retrait de son propre compte est un autre sujet.
        const motDePasse = peutAgirSur(m) ? `<span class="ui-ligne-sous">${trad('Mot de passe : non conservé — il n\'est affiché qu\'une fois, à sa création.')}</span>` : '';
        // Une couleur par rôle, reprise des teintes déjà en usage ailleurs sur
        // cet écran (encre pour le gérant, indigo pour le mécanicien, teal pour
        // le chauffeur) — aucune couleur nouvelle.
        const teinteRole = (role === 'gerant' || role === 'direction') ? 'gerant' : (role === 'chauffeur' ? 'chauffeur' : (role === 'achats' ? 'achats' : 'mecanicien'));
        const ouvert = racine._equipeOuvert === m.id;
        const ligneFiche = (icone, libelle, valeur) => `<span class="equipe-etiquette"><span class="material-symbols-outlined" aria-hidden="true">${icone}</span>${libelle}</span><span class="equipe-valeur">${valeur}</span>`;
        const peutVoirMotDePasse = peutAgirSur(m);
        const details = `<div class="equipe-fiche">
                  ${ligneFiche('verified_user', trad('Peut faire'), esc(droitsResumes(role)))}
                  ${ligneFiche('person', trad('Login'), `<code class="equipe-login">${esc(acces)}</code><button type="button" class="equipe-copier" data-equipe-copier="${esc(acces)}" aria-label="${esc(trad('Copier le login'))}" title="${esc(trad('Copier le login'))}"><span class="material-symbols-outlined" aria-hidden="true">content_copy</span></button>`)}
                  ${metier ? ligneFiche('work', trad('Métier'), esc(metier)) : ''}
                  ${heuresActives ? ligneFiche('schedule', trad('Heures par semaine'), esc(texteHeuresMembre(m.id))) : ''}
                  ${peutVoirMotDePasse ? ligneFiche('lock', trad('Mot de passe'), `<span class="equipe-discret">${trad('Non conservé : affiché une seule fois, à la création')}</span>`) : ''}
                  ${estInvitation(m) ? ligneFiche('mail', trad('Invitation'), `<span class="equipe-discret">${trad('en attente : cette personne n\'a pas encore créé son compte.')}</span>`) : ''}
                </div>`;
        return `
            <div class="equipe-ligne${ouvert ? ' is-ouvert' : ''}" data-membre="${esc(m.id)}">
              <button type="button" class="equipe-tete" data-equipe-ouvrir="${esc(m.id)}" aria-expanded="${ouvert ? 'true' : 'false'}">
                <span class="ui-ligne-icone is-initiales is-${teinteRole}" aria-hidden="true">${esc(initialsFrom(titre))}</span>
                <span class="equipe-nom">${esc(titre)}${m.est_moi ? ` <span class="equipe-toi">(${trad('vous')})</span>` : ''}</span>
                <span class="ui-tag equipe-droit is-droit-${teinteRole}">${esc(libelleDe(role || 'autre'))}</span>
                <span class="equipe-chevron" aria-hidden="true"></span>
              </button>
              ${ouvert ? `<div class="equipe-detail">${details}${actions ? `<div class="equipe-actions">${actions}</div>` : ''}</div>` : ''}
            </div>`;
      };

      // La liste, la recherche et les filtres sont redessinés SANS relire le serveur (un clic sur une ligne, une frappe, un filtre).
      // Recherche et filtres n'apparaissent qu'à partir de 7 personnes ; en dessous, la liste reste simple.
      const FILTRES = [['tous', trad('Tous')], ['gerant', trad('Administrateur')], ['direction', trad('Direction')], ['mecanicien', trad('Gestion')], ['chauffeur', trad('Saisie')], ['achats', trad('Achat')]];
      const dessinerListe = () => {
        const q = String(racine._equipeRecherche || '').trim().toLocaleLowerCase();
        const filtre = racine._equipeFiltre || 'tous';
        const plusieurs = membres.length > 6;
        const barre = racine.querySelector('#acc-equipe-barre');
        const planningOk = typeof planningEquipeDispo === 'function' && planningEquipeDispo();
        if (barre) barre.hidden = !(peutGererEquipe() || planningOk);
        const boutonAjouter = racine.querySelector('#acc-equipe-ajouter');
        if (boutonAjouter) boutonAjouter.hidden = !peutGererEquipe();
        const blocRecherche = racine.querySelector('#acc-equipe-recherche-bloc');
        if (blocRecherche) blocRecherche.hidden = !plusieurs;
        const zoneFiltres = racine.querySelector('#acc-equipe-filtres');
        if (zoneFiltres) {
          zoneFiltres.hidden = !plusieurs;
          zoneFiltres.innerHTML = FILTRES.filter(([k]) => k === 'tous' || membres.some((m) => (m.role || 'autre') === k))
            .map(([k, l]) => `<button type="button" class="ui-puce${filtre === k ? ' is-actif' : ''}" data-equipe-filtre="${k}">${esc(l)}</button>`).join('');
        }
        const texteDe = (m) => { const { prenom, nom } = morceauxDe(m); return [prenom, nom, identiteDe(m), m.metier].join(' ').toLocaleLowerCase(); };
        const visibles = membres
          .filter((m) => (filtre === 'tous' || (m.role || 'autre') === filtre) && (!q || texteDe(m).includes(q)))
          .sort((a, b) => (ORDRE.indexOf(a.role || 'autre') - ORDRE.indexOf(b.role || 'autre')) || texteDe(a).localeCompare(texteDe(b)));
        liste.innerHTML = visibles.length
          ? `<div class="ui-liste equipe-liste">${visibles.map(ligneMembre).join('')}</div>${(q || filtre !== 'tous') ? `<div class="ui-aide">${tR('{n} personne(s) sur {total}', { n: visibles.length, total: membres.length })}</div>` : ''}`
          : (membres.length
            ? `<p class="ui-aide">${trad('Personne ne correspond.')}</p>`
            : `<p class="ui-aide">${trad('Personne pour l\'instant : cliquez sur « Ajouter » pour créer un accès ou inviter quelqu\'un.')}</p>`);
      };
      dessinerListe();

      // ★ LES BOUTONS SONT ÉCOUTÉS SUR LEUR ZONE, JAMAIS UN PAR UN.
      //
      //   LE DÉFAUT QUE CELA CORRIGE, ET QUI ÉTAIT RÉEL. La liste des membres est
      //   réécrite EN ENTIER (`liste.innerHTML = …`) à chaque relecture, et une
      //   relecture suit chaque création, chaque changement de rôle, chaque
      //   retrait. Les boutons étaient câblés un par un, juste après la relecture
      //   qui les avait fabriqués : les boutons nés d'une relecture ULTÉRIEURE
      //   n'avaient donc AUCUN écouteur —
      //
      //     · « Générer un nouveau mot de passe » ne faisait plus rien ;
      //     · le second clic sur « Créer le membre » ne rappelait plus le serveur
      //       (le bouton avait été remplacé, avec son écouteur).
      //
      //   Un écouteur posé sur la ZONE survit à toutes les réécritures de son
      //   contenu : le clic remonte du bouton vers la zone, qui regarde ce qui a
      //   été touché. On ne câble donc plus des boutons, mais les trois zones que
      //   la carte ne remplace pas (elles sont écrites une seule fois).
      const boutonTouche = (evenement, selecteur) => {
        const cible = evenement && evenement.target;
        if (!cible || typeof cible.closest !== 'function') return null;
        const bouton = cible.closest(selecteur);
        return bouton && racine.contains(bouton) ? bouton : null;
      };
      // `type` vaut « click » par défaut. Le formulaire en a besoin d'un autre :
      // « change », pour le choix « Autre » qui dévoile ses deux options. On
      // RETIRE le type qu'on avait posé, pas « click » en dur — sinon un écouteur
      // « change » resterait accroché à une zone réécrite, à chaque relecture.
      const cabler = (zone, cle, selecteur, action, type = 'click') => {
        if (!zone) return;
        const ancien = racine[cle];
        if (ancien && ancien.gestionnaire) ancien.zone.removeEventListener(ancien.type || 'click', ancien.gestionnaire);
        const gestionnaire = (evenement) => {
          const bouton = boutonTouche(evenement, selecteur);
          // APPEL PROTÉGÉ : un écouteur qui survit ne doit jamais jeter — une
          // exception ici emporterait tout le câblage qui suit.
          if (bouton) action?.(bouton, evenement);
        };
        zone.addEventListener(type, gestionnaire);
        racine[cle] = { zone, gestionnaire, type };
      };
      // ⚠️ LE SÉLECTEUR EST « button », ET RIEN DE PLUS. Un sélecteur de
      //   DESCENDANCE (« [data-membre] button ») désignerait la même chose dans un
      //   navigateur, mais le DOM simulé des tests ne remonte la chaîne que
      //   lorsque les éléments sont DIRECTEMENT imbriqués : avec la `div`
      //   `modal-actions` interposée par le gabarit, le bouton n'était pas
      //   reconnu, et le clic ne faisait rien — un défaut du harnais, pas de la
      //   page, mais qui masquait le vrai. Ce sont les attributs `data-…` du
      //   bouton lui-même qui disent lequel des trois gestes a été touché.
      // La garde de rôle est relue À CHAQUE CLIC : un écouteur survivant ne doit
      // jamais laisser passer une action que l'écran vient de retirer.
      cabler(liste, '_equipeListeCablee', 'button', (bouton) => {
        if (!peutGererEquipe()) return;
        if (bouton.hasAttribute('data-equipe-copier')) {
          const login = bouton.getAttribute('data-equipe-copier') || '';
          const copie = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(login) : Promise.reject(new Error('copie indisponible'));
          copie.then(() => showToast(trad('Login copié')), () => showToast(trad('Copie impossible : sélectionnez le login et copiez-le.')));
          return;
        }
        if (bouton.hasAttribute('data-equipe-ouvrir')) {
          const id = bouton.getAttribute('data-equipe-ouvrir');
          racine._equipeOuvert = racine._equipeOuvert === id ? null : id;     // une seule ligne ouverte à la fois
          dessinerListe();
          return;
        }
        if (bouton.hasAttribute('data-pw-reset')) relancerLeMotDePasse.call(bouton);
        else if (bouton.hasAttribute('data-equipe-role')) changerLeRole.call(bouton);
        else if (bouton.hasAttribute('data-equipe-retirer')) retirerLeMembre.call(bouton);
        else if (bouton.hasAttribute('data-equipe-heures')) {
          const ligne = bouton.closest('[data-membre]');
          modifierLesHeures(bouton.getAttribute('data-equipe-heures'), ligne && ligne.querySelector('.equipe-nom') ? ligne.querySelector('.equipe-nom').textContent.trim() : '');
        }
      });
      // Raccourcis : le planning de l'équipe, et les heures par défaut de la société.
      cabler(racine.querySelector('#acc-equipe-raccourcis'), '_equipeRaccourcisCables', 'button', (b) => {
        if (b.id === 'acc-equipe-planning') { UI.agendaVue = 'equipe'; goTo('agenda'); }
        else if (b.id === 'acc-equipe-heures-defaut') modifierLesHeures(null, '');
      });

      // Filtres par droit, recherche, et fenêtre d'ajout : mêmes principes — on écoute la ZONE, jamais un bouton qui sera réécrit.
      const ajout = racine.querySelector('#acc-equipe-ajout');
      const ouvrirAjout = () => {
        if (!ajout) return;
        const ancien = ajout.querySelector('#acc-equipe-ajout-msg');
        if (ancien) ancien.textContent = '';   // pas de message resté d'une ouverture précédente
        ajout.hidden = false;
      };
      cabler(racine.querySelector('#acc-equipe-filtres'), '_equipeFiltresCables', 'button', (b) => {
        racine._equipeFiltre = b.getAttribute('data-equipe-filtre') || 'tous';
        racine._equipeOuvert = null;
        dessinerListe();
      });
      cabler(racine.querySelector('#acc-equipe-recherche-bloc'), '_equipeRechercheCablee', 'input', (champ) => {
        racine._equipeRecherche = champ.value;
        racine._equipeOuvert = null;
        dessinerListe();
      }, 'input');
      cabler(racine.querySelector('#acc-equipe-barre'), '_equipeAjouterCable', 'button', (b) => { if (b.id === 'acc-equipe-ajouter' && peutGererEquipe()) ouvrirAjout(); });
      cabler(ajout, '_equipeAjoutFermerCable', 'button', (b) => { if (b.hasAttribute('data-equipe-fermer-ajout')) ajout.hidden = true; });

      // ── LA CRÉATION DIRECTE, EN PREMIER ───────────────────────────────────
      //    Un mécanicien d'atelier n'a pas d'e-mail : l'invitation par lien est
      //    un fonctionnement de bureau. Le gérant remplit donc un prénom, un nom
      //    et un rôle, et le SERVEUR fabrique le login et le mot de passe.
      //    Aucun identifiant n'est demandé au gérant : il en inventerait un avec
      //    un accent, ou en double.
      //
      //    Le formulaire n'est écrit QUE pour un gérant, et l'écouteur qui suit
      //    est PROTÉGÉ (`?.`) : `verifier-ecouteurs-orphelins.mjs` refuse un
      //    écouteur nu sur un élément rendu conditionnellement, et il a raison —
      //    l'écran d'un mécanicien doit rester câblé de bout en bout.
      const zoneCreation = racine.querySelector('#acc-equipe-creation');
      if (zoneCreation) {
        zoneCreation.innerHTML = peutGererEquipe() ? `
          <div class="ui-groupe">
            <div class="ui-groupe-tete">
              ${picto('ajoutPersonne')}
              <span class="ui-groupe-titre">${trad('Ajouter un membre direct')}</span>
              <span class="ui-tag">${trad('Identifiant auto')}</span>
            </div>
            <p class="ui-aide">${trad('Pour un membre de l\'équipe qui n\'a pas d\'e-mail : indiquez son prénom et son nom, le serveur crée son accès et vous donne son login et son mot de passe.')}</p>
            <div class="ui-grille">
              <div class="ui-champ-groupe">
                <label class="ui-etiquette" for="acc-membre-prenom">${trad('Prénom')}</label>
                <input id="acc-membre-prenom" class="ui-champ" autocomplete="off" placeholder="${trad('Jean')}">
              </div>
              <div class="ui-champ-groupe">
                <label class="ui-etiquette" for="acc-membre-nom">${trad('Nom')}</label>
                <input id="acc-membre-nom" class="ui-champ majuscules" autocapitalize="characters" autocomplete="off" placeholder="${trad('DUPONT')}">
              </div>
            </div>
            <div class="ui-aide">${trad('Le nom de famille est écrit en MAJUSCULES sur la fiche. Le login, lui, reste en minuscules : c\'est un identifiant.')}</div>
            <div class="ui-champ-groupe">
              <label class="ui-etiquette" for="acc-membre-metier">${trad('Métier (facultatif)')}</label>
              <input id="acc-membre-metier" class="ui-champ" autocomplete="off" placeholder="${trad('Chef d\'atelier, soudeur, comptable…')}">
              <span class="ui-aide">${trad('Le métier est un libellé libre : il s\'affiche sur la fiche, et il ne change AUCUN droit.')}</span>
            </div>
            <div class="ui-champ-groupe">
              <label class="ui-etiquette" for="acc-membre-role">${trad('Ce qu\'il peut faire dans l\'application')}</label>
              <select id="acc-membre-role" class="ui-selecteur is-plein" data-equipe-role-select>
                <option value="mecanicien">${trad('Droit de gestion')}</option>
                <option value="chauffeur">${trad('Droit de saisie')}</option>
                <option value="achats">${trad('Droit d\'achat')}</option>
                ${estAdministrateur() ? `<option value="direction">${trad('Direction')}</option>` : ''}
              </select>
            </div>
            ${estAdministrateur() ? `<div class="ui-aide">${trad('Direction : fait tout le quotidien comme vous (ordres de travail, équipe, stock, coûts…), mais ne gère ni l\'abonnement ni les comptes Direction.')}</div>` : ''}
            <div class="ui-aide">${trad('Droit de gestion : tient le parc, les entretiens, les ordres de travail et les pannes. Droit de saisie : consulte le parc, relève le compteur, prend la photo de sa machine, signale une panne et traite les ordres qui lui sont assignés. Droit d\'achat : gère le stock, les fournisseurs et les commandes, voit les coûts. Aucun des trois ne gère l\'équipe.')}</div>
            <div><button type="button" class="ui-btn ui-btn-plein" id="acc-membre-creer">${trad('Créer le membre')}</button></div>
          </div>
          <div id="acc-membre-acces"></div>` : '';
      }

      if (!peutGererEquipe()) {
        // Le rôle et l'offre ont été relus juste avant : on ne dit donc la raison
        // que si elle est vraie. Le refus, lui, viendra du serveur de toute façon.
        //
        // ⚠️ LA RAISON DE L'INTERDICTION EST ÉCRITE, pas seulement le bouton
        // masqué : « Seul le gérant… ». Un écran muet laisse croire à une panne.
        // ?. : la carte de l'équipe existait avant ce correctif (un DOM simulé
        // peut ne pas porter la zone de création) ; un écran sans cette zone doit
        // rester câblé de bout en bout, pas jeter.
        if (zoneCreation) zoneCreation.innerHTML = '';
        zoneInvitation.innerHTML = `<p class="ui-aide">${trad('Seul le gérant peut inviter quelqu\'un, changer un rôle ou retirer un membre.')}</p>`;
        return;
      }

      zoneInvitation.innerHTML = `
        <div class="ui-champ-groupe">
          <span class="ui-etiquette">${trad('Inviter quelqu\'un par e-mail')}</span>
          <p class="ui-aide">${trad('Pour un chef d\'équipe, un comptable ou quelqu\'un qui a une adresse : la personne reçoit un lien et crée son compte elle-même.')}</p>
          ${placesRestantes === 0 ? `<p class="ui-aide">${tR('Votre offre permet {plafond} utilisateur(s), et l\'équipe les occupe déjà. Passez à une offre supérieure pour inviter.', { plafond }) }</p>` : ''}
        </div>
        <div class="ui-grille">
          <div class="ui-champ-groupe">
            <label class="ui-etiquette" for="acc-invite-email">${trad('E-mail de la personne')}</label>
            <input id="acc-invite-email" class="ui-champ" type="email" autocomplete="off">
          </div>
          <div class="ui-champ-groupe">
            <label class="ui-etiquette" for="acc-invite-role">${trad('Droit d\'accès')}</label>
            <select id="acc-invite-role" class="ui-selecteur is-plein">
              <option value="mecanicien">${trad('Droit de gestion')}</option>
              <option value="chauffeur">${trad('Droit de saisie')}</option>
              <option value="achats">${trad('Droit d\'achat')}</option>
              ${estAdministrateur() ? `<option value="direction">${trad('Direction')}</option>` : ''}
            </select>
          </div>
        </div>
        <div><button type="button" class="ui-btn ui-btn-pastille" id="acc-invite-envoyer">${trad('Créer l\'invitation')}</button></div>
        <div id="acc-invite-resultat"></div>`;

      // ── CRÉER LE MEMBRE : c'est le SERVEUR qui fabrique le login ───────────
      //    L'écran n'envoie que le prénom, le nom et le rôle. Le login et le mot
      //    de passe reviennent UNE SEULE FOIS : ils ne sont ni stockés, ni
      //    relisibles ensuite. La liste est ensuite RELUE DEPUIS LE SERVEUR —
      //    jamais recomposée à la main à partir de ce qu'on croit avoir créé.
      async function creerLeMembre() {
        const prenom = (typeof prenomPropre === 'function' ? prenomPropre : (p) => p)((racine.querySelector('#acc-membre-prenom')?.value || '').trim());
        // LE NOM DE FAMILLE PART EN MAJUSCULES. Le champ les affiche déjà
        // (`class="majuscules"`), mais une valeur COLLÉE dans le champ ne passe
        // par aucune frappe : la normalisation se fait donc ici, à l'envoi, comme
        // pour la marque et le modèle d'une machine. Le serveur, lui, la refait —
        // c'est lui qui a le dernier mot.
        const nom = (racine.querySelector('#acc-membre-nom')?.value || '').trim().toUpperCase();
        const metier = (racine.querySelector('#acc-membre-metier')?.value || '').trim();
        // ★ LES DROITS, ET EUX SEULS, DÉCIDENT DU RÔLE ENREGISTRÉ. L'application
        //   n'a que DEUX niveaux de droits (`mecanicien`, `chauffeur`) : le choix
        //   « Autre » n'invente donc pas un troisième rôle — il demande lequel des
        //   deux, en clair, et c'est celui-là qui part. Le MÉTIER, lui, est un
        //   libellé noté à part, qui ne change rien aux droits.
        const choix = racine.querySelector('#acc-membre-role')?.value || 'mecanicien';
        const droitsAutre = racine.querySelector('input[name="acc-membre-droits"]:checked');
        const role = choix === 'autre'
          ? ((droitsAutre && droitsAutre.value) || 'mecanicien')
          : choix;
        // La zone des identifiants est HORS du formulaire de création : la relecture
        // de la carte ne l'efface donc pas, et le mot de passe — qui n'existe
        // qu'à cet instant — reste lisible par le gérant.
        const zone = racine.querySelector('#acc-membre-acces');
        dire('');
        if (!prenom || !nom) { dire(trad('Indiquez le prénom ET le nom.'), true); return; }
        if (zone) zone.innerHTML = `<p class="ui-aide">${trad('Création du compte…')}</p>`;
        try {
          const { data, error } = await sb.functions.invoke('creer-membre', {
            method: 'POST',
            body: { prenom, nom, metier, role },
          });
          if (error) throw new Error(await functionErrorMessage(error, trad('création impossible')));
          if (!data || data.ok !== true) throw new Error((data && data.error) || trad('création impossible'));
          // ⚠️ L'ORDRE COMPTE : la carte est RELUE d'abord (la liste doit montrer le
          // nouveau membre), et les identifiants s'affichent ENSUITE dans la zone
          // FRAÎCHE. Les afficher avant la relecture ne servait à rien : la
          // relecture réécrit le formulaire, donc le noeud qui portait le mot de
          // passe était détaché — le gérant ne voyait RIEN, et le mot de passe
          // était perdu (c'est le seul moment où il existe).
          dire(trad('Membre créé.'));
          await preparerCarteEquipe(racine);
          afficherIdentifiants(
            racine.querySelector('#acc-membre-acces'),
            data,
            tR('Accès de {nom}', { nom: prenom + ' ' + nom }),
          );
        } catch (err) {
          // Le refus du SERVEUR est affiché tel quel : plafond atteint, rôle
          // refusé, session expirée. On ne le réécrit pas.
          if (zone) zone.innerHTML = '';
          dire(String((err && err.message) || err), true);
        }
      }

      // ── GÉNÉRER UN NOUVEAU MOT DE PASSE ───────────────────────────────────
      //    Indispensable : un mécanicien n'a pas d'e-mail, donc pas de « mot de
      //    passe oublié ». Le gérant lit le nouveau mot de passe à la personne,
      //    devant l'atelier : il doit donc l'avoir SOUS LES YEUX.
      //
      //    ⚠️ L'ORDRE COMPTE, ET C'EST LE MÊME DÉFAUT QUE POUR LA CRÉATION. La
      //    liste des membres est réécrite EN ENTIER à chaque relecture : écrire
      //    le mot de passe dans une ligne AVANT `preparerCarteEquipe` le faisait
      //    disparaître avec la ligne remplacée — le gérant ne voyait rien, alors
      //    que le mot de passe venait d'être changé et n'existe plus nulle part.
      //    Un gérant qui ne l'a pas lu doit donc en régénérer un autre, sans
      //    jamais savoir pourquoi. On relit D'ABORD, on affiche ENSUITE — dans la
      //    zone des identifiants, qui est HORS de la liste et survit à la
      //    relecture. La ligne du membre garde, elle, un rappel visible pour que
      //    le gérant sache OÙ le mot de passe a été régénéré.
      async function relancerLeMotDePasse() {
        const bouton = this;
        const membre = bouton.getAttribute('data-pw-reset');
        const ligne = bouton.closest('[data-membre]');
        dire('');
        if (ligne) ligne.innerHTML = `<p class="ui-aide">${trad('Nouveau mot de passe…')}</p>`;
        try {
          const { data, error } = await sb.functions.invoke('creer-membre', {
            method: 'POST',
            body: { mode: 'reinitialiser', membre },
          });
          if (error) throw new Error(await functionErrorMessage(error, trad('réinitialisation impossible')));
          if (!data || data.ok !== true) throw new Error((data && data.error) || trad('réinitialisation impossible'));
          await preparerCarteEquipe(racine);
          // ★ ON PARLE APRÈS LA RELECTURE, ET PAS AVANT. `preparerCarteEquipe`
          //   annonce lui-même le plafond atteint, et ce message ÉCRASE celui
          //   qu'on venait de poser : le gérant lisait « ton offre est pleine »
          //   au lieu de « nouveau mot de passe généré ». C'est la même règle que
          //   pour l'affichage — relire d'abord, parler ensuite.
          dire(trad('Nouveau mot de passe généré.'));
          // La zone des identifiants est RELUE après le re-rendu (le noeud d'avant
          // a pu être remplacé) : on écrit donc dans le noeud VIVANT.
          const zone = racine.querySelector('#acc-membre-acces');
          if (zone) {
            afficherIdentifiants(zone, data, tR('Nouveau mot de passe de {login}', { login: data.login || '' }));
            ouvrirAjout();          // la zone des identifiants est dans la fenêtre d'ajout : on l'ouvre pour que le gérant le lise
          }
          // Le rappel, DANS la ligne du membre : le gérant voit tout de suite de
          // qui l'on parle. Il ne contient PAS le mot de passe — celui-ci n'est
          // écrit qu'une fois, dans la zone ci-dessus.
          const ligneVive = racine.querySelector(`[data-membre="${membre}"]`);
          if (ligneVive) {
            ligneVive.innerHTML = `<p class="ui-aide">${tR('Nouveau mot de passe généré pour {login} : il est affiché dans la fenêtre « Accès » qui vient de s\'ouvrir.', { login: esc(identiteDe({ login: data.login })) })}</p>`;
          }
        } catch (err) {
          await preparerCarteEquipe(racine);
          // Même raison que ci-dessus : le refus du SERVEUR est dit APRÈS la
          // relecture, sinon il serait recouvert par le message du plafond.
          dire(String((err && err.message) || err), true);
        }
      }

      // ── LES IDENTIFIANTS, EN GROS, UNE SEULE FOIS ──────────────────────────
      //    Le mot de passe est dans un champ de mot de passe : il ne s'affiche
      //    pas à l'épaule de quelqu'un qui passe, et le bouton « Afficher » (déjà
      //    posé pour toute la page sur `.toggle-pw-btn`) le montre au gérant au
      //    moment où il le lit. Le bouton de copie est LÀ AUSSI : c'est le geste
      //    réel — on colle l'identifiant dans un message ou un carnet.
      function identifiantsMembre(data, titre) {
        const login = String((data && data.login) || '');
        const motDePasse = String((data && data.mot_de_passe) || '');
        const texte = tR('KALEA — {titre}\nLogin : {login}\nMot de passe : {motDePasse}\nConnexion : https://kalea.pro', {
          titre: titre || trad('Accès'),
          login,
          motDePasse,
        });
        return `
          <div class="ui-groupe">
            <span class="ui-etiquette">${esc(titre || trad('Accès'))}</span>
            <div class="ui-champ-groupe">
              <span class="ui-aide">${trad('Identifiant de connexion')}</span>
              <div class="ui-valeur">${esc(login)}</div>
            </div>
            <div class="ui-champ-groupe">
              <span class="ui-aide">${trad('Mot de passe')}</span>
              <div class="password-wrap">
                <input class="ui-champ" type="password" value="${esc(motDePasse)}" readonly aria-label="${trad('Mot de passe')}">
                <button type="button" class="toggle-pw-btn" aria-pressed="false">${trad('Afficher')}</button>
              </div>
            </div>
            <p class="ui-aide">${trad('Notez-les maintenant : le mot de passe ne sera plus affiché. Vous pouvez en générer un nouveau à tout moment.')}</p>
            <div><button type="button" class="ui-btn ui-btn-pastille" data-copier-access="${esc(texte)}">${trad('Copier le login et le mot de passe')}</button></div>
          </div>`;
      }

      function afficherIdentifiants(zone, data, titre) {
        if (!zone) return;
        zone.innerHTML = identifiantsMembre(data, titre);
      }

      // ── L'INVITATION PAR E-MAIL reste, en second ──────────────────────────
      async function creerLInvitation() {
        const email = (racine.querySelector('#acc-invite-email')?.value || '').trim();
        const role = racine.querySelector('#acc-invite-role')?.value || 'mecanicien';
        const resultat = racine.querySelector('#acc-invite-resultat');
        dire('');
        if (resultat) resultat.innerHTML = `<p class="ui-aide">${trad('Création de l\'invitation…')}</p>`;
        try {
          const { data, error } = await sb.rpc('inviter_membre', { p_email: email, p_role: role });
          if (error) throw error;
          const ligne = Array.isArray(data) ? data[0] : data;
          const code = ligne && ligne.code ? ligne.code : '';
          const lien = lienInvitation(code);
          const sujet = tR('Invitation à rejoindre {societe} sur KALEA', { societe: UI.company?.name || UI.companyName || '' });
          if (resultat) {
            resultat.innerHTML = `
              <div class="ui-champ-groupe">
                <span class="ui-etiquette">${trad('Lien à transmettre')}</span>
                <div class="ui-valeur" id="acc-invite-lien" style="word-break:break-all;font-size:13px;">${esc(lien)}</div>
                <p class="ui-aide">${tR('Valable jusqu\'au {date}. La personne crée son compte en le conservant : elle rejoindra la société automatiquement.', { date: esc(String((ligne && ligne.expire_le) || '').slice(0, 10)) })}</p>
              </div>
              <div><a class="ui-btn ui-btn-pastille" id="acc-invite-mailto" href="mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corpsInvitation(lien))}" style="text-decoration:none;">${trad('Envoyer l\'invitation par e-mail')}</a></div>`;
          }
          dire(trad('Invitation créée.'));
        } catch (err) {
          // Le refus du SERVEUR est affiché tel quel : plafond atteint, adresse
          // déjà membre, rôle inconnu. On ne le réécrit pas.
          if (resultat) resultat.innerHTML = '';
          dire(String((err && err.message) || err), true);
        }
      }

      // Changer un droit : une fenêtre propose les trois droits (le droit actuel est coché), puis le serveur applique le choix et la liste est relue.
      // Avant, le bouton faisait passer la personne au droit SUIVANT sans rien demander : on ne savait ni lequel, ni pourquoi.
      async function changerLeRole() {
        const bouton = this;
        const profil = bouton.getAttribute('data-equipe-role');
        const actuel = bouton.getAttribute('data-role-actuel');
        const ligne = bouton.closest('[data-membre]');
        const qui = ligne && ligne.querySelector('.equipe-nom') ? ligne.querySelector('.equipe-nom').textContent.trim() : '';
        const droits = estAdministrateur() ? ['direction', 'mecanicien', 'chauffeur', 'achats'] : ['mecanicien', 'chauffeur', 'achats'];
        if (typeof habMiniFormulaire !== 'function') { dire(trad('Fenêtre de choix indisponible : rechargez la page.'), true); return; }
        const choix = await habMiniFormulaire({
          titre: trad('Changer le droit'), sousTitre: qui, symbole: 'manage_accounts', etape: trad('Équipe'), bouton: trad('Enregistrer'),
          champs: [{ id: 'droit', etiquette: trad('Droit d\'accès'), type: 'liste', options: droits.map((r) => [r, libelleDe(r)]), valeur: droits.includes(actuel) ? actuel : 'mecanicien',
            aide: trad('Droit de gestion : parc, entretiens, ordres de travail et pannes. Droit de saisie : compteurs, ses ordres et les pannes. Droit d\'achat : stock, fournisseurs, commandes et coûts.') }],
          valider: async (v) => {
            if (v.droit === actuel) return trad('C\'est déjà son droit : choisissez-en un autre.');
            const { error } = await sb.rpc('changer_role_membre', { p_profil: profil, p_role: v.droit });
            return error ? String(error.message || error) : null;
          },
        });
        if (!choix) return;
        dire(trad('Droit modifié.'));
        showToast(trad('Droit modifié.'));
        await preparerCarteEquipe(racine);
      }

      // Heures par semaine : une personne (profil) ou la valeur par défaut de la société (profil null). Vide = on reprend le niveau au-dessus.
      async function modifierLesHeures(profil, nom) {
        if (!peutGererEquipe() || typeof habMiniFormulaire !== 'function') return;
        const trouve = (UI.capacitesEquipe || []).find((x) => (profil ? x.profil_id && String(x.profil_id) === String(profil) : !x.profil_id));
        const actuel = trouve ? Number(trouve.heures_semaine) : null;
        const niveauDessus = profil ? capaciteEquipe(null) : { heures: capaciteDuPays() };
        const choix = await habMiniFormulaire({
          titre: trad('Heures par semaine'), sousTitre: nom || trad('Par défaut, pour toute la société'), symbole: 'schedule', etape: trad('Équipe'), bouton: trad('Enregistrer'),
          champs: [{ id: 'heures', etiquette: profil ? trad('Heures par semaine') : trad('Par défaut, pour toute la société'), type: 'nombre', borne: [1, 80, 0.5], valeur: actuel ?? '',
            aide: tR('Vide : valeur par défaut ({h}). Le planning de l\'équipe s\'en sert pour signaler une semaine trop chargée.', { h: planningEquipeHeuresTexte(niveauDessus.heures) }) }],
          valider: async (v) => {
            const texte = String(v.heures).replace(',', '.').trim();
            const n = texte === '' ? null : Number(texte);
            if (n !== null && (!Number.isFinite(n) || n < 1 || n > 80)) return trad('Heures par semaine : entre 1 et 80.');
            if (n === actuel) return null;
            const { error } = await sb.rpc('capacite_equipe_definir', { p_profil: profil, p_heures: n });
            return error ? String(error.message || error) : null;
          },
        });
        if (!choix) return;
        showToast(trad('Heures enregistrées.'));
        await preparerCarteEquipe(racine);
      }

      // Retirer : UNE confirmation (la personne garde son compte, rien n'est effacé), qui
      // dit ce qui va se passer, pas seulement « êtes-vous sûr ».
      async function retirerLeMembre() {
        const bouton = this;
        const profil = bouton.getAttribute('data-equipe-retirer');
        if (!window.confirm(trad('Retirer cette personne de la société ? Elle perd l\'accès au parc, mais garde son compte et son mot de passe.'))) return;
        dire(trad('Retrait…'));
        try {
          const { error } = await sb.rpc('retirer_membre', { p_profil: profil });
          if (error) throw error;
          dire(trad('Personne retirée de la société.'));
          await preparerCarteEquipe(racine);
        } catch (err) { dire(String((err && err.message) || err), true); }
      }

      // ── LE CÂBLAGE, À LA FIN, SUR LES ÉLÉMENTS QUI VIENNENT D'ÊTRE ÉCRITS ──
      //    Le formulaire de création n'existe QUE pour un gérant (garde ci-dessus
      //    avec retour) : son écouteur est donc PROTÉGÉ. Les autres boutons
      //    existent à cette ligne, dans le même gabarit que leurs données.
      // Le formulaire est réécrit à chaque relecture : on écoute donc sa ZONE, pas
      // le bouton. `cabler` sort sans rien faire si la zone est absente : elle
      // n'existe QUE pour un gérant (garde ci-dessus, avec retour), et
      // `verifier-ecouteurs-orphelins` refuse un écouteur nu sur un élément rendu
      // conditionnellement.
      cabler(zoneCreation, '_equipeCreationCablee', '#acc-membre-creer', () => {
        if (peutGererEquipe()) creerLeMembre();
      });
      // ★ LE CHOIX « AUTRE » MONTRE SES DEUX OPTIONS, ET RIEN D'AUTRE. Le
      //   formulaire est réécrit à chaque relecture : on écoute donc la ZONE (le
      //   `change` remonte du `select` vers elle), jamais le `select` lui-même —
      //   c'est la même règle que pour les boutons de la liste.
      cabler(zoneCreation, '_equipeCreationCableeChange', '#acc-membre-role', () => {
        const choix = racine.querySelector('#acc-membre-role');
        const blocAutre = racine.querySelector('#acc-membre-droits-autre');
        if (!choix || !blocAutre) return;
        blocAutre.hidden = choix.value !== 'autre';
      }, 'change');
      // L'invitation par e-mail : la zone est réécrite à chaque relecture, et
      // vidée pour un non-gérant — même traitement.
      cabler(zoneInvitation, '_equipeInvitationCablee', '#acc-invite-envoyer', () => {
        if (peutGererEquipe()) creerLInvitation();
      });
    }

    // Les plafonds d'utilisateurs de la grille (levée des plafonds, décision du 2026-10-27) : Gratuit et Starter 1 ; Business et
    // Enterprise illimités. Ce n'est qu'un AFFICHAGE : le serveur applique la même règle par déclencheur
    // (`verifier_plafond_utilisateurs`), et c'est lui qui a le dernier mot.
    function plafondUtilisateurs(plan) {
      if (plan === 'business' || plan === 'pro' || plan === 'paid' || plan === 'enterprise' || plan === 'unlimited') return null;
      return 1;
    }

    // L'adresse d'invitation : celle que l'invité ouvre. Le chemin servi de
    // l'application est `app.html` (voir signal/README.md) ; en local, le fichier
    // s'appelle index.html — on prend le nom réellement servi.
    function lienInvitation(code) {
      // ⚠️ LE REPLI NE SUPPOSE PLUS « index.html ». L'adresse servie est
      //   `app.html` (voir signal/README.md) : annoncer « index.html » à un gérant
      //   qui copie le lien lui ferait envoyer une adresse qui n'existe pas sur le
      //   site publié. Le nom réellement servi reste prioritaire ; à défaut de
      //   pouvoir le lire, on retombe sur `app.html`.
      const chemin = (location && location.pathname) || '';
      const fichier = /app\.html$/.test(chemin) ? 'app.html' : (/(^|\/)index\.html$/.test(chemin) ? 'index.html' : 'app.html');
      return new URL(fichier + '?invitation=' + encodeURIComponent(code), location.href).href;
    }

    // Ce que dit l'e-mail : le lien, et quoi en faire. Rien d'autre — pas de
    // promesse, pas de délai inventé.
    function corpsInvitation(lien) {
      return [
        trad('Bonjour,'),
        '',
        trad('Voici le lien pour rejoindre notre société sur KALEA :'),
        lien,
        '',
        trad('Ouvrez-le : si vous n\'avez pas encore de compte, vous pouvez le créer — le lien est conservé.'),
      ].join('\n');
    }

    wireChampTelephone(root, 'acc-phone');

    // Connexion sans mot de passe : la carte n'existe que dans l'application
    // native, et son contenu (ce que le téléphone annonce) demande une
    // vérification asynchrone du greffon. Elle se remplit donc après l'affichage.
    preparerCarteBiometrie(root);

    // Verrouillage et reconnexion : la carte n'existe que dans l'application
    // native, et son contenu (ce que le téléphone accepte) demande une
    // vérification asynchrone du greffon. Elle se remplit donc après l'affichage.
    preparerCarteBiometrie(root);

    const message = (el, texte, erreur) => {
      if (!el) return;
      el.textContent = texte;
      el.style.color = erreur ? 'var(--late)' : 'var(--ok)';
    };

    // Les informations de la société se modifient ici. La fonction SQL ne touche
    // QUE les champs envoyés (NULL = ne pas toucher, chaîne vide = effacer) :
    // cet appel n'efface donc ni le téléphone ni le contact.
    root.querySelector('#acc-save-societe')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      const msg = root.querySelector('#acc-societe-msg');
      const admin = estAdministrateur();                      // la Direction ne touche ni au nom, ni à l'immatriculation, ni au pays
      const nom = root.querySelector('#acc-name').value.trim();
      const activite = root.querySelector('#acc-activity').value;
      const rcs = root.querySelector('#acc-reg').value.trim();
      btn.disabled = true;
      btn.textContent = trad('Enregistrement…');
      try {
        if (admin && !nom) throw new Error(trad('Le nom de la société ne peut pas être vide.'));
        const { error } = await sb.rpc('update_my_company', {
          p_name: admin ? nom : null,
          p_activity: activite || '',
          p_registration_number: admin ? (rcs || '') : null,
        });
        if (error) throw error;
        const pays = admin ? root.querySelector('#acc-pays')?.value : null;
        if (pays && SCHEMA.hasCountry) {
          const { error: errPays } = await sb.rpc('update_my_country', { p_country: pays });
          if (errPays) throw errPays;
          UI.company.country = pays;
        }

        if (admin) {
          UI.company.name = nom;
          UI.company.registrationNumber = rcs || null;
          UI.companyName = nom;
        }
        UI.company.activity = activite || null;
        showToast(trad('Société mise à jour'));
        renderApp();
      } catch (err) {
        message(msg, trad('Erreur :') + ' ' + (err.message || err), true);
        btn.disabled = false;
        btn.textContent = trad('Enregistrer');
      }
    });

    // La devise a SON bouton, jamais celui du pays. Deux cas selon que la société a déjà des montants enregistrés (définition unique côté serveur :
    // societe_a_des_donnees_financieres) :
    //   - aucun montant : changement simple, rien à convertir (update_my_tco_settings) ;
    //   - des montants : plus de conversion en libre-service. Le changement se fait avec le support (taux accepté par écrit, copie de sauvegarde,
    //     journal) : le bouton ouvre une demande d'assistance toute prête. Si le serveur ne répond pas, on suppose « des montants » (cas prudent).
    const selectDevise = root.querySelector('#acc-devise');
    if (selectDevise) {
      const blocDevise = root.querySelector('#acc-devise-bloc');
      const texteDevise = root.querySelector('#acc-devise-texte');
      const boutonDevise = root.querySelector('#acc-devise-appliquer');
      const deviseActuelle = () => (UI.company && UI.company.currency) || 'EUR';
      let mode = null; // 'simple' | 'support'
      const modeDevise = async () => {
        const { data, error } = await sb.rpc('ma_societe_a_des_donnees_financieres');
        const aDesMontants = error ? true : data !== false;
        return aDesMontants ? 'support' : 'simple';
      };
      const majBlocDevise = async () => {
        const nouvelle = selectDevise.value;
        if (!blocDevise) return;
        if (nouvelle === deviseActuelle()) { blocDevise.hidden = true; return; }
        mode = await modeDevise();
        if (selectDevise.value !== nouvelle) return; // l'utilisateur a rechoisi entre-temps
        blocDevise.hidden = false;
        boutonDevise.hidden = false;
        boutonDevise.disabled = false;
        if (mode === 'simple') {
          texteDevise.textContent = trad('Aucun montant n\'est encore enregistré : changer de devise ne convertit rien et s\'appliquera à tous vos futurs montants. L\'enregistrement du pays ci-dessus ne la change jamais.');
          boutonDevise.textContent = trad('Appliquer la devise');
        } else {
          texteDevise.textContent = trad('Des montants sont déjà enregistrés : ce changement de devise ne peut pas se faire seul, car il faut convertir chaque montant avec un taux précis et garder une copie de sauvegarde. Demandez-le au support : nous le faisons avec vous, avec un taux accepté par écrit.');
          boutonDevise.textContent = trad('Demander le changement au support');
        }
      };
      selectDevise.addEventListener('change', majBlocDevise);
      majBlocDevise();
      boutonDevise?.addEventListener('click', async () => {
        const msg = root.querySelector('#acc-societe-msg');
        const nouvelle = selectDevise.value;
        const texteBouton = boutonDevise.textContent;
        boutonDevise.disabled = true;
        try {
          if (mode === 'support') {
            boutonDevise.textContent = trad('Envoi…');
            const { data: u } = await sb.auth.getUser();
            const moi = u?.user?.id || null;
            const ancienne = deviseActuelle();
            const { data: ticket, error: e1 } = await sb.from('support_tickets')
              .insert({ company_id: UI.companyId, created_by: moi, subject: 'Changement de devise : ' + ancienne + ' → ' + nouvelle })
              .select('id').single();
            if (e1 || !ticket) throw (e1 || new Error('ticket'));
            const { error: e2 } = await sb.from('support_ticket_messages').insert({
              ticket_id: ticket.id, author_id: moi,
              body: 'Bonjour, nous souhaitons passer la devise de notre société de ' + ancienne + ' à ' + nouvelle + '. Des montants sont déjà enregistrés. Pouvez-vous nous indiquer comment procéder et quel taux sera appliqué ? Merci.'
            });
            if (e2) throw e2;
            boutonDevise.textContent = trad('Demande envoyée');
            showToast(trad('Demande envoyée au support — retrouvez la réponse dans « Aide & support ».'));
            return; // le bouton reste désactivé : une seule demande par clic de choix
          }
          boutonDevise.textContent = trad('Conversion…');
          const c = UI.company || {};
          const { error } = await sb.rpc('update_my_tco_settings', { p_labor_hourly_rate: c.labor_hourly_rate ?? null, p_default_insurance_yearly: c.default_insurance_yearly ?? null, p_default_storage_yearly: c.default_storage_yearly ?? null, p_currency: nouvelle });
          if (error) throw error;
          // La devise vient de changer côté serveur : seul un rechargement complet remet tout en cohérence.
          showToast(trad('Devise changée — rechargement…'));
          setTimeout(() => window.location.reload(), 900);
        } catch (err) {
          message(msg, trad('Erreur :') + ' ' + (err.message || err), true);
          boutonDevise.disabled = false;
          boutonDevise.textContent = texteBouton;
        }
      });
    }

    root.querySelector('#acc-save-contact')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      const msg = root.querySelector('#acc-contact-msg');
      const prenom = root.querySelector('#acc-first').value.trim();
      const nom = root.querySelector('#acc-last').value.trim();
      const telSaisi = lireChampTelephone(root, 'acc-phone');
      const telephone = telSaisi ? telSaisi.e164 : '';
      btn.disabled = true;
      btn.textContent = trad('Enregistrement…');
      try {
        // Passe par une fonction dédiée plutôt que par un UPDATE direct : une
        // politique RLS de mise à jour sur companies laisserait aussi modifier
        // la colonne « plan », donc contourner la limite du plan gratuit.
        const { error } = await sb.rpc('update_my_company', {
          p_phone: telephone || null,
          p_contact_first_name: prenom || null,
          p_contact_last_name: nom || null,
        });
        if (error) throw error;

        enregistrerNomDuProfil(contactFullName(prenom, nom, ''));
        UI.company.phone = telephone;
        UI.company.contact_first_name = prenom || null;
        UI.company.contact_last_name = nom || null;
        UI.contactFirstName = prenom;
        UI.contactName = contactFullName(prenom, nom, UI.contactName);
        showToast(trad('Coordonnées enregistrées'));
        // Les préférences e-mail de rappels ont leur propre enregistrement (bouton caché, partagé avec la page « Rappels ») : on le déclenche ici.
        root.querySelector('#rap-save')?.click();
        renderApp();
      } catch (err) {
        message(msg, trad('Erreur :') + ' ' + (err.message || err), true);
        btn.disabled = false;
        btn.textContent = trad('Enregistrer');
      }
    });

    root.querySelector('#acc-save-email')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      const msg = root.querySelector('#acc-email-msg');
      const champEmail = root.querySelector('#acc-email');
      const champMotDePasse = root.querySelector('#acc-password');
      const nouvelEmail = champEmail.value.trim();
      const motDePasse = champMotDePasse.value;

      if (!emailValide(nouvelEmail)) {
        message(msg, 'Adresse email invalide.', true);
        return;
      }
      if (nouvelEmail.toLowerCase() === String(UI.email).toLowerCase()) {
        message(msg, trad('C\'est déjà l\'adresse actuelle.'), true);
        return;
      }
      if (!motDePasse) {
        message(msg, trad('Saisissez votre mot de passe actuel pour confirmer.'), true);
        return;
      }

      btn.disabled = true;
      btn.textContent = trad('Vérification…');
      try {
        // Ré-authentification obligatoire avant un changement sensible.
        // ★ L'ADRESSE TECHNIQUE EST COMPLÈTE ICI. UI.email peut être le login
        //   court d'un membre créé par le gérant (`jean.dupont`) : le renvoyer
        //   tel quel ferait échouer la ré-authentification, alors que l'écran
        //   affiche « jean.dupont ». Même fonction que l'écran de connexion.
        const { error: authErr } = await connexionParMotDePasse(UI.email, motDePasse);
        if (authErr) throw new Error(trad('Mot de passe incorrect.'));

        btn.textContent = trad('Envoi du lien…');
        const { error } = await sb.auth.updateUser({ email: nouvelEmail });
        if (error) throw error;

        message(msg, trad('Demande envoyée. Ouvrez le lien de confirmation reçu par email : la nouvelle adresse ne sera active qu\'après validation.'), false);
        champEmail.value = '';
        champMotDePasse.value = '';
      } catch (err) {
        message(msg, trad('Erreur :') + ' ' + (err.message || err), true);
      }
      btn.disabled = false;
      btn.textContent = trad('Mettre à jour l\'e-mail');
    });

    // LE BOUTON DE SUPPRESSION vit dans « Mon compte », en bas, dans une zone à
    // part : visible, mais jamais à côté d'une action courante.
    brancherSuppressionCompte(root);
  },
};

// ── ONGLET « ÉQUIPE » (rubrique Paramètres) ───────────────────────────────────────────────────────────────
// La gestion de l'équipe (droits d'accès, ajout, retrait) et les habilitations avaient leur place dans « Mon compte » : elles ont
// maintenant leur propre onglet. Le câblage reste CELUI de Mon compte (VIEWS.account.mount : preparerCarteEquipe, ROLE_DROITS…) —
// il ne touche que les éléments présents dans la page, donc on le réutilise tel quel. Rien n'est dupliqué ici que le gabarit.
VIEWS.equipe = {
  fondBlanc: true,
  title: trad('Équipe'),
  subtitle: () => UI.company.name || UI.companyName || trad('Société'),
  render() {
  // Même en-tête de section que l'écran Mon compte : icône, titre, sous-titre, repère à droite.
    const tete = (icone, titre, sous, acces, haut) => `
        <div class="ui-section-tete${haut ? ' is-haut' : ''}">
          <div class="ui-section-icone">${picto(icone)}</div>
          <div class="ui-section-titres"><h2 class="ui-section-titre">${titre}</h2><p class="ui-section-sous">${sous}</p></div>
          ${acces ? `<div class="ui-section-acces">${acces}</div>` : ''}
        </div>`;
    return `
      <div class="ui-page equipe-page"><div class="ui-colonnes"><div class="ui-colonne">
      <!-- ── ÉQUIPE ────────────────────────────────────────────────
           Qui peut quoi, et ce que l'écran a le droit de proposer. Les rôles et
           leurs droits sont EXACTEMENT ceux que le serveur applique
           (migration-roles-equipe.sql) : l'écran masque les actions interdites
           pour ne pas tenter l'utilisateur, mais c'est le SERVEUR qui refuse. -->
      <section class="ui-section" id="acc-equipe">
        ${tete('equipe', trad('Gestion de l\'équipe'), trad('Attribution des accès terrain et des autorisations d\'atelier.'), '<span class="ui-tag" id="acc-equipe-compte"></span>')}
        <div class="ui-section-corps">
          <div class="ui-aide" id="acc-equipe-msg" role="status" aria-live="polite"></div>
          <!-- Une ligne par personne (détail déroulable), recherche et filtres dès 7 personnes ; l'AJOUT (création directe + invitation) est dans une fenêtre. -->
          <div id="acc-equipe-barre" class="equipe-barre" hidden>
            <div id="acc-equipe-recherche-bloc" hidden><input id="acc-equipe-recherche" class="ui-champ" type="search" autocomplete="off" placeholder="${esc(trad('Chercher une personne'))}" aria-label="${esc(trad('Chercher une personne'))}"></div>
            <div id="acc-equipe-raccourcis" class="equipe-raccourcis" hidden>
              <button type="button" class="ui-btn ui-btn-pastille" id="acc-equipe-planning">${picto('calendrier')}<span>${trad('Planning de l\'équipe')}</span></button>
              <button type="button" class="ui-btn ui-btn-pastille" id="acc-equipe-heures-defaut" hidden><span class="material-symbols-outlined" aria-hidden="true">schedule</span><span>${trad('Heures par défaut')}</span></button>
            </div>
            <button type="button" class="ui-btn ui-btn-pastille" id="acc-equipe-ajouter">${picto('ajoutPersonne')}<span>${trad('Ajouter')}</span></button>
          </div>
          <div id="acc-equipe-filtres" class="ui-puces" hidden></div>
          <div id="acc-equipe-liste" class="ui-section-corps">${trad('Chargement de l\'équipe…')}</div>
          <div id="acc-equipe-ajout" class="overlay equipe-ajout" hidden>
            <div class="modal" role="dialog" aria-modal="true" aria-labelledby="acc-equipe-ajout-titre">
              <div class="equipe-ajout-tete"><h2 id="acc-equipe-ajout-titre">${trad('Ajouter un membre')}</h2><button type="button" class="ui-btn ui-btn-pastille" data-equipe-fermer-ajout>${trad('Fermer')}</button></div>
              <div id="acc-equipe-creation" class="ui-section-corps"></div>
              <div class="ui-aide" id="acc-equipe-ajout-msg" role="status" aria-live="polite"></div>
            <details id="acc-equipe-invitation-bloc" class="ui-groupe">
              <summary>${trad('Inviter par e-mail')}</summary>
              <p class="ui-aide">${trad('Pour quelqu\'un qui a une adresse : il reçoit un lien et crée son compte lui-même. Un membre d\'atelier n\'en a souvent pas — utilisez plutôt « Ajouter un membre ».')}</p>
              <div id="acc-equipe-invitation" class="ui-section-corps"></div>
            </details>
            </div>
          </div>
        </div>
      </section>
      </div>
      <div class="ui-colonne">
      ${habilitationsActif() ? `
      <!-- ── HABILITATIONS : catalogue des qualifications, habilitations de chaque personne, exigences par machine (offre Enterprise). -->
      <section class="ui-section" id="acc-habilitations">
        ${tete('coche', trad('Qualifications et habilitations'), estGerant() ? trad('Qui est habilité à intervenir sur quelle machine : catalogue, habilitations des personnes, exigences par machine.') : trad('Vos qualifications et leur date de validité.'), '', true)}
        <div class="ui-section-corps">
          <div>${boutonHabilitationsHtml()}</div>
        </div>
      </section>` : ''}
      </div></div></div>`;
  },
  mount() {
    VIEWS.account.mount.call(this);
    if (typeof brancherHabilitations === 'function') brancherHabilitations(document.getElementById('view-root'));
  },
};

// ── SUPPRIMER MON COMPTE ──────────────────────────────────────────────
//
// POURQUOI CE BLOC EXISTE : Google Play exige un chemin de suppression DANS
// l'application dès lors qu'on peut y créer un compte. La page publique
// (suppression-compte.html) décrit la même chose, et sert de secours si l'accès
// est perdu.
//
// DEUX CONFIRMATIONS, ET C'EST VOLONTAIRE. Un compte qui disparaît emporte les
// machines, les plans, l'historique, les photos et les carnets : on liste donc
// D'ABORD ce qui sera perdu, et on demande ENSUITE un mot à taper. Une simple
// case à cocher se clique par réflexe ; écrire le mot oblige à lire.
//
// L'ABONNEMENT EST LE PIÈGE, et il est dit AVANT : la suppression résilie
// l'abonnement, sans remboursement au prorata (CGU §12). Personne ne doit
// découvrir après coup qu'il a perdu un mois payé — ni continuer d'être débité
// pour un compte qui n'existe plus. C'est le serveur qui résilie, et s'il
// n'y arrive pas, RIEN n'est supprimé.
// Regroupe les lignes du journal : même personne, même outil, même résultat et moins d'une minute d'écart avec la PREMIÈRE de la série → une ligne « ×N ».
// `lignes` : de la plus récente à la plus ancienne (ordre rendu par le serveur).
function regrouperJournalConnecteur(lignes) {
  const groupes = [];
  for (const l of lignes) {
    const g = groupes[groupes.length - 1];
    const t = new Date(l.quand).getTime();
    if (g && g.personne === l.personne && g.outil === l.outil && g.statut === l.statut && Math.abs(g.t - t) <= 60000) { g.fois += 1; continue; }
    groupes.push({ ...l, fois: 1, t });
  }
  return groupes;
}

// ── CONNECTEUR IA : interrupteur de la société (éteint par défaut) et journal des utilisations ─────────────────────────────────
// Réglé UNIQUEMENT par le gérant, par la fonction `definir_connecteur_societe` (migrations/connecteur-durcissement.sql) ; le journal est lu par
// `connecteur_journal_recent` (gérant seulement) et ne contient jamais le contenu des échanges. Tant que le SQL n'est pas exécuté, la lecture
// de la colonne échoue et la rubrique reste masquée : rien ne casse.
function brancherConnecteurIA(root) {
  const section = root.querySelector('#acc-connecteur');
  if (!section) return;
  const caseActif = section.querySelector('#acc-connecteur-actif');
  const msg = section.querySelector('#acc-connecteur-msg');
  const blocJournal = section.querySelector('#acc-connecteur-journal-bloc');
  const listeJournal = section.querySelector('#acc-connecteur-journal');
  const gerant = estGerant();               // lit le journal
  const admin = estAdministrateur();        // allume / éteint
  const libelleStatut = (s) => ({
    ok: trad('Accepté'), interrupteur: trad('Refusé : connecteur désactivé'), limite: trad('Refusé : trop de requêtes'), offre: trad('Refusé : offre'),
  })[s] || esc(s);

  const rafraichirJournal = async () => {
    if (!gerant) return;
    const { data: brut, error } = await sb.rpc('connecteur_journal_recent', { p_limite: 40 });
    if (error) return;
    const data = regrouperJournalConnecteur(brut || []).slice(0, 10);
    blocJournal.hidden = false;
    listeJournal.innerHTML = !(data || []).length
      ? `<p class="ui-aide">${trad('Aucune utilisation pour le moment.')}</p>`
      : `<div class="ui-liste">${data.map((l) => `
        <div class="ui-ligne is-deux">
          <div class="ui-ligne-id"><div class="ui-ligne-textes">
            <span class="ui-ligne-nom">${esc(l.personne)} · ${esc(l.outil)}${l.fois > 1 ? ` <span class="ui-tag">×${l.fois}</span>` : ''}</span>
            <span class="ui-ligne-sous">${esc(formatDateHeureMouvement(l.quand))}</span>
          </div></div>
          <div class="ui-ligne-action"><span class="ui-statut ${l.statut === 'ok' ? 'is-ok' : 'is-retard'}">${libelleStatut(l.statut)}</span></div>
        </div>`).join('')}</div>`;
  };

  sb.from('companies').select('connecteur_actif').eq('id', UI.companyId).maybeSingle().then(({ data, error }) => {
    if (error || !data) { section.hidden = true; return; }   // colonne absente : SQL pas encore exécuté
    caseActif.checked = data.connecteur_actif === true;
    caseActif.disabled = !admin;
    if (!admin) msg.textContent = trad('Réservé à l\'administrateur.');
    if (gerant) blocJournal.hidden = false;      // visible mais replié : le détail se charge à l'ouverture
  });
  blocJournal.addEventListener('toggle', () => { if (blocJournal.open) rafraichirJournal(); });

  caseActif.addEventListener('change', async () => {
    const voulu = caseActif.checked;
    caseActif.disabled = true;
    msg.textContent = '';
    const { error } = await sb.rpc('definir_connecteur_societe', { p_actif: voulu });
    caseActif.disabled = false;
    if (error) { caseActif.checked = !voulu; msg.textContent = trad('Réglage impossible pour le moment.'); return; }
    msg.textContent = voulu ? trad('Connecteur activé.') : trad('Connecteur désactivé : les accès sont coupés.');
    if (blocJournal.open) rafraichirJournal();
  });
}

// ── API (lecture seule) : clés secrètes de la société ─────────────────────────────────────────────────────────────────────────────
// Fonctions de la base (migrations/api-cles.sql, exécutées le 2026-12-17) : api_cle_creer(nom) → { id, cle, prefixe } (la clé n'existe en clair QU'À CETTE
// RÉPONSE : la base ne garde que son empreinte), api_cle_lister(), api_cle_revoquer(id), api_journal_recent(n). Le serveur refuse tout ce que l'écran masque
// (rôle, offre Enterprise, 5 clés actives au plus) : l'écran ne fait que relayer. La clé n'est JAMAIS écrite dans la page ailleurs que dans la fenêtre de
// création, et cette fenêtre la retire de la page à sa fermeture.
function brancherApiOuverte(root) {
  const section = root.querySelector('#acc-api');
  if (!section) return;
  const liste = section.querySelector('#acc-api-liste');
  const msg = section.querySelector('#acc-api-msg');
  const boutonCreer = section.querySelector('#acc-api-creer');
  const blocJournal = section.querySelector('#acc-api-journal-bloc');
  const listeJournal = section.querySelector('#acc-api-journal');
  const adresseBase = `${SUPABASE_URL}/functions/v1/kalea-api/v1`;
  section.querySelector('#acc-api-url').textContent = adresseBase;

  const copier = (texte, ok) => {
    const copie = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(texte) : Promise.reject(new Error('copie indisponible'));
    return copie.then(() => { showToast(ok); return true; }, () => { showToast(trad('Copie impossible : sélectionnez le texte et copiez-le.')); return false; });
  };
  const texteErreur = (error) => {
    const m = String((error && error.message) || '');
    if (/Cinq cles/i.test(m)) return trad('Cinq clés actives au plus : révoquez-en une avant d\'en créer une autre.');
    if (/Enterprise/i.test(m)) return trad('L\'API est réservée à l\'offre Enterprise.');
    if (/Reserve au gerant/i.test(m)) return trad('Réservé à l\'administrateur et à la direction.');
    if (/Nom invalide/i.test(m)) return trad('Donnez un nom à la clé (60 caractères au plus).');
    return trad('Opération impossible pour le moment.');
  };

  const charger = async () => {
    const { data, error } = await sb.rpc('api_cle_lister');
    if (error) { liste.innerHTML = `<p class="ui-aide">${esc(texteErreur(error))}</p>`; return; }
    const cles = data || [];
    const actives = cles.filter((c) => !c.revoquee_le);
    boutonCreer.disabled = actives.length >= 5;
    if (!cles.length) { liste.innerHTML = `<p class="ui-aide">${trad('Aucune clé pour le moment. Créez-en une pour relier un outil à vos données.')}</p>`; return; }
    const ligne = (c) => {
      const revoquee = !!c.revoquee_le;
      const sous = [
        `${esc(c.prefixe)}…`,
        tR('créée le {date}', { date: formatDateHeureMouvement(c.cree_le) }) + (c.cree_par_nom ? ` · ${esc(c.cree_par_nom)}` : ''),
        c.derniere_utilisation ? tR('dernier usage : {date}', { date: formatDateHeureMouvement(c.derniere_utilisation) }) : trad('jamais utilisée'),
      ].join(' · ');
      return `
        <div class="ui-ligne is-deux">
          <div class="ui-ligne-id"><div class="ui-ligne-textes">
            <span class="ui-ligne-nom">${esc(c.nom)}</span>
            <span class="ui-ligne-sous">${sous}</span>
          </div></div>
          <div class="ui-ligne-action">${revoquee
            ? `<span class="ui-statut is-retard">${trad('Révoquée')}</span>`
            : `<button type="button" class="ui-btn ui-btn-pastille is-danger" data-api-revoquer="${esc(c.id)}" data-api-nom="${esc(c.nom)}">${picto('corbeille')}<span>${trad('Révoquer')}</span></button>`}</div>
        </div>`;
    };
    // Les clés actives d'abord, puis les révoquées (historique).
    liste.innerHTML = `<div class="ui-liste">${[...actives, ...cles.filter((c) => c.revoquee_le)].map(ligne).join('')}</div>`;
  };

  const chargerJournal = async () => {
    const { data, error } = await sb.rpc('api_journal_recent', { p_limite: 10 });
    if (error) { listeJournal.innerHTML = `<p class="ui-aide">${trad('Lecture impossible pour le moment.')}</p>`; return; }
    listeJournal.innerHTML = !(data || []).length
      ? `<p class="ui-aide">${trad('Aucun appel pour le moment.')}</p>`
      : `<div class="ui-liste">${data.map((l) => `
        <div class="ui-ligne is-deux">
          <div class="ui-ligne-id"><div class="ui-ligne-textes">
            <span class="ui-ligne-nom">${esc(l.adresse)}</span>
            <span class="ui-ligne-sous">${esc(l.cle_nom || '')} · ${esc(formatDateHeureMouvement(l.quand))}${l.duree_ms != null ? ` · ${esc(String(l.duree_ms))} ms` : ''}</span>
          </div></div>
          <div class="ui-ligne-action"><span class="ui-statut ${l.code === 200 ? 'is-ok' : 'is-retard'}">${esc(String(l.code))}</span></div>
        </div>`).join('')}</div>`;
  };
  blocJournal.addEventListener('toggle', () => { if (blocJournal.open) chargerJournal(); });
  section.querySelector('#acc-api-copier-url').addEventListener('click', () => copier(adresseBase, trad('Adresse copiée')));

  liste.addEventListener('click', async (e) => {
    const bouton = e.target.closest('[data-api-revoquer]');
    if (!bouton) return;
    const nom = bouton.getAttribute('data-api-nom') || '';
    if (!window.confirm(tR('Révoquer la clé « {nom} » ? Tout outil qui l\'utilise cessera aussitôt de fonctionner. Cette action est définitive.', { nom }))) return;
    bouton.disabled = true;
    msg.textContent = '';
    const { error } = await sb.rpc('api_cle_revoquer', { p_id: bouton.getAttribute('data-api-revoquer') });
    if (error) { bouton.disabled = false; msg.textContent = texteErreur(error); return; }
    msg.textContent = trad('Clé révoquée.');
    charger();
    if (blocJournal.open) chargerJournal();
  });

  // Fenêtre de création : 1) le nom, 2) la clé, montrée UNE SEULE FOIS (on ne ferme pas en touchant à côté, pour ne pas la perdre par mégarde).
  boutonCreer.addEventListener('click', () => {
    const overlay = document.createElement('div');
    overlay.className = 'overlay';
    document.body.appendChild(overlay);
    const fermer = () => overlay.remove();
    overlay.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="api-creer-titre">
        <h2 id="api-creer-titre">${trad('Créer une clé d\'API')}</h2>
        <p style="margin:0;font-size:14px;line-height:1.4">${trad('Cette clé donnera accès aux données de la société, montants compris.')}</p>
        <div class="ui-champ-groupe">
          <label class="ui-etiquette" for="api-creer-nom">${trad('Nom de la clé')}</label>
          <input id="api-creer-nom" class="ui-champ" maxlength="60" autocomplete="off" placeholder="${esc(trad('Ex. : Tableau Excel de la direction'))}">
          <div class="ui-aide">${trad('Pour reconnaître quel outil l\'utilise (60 caractères au plus).')}</div>
        </div>
        <div id="api-creer-msg" class="ui-aide" role="status" aria-live="polite"></div>
        <div class="modal-actions">
          <button type="button" class="ui-btn ui-btn-pastille" id="api-creer-annuler">${trad('Annuler')}</button>
          <button type="button" class="ui-btn ui-btn-plein" id="api-creer-go">${trad('Créer la clé')}</button>
        </div>
      </div>`;
    const champNom = overlay.querySelector('#api-creer-nom');
    const msgFenetre = overlay.querySelector('#api-creer-msg');
    const boutonGo = overlay.querySelector('#api-creer-go');
    overlay.querySelector('#api-creer-annuler').addEventListener('click', fermer);
    overlay.addEventListener('click', (ev) => { if (ev.target === overlay && overlay.querySelector('#api-creer-nom')) fermer(); });
    champNom.focus();
    const creer = async () => {
      const nom = champNom.value.trim();
      if (!nom) { msgFenetre.textContent = trad('Donnez un nom à la clé (60 caractères au plus).'); champNom.focus(); return; }
      boutonGo.disabled = true;
      msgFenetre.textContent = '';
      const { data, error } = await sb.rpc('api_cle_creer', { p_nom: nom });
      const cle = Array.isArray(data) ? data[0] : data;
      if (error || !cle || !cle.cle) { boutonGo.disabled = false; msgFenetre.textContent = texteErreur(error); return; }
      overlay.querySelector('.modal').innerHTML = `
        <h2 id="api-creer-titre">${trad('Votre clé est prête')}</h2>
        <!-- Ligne simple (pas .ui-aide ni .ui-encadre : le téléphone les replie sous un « i », et celle-ci ne doit JAMAIS être manquée). -->
        <p style="margin:0;font-size:14px;line-height:1.4"><strong>${trad('Copiez cette clé maintenant : elle ne sera plus jamais affichée.')}</strong></p>
        <div class="ui-encadre is-attention">
          ${picto('alerte')}
          <p>${trad('KALEA n\'en garde pas le texte. Si vous la perdez, révoquez-la et créez-en une autre.')}</p>
        </div>
        <div class="ui-champ-groupe">
          <label class="ui-etiquette" for="api-cle-texte">${esc(nom)}</label>
          <input id="api-cle-texte" class="ui-champ" readonly value="${esc(cle.cle)}" style="font-family:ui-monospace,Consolas,monospace" aria-label="${esc(trad('Clé d\'API'))}">
        </div>
        <div id="api-creer-msg" class="ui-aide" role="status" aria-live="polite"></div>
        <div class="modal-actions">
          <button type="button" class="ui-btn ui-btn-pastille" id="api-cle-copier">${picto('copier')}<span>${trad('Copier la clé')}</span></button>
          <button type="button" class="ui-btn ui-btn-plein" id="api-cle-fermer">${trad('J\'ai copié la clé')}</button>
        </div>`;
      const champCle = overlay.querySelector('#api-cle-texte');
      champCle.addEventListener('focus', () => champCle.select());
      champCle.select();
      overlay.querySelector('#api-cle-copier').addEventListener('click', async () => {
        const reussi = await copier(cle.cle, trad('Clé copiée'));
        overlay.querySelector('#api-creer-msg').textContent = reussi ? trad('Clé copiée. Collez-la dans votre outil.') : trad('Copie impossible : sélectionnez la clé et copiez-la.');
      });
      overlay.querySelector('#api-cle-fermer').addEventListener('click', () => { champCle.value = ''; fermer(); });
      charger();
    };
    boutonGo.addEventListener('click', creer);
    champNom.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); creer(); } });
  });

  charger();
}

function brancherSuppressionCompte(root) {
  const bouton = root.querySelector('#acc-supprimer');
  const message = root.querySelector('#acc-supprimer-msg');
  if (!bouton) return;
  bouton.addEventListener('click', () => ouvrirSuppressionCompte(message));
}

// Ce que la suppression va emporter, en clair, avec les chiffres que l'écran
// connaît déjà (aucune requête supplémentaire pour compter).
function resumeDeCeQuiSeraPerdu() {
  const machines = (UI.machines || []).length;
  const categories = (UI.categories || []).length;
  return {
    machines,
    categories,
    lignes: [
      tR('{n} machine(s), leurs plans d\'entretien, et tout l\'historique des entretiens et des relevés de compteur.', { n: machines }),
      trad('Les photos des machines et les carnets d\'entretien (PDF).'),
      tR('Les {n} catégorie(s) de machines et les rappels programmés.', { n: categories }),
      trad('Votre compte et votre adresse de connexion.'),
    ],
  };
}

async function ouvrirSuppressionCompte(messageEcran) {
  const resume = resumeDeCeQuiSeraPerdu();
  // L'abonnement : on lit la société (la colonne n'existe que si Stripe est
  // branché). À défaut, le palier suffit à savoir qu'une offre est payante.
  let abonnementId = '';
  let offre = UI.companyPlan || 'free';
  try {
    const { data } = await sb.from('companies').select('plan, stripe_subscription_id').eq('id', UI.companyId).maybeSingle();
    if (data) {
      abonnementId = data.stripe_subscription_id || '';
      offre = data.plan || offre;
    }
  } catch (err) {
    // Colonne absente sur une base plus ancienne : le palier fait foi.
    abonnementId = '';
  }
  // Y a-t-il d'AUTRES membres ? Le serveur ne supprime alors que ce compte-ci : la société, ses données et son abonnement restent. On lit l'équipe EN DIRECT
  // (jamais la copie locale, qui pourrait être périmée) ; si la lecture échoue, on annonce le pire cas, comme avant.
  let resteDesMembres = false;
  try {
    const { data: equipe, error: erreurEquipe } = await sb.rpc('equipe_pour_attribution');
    if (!erreurEquipe && Array.isArray(equipe)) resteDesMembres = equipe.some((m) => m && String(m.id) !== String(UI.userId));
  } catch (err) {
    resteDesMembres = false;
  }
  const payant = !resteDesMembres && (!!abonnementId || (offre && offre !== 'free'));
  const motConfirmation = trad('SUPPRIMER');

  const overlay = document.createElement('div');
  overlay.className = 'overlay suppr-compte-modal';
  overlay.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="suppr-titre">
      <h2 id="suppr-titre">${trad('Supprimer mon compte')}</h2>
      <p class="sub">${resteDesMembres ? trad('Cette action est irréversible. Seul votre compte sera supprimé : la société, ses machines et son abonnement restent en place pour les autres membres.') : trad('Cette action est irréversible. Voici ce qui sera définitivement effacé :')}</p>
      <ul class="suppr-liste">
        ${(resteDesMembres ? resume.lignes.slice(-1) : resume.lignes).map((l) => `<li>${esc(l)}</li>`).join('')}
      </ul>
      ${payant ? `
        <div class="suppr-alerte" role="alert">
          <strong>${trad('Votre abonnement en cours sera résilié immédiatement, sans remboursement au prorata (CGU §12) : la période déjà payée est perdue.')}</strong>
        </div>` : ''}
      ${resteDesMembres ? '' : `<p class="hint">${trad('Si d\'autres membres utilisent cette société, elle n\'est PAS supprimée : seul votre compte disparaît.')}</p>`}
      <label for="suppr-mot">${tR('Pour confirmer, tapez {mot} ci-dessous.', { mot: motConfirmation })}</label>
      <input id="suppr-mot" autocomplete="off" placeholder="${esc(motConfirmation)}">
      <div class="hint" id="suppr-erreur" role="status" aria-live="polite"></div>
      <div class="modal-actions">
        <button type="button" class="secondary" id="suppr-annuler">${trad('Annuler')}</button>
        <button type="button" class="primary" id="suppr-confirmer" disabled>${trad('Supprimer définitivement')}</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);

  const champMot = overlay.querySelector('#suppr-mot');
  const boutonConfirmer = overlay.querySelector('#suppr-confirmer');
  const erreur = overlay.querySelector('#suppr-erreur');
  const fermer = () => overlay.remove();

  // Deux sorties, comme les autres fenêtres de l'application : le bouton
  // « Annuler », et un clic sur le fond (Échap est déjà global).
  overlay.querySelector('#suppr-annuler').addEventListener('click', fermer);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) fermer(); });
  // LE MOT À TAPER EST LA SECONDE CONFIRMATION : le bouton reste inerte tant
  // qu'il n'est pas exact (on tolère les espaces et la casse).
  champMot.addEventListener('input', () => {
    const saisi = String(champMot.value || '').trim().toUpperCase();
    boutonConfirmer.disabled = saisi !== motConfirmation.toUpperCase();
  });

  boutonConfirmer.addEventListener('click', async () => {
    boutonConfirmer.disabled = true;
    boutonConfirmer.textContent = trad('Suppression en cours…');
    erreur.textContent = '';
    try {
      const { data, error } = await sb.functions.invoke('supprimer-compte', { method: 'POST' });
      if (error) throw new Error(await functionErrorMessage(error, trad('suppression impossible')));
      if (!data || data.supprime !== true) {
        throw new Error(data && data.error ? data.error : trad('suppression impossible'));
      }
      // LA TRACE LOCALE PART AVEC LE COMPTE : copie hors connexion, relevés en
      // attente, photos en attente, décomptes. Rien ne doit rester sur
      // l'appareil après une suppression demandée.
      for (const cle of ['parcpacific.derniere-donnees.v1', 'keeva.compteurs-en-attente.v1',
        'keeva.photos-en-attente.v1', 'keeva-lectures-compteur-restantes',
        'keeva-recherches-image.v1', 'keeva-analyses-restantes']) {
        try { localStorage.removeItem(cle); } catch (err) { /* stockage indisponible */ }
      }
      // La copie hors connexion vit dans la base locale (IndexedDB), pas seulement dans localStorage : on l'efface aussi.
      try { await effacerToutesLesCopies(); } catch (err) { /* stockage indisponible */ }
      try { await sb.auth.signOut(); } catch (err) { /* la session est de toute façon morte */ }
      fermer();
      // Le message dit CE QUI a été supprimé : « profil » signifie que la
      // société et ses machines sont restées (d'autres membres y travaillent).
      boot(data.portee === 'profil'
        ? trad('Compte supprimé. Votre société et ses machines restent en place : d\'autres membres y ont accès.')
        : trad('Compte supprimé.'));
    } catch (err) {
      // UN REFUS SE DIT, ET RIEN N'EST PERDU : on laisse la fenêtre ouverte pour
      // que le client puisse réessayer, ou écrire au support.
      erreur.textContent = tR('La suppression n\'a pas abouti ({erreur}). Rien n\'a été supprimé.', { erreur: (err && err.message) || err });
      boutonConfirmer.disabled = false;
      boutonConfirmer.textContent = trad('Supprimer définitivement');
      if (messageEcran) messageEcran.textContent = '';
    }
  });
}

// ── Feuille « Plus » (mobile) ─────────────────────────────────
// Étiquette d'offre courte, pour le badge de la feuille « Plus » — même
// repli que limiteOffre() (une offre absente de LIMITES_OFFRES = illimitée =
// Pro), jamais un libellé à part inventé pour ce badge.
function badgeOffreCourt() {
  // Les clés internes (eco, pro, paid, unlimited) sont d'anciens noms : le client lit les noms d'offre actuels (voir OFFRES_LIBELLES dans app-01-base.js).
  const offre = String(UI.companyPlan || 'free').toLowerCase();
  if (offre === 'free') return { texte: trad('Gratuit'), classe: 'neutral' };
  if (offre === 'starter' || offre === 'eco') return { texte: 'Starter', classe: 'soon' };
  if (offre === 'business' || offre === 'pro') return { texte: 'Business', classe: 'ok' };
  return { texte: 'Enterprise', classe: 'ok' };
}
// Reprise Stitch « Navigation Plus » — feuille ouverte par le bouton central
// de la barre mobile (barreMobileHtml, id="open-plus") ET par le raccourci
// « Plus » de la barre d'onglets (tabbarHtml). Mêmes destinations que
// l'ancienne .sheet minimale, présentées comme la maquette : icône teintée +
// sous-titre par ligne, badge/pastille/chevron à droite. Données réelles
// uniquement — pas de « v2.4.1 » de la maquette (fictif) : la vraie version
// publiée (version.json), pas de compte de documents inventé : UI.counts,
// déjà calculé par machineCounts() à chaque rendu.
function openPlusSheet() {
  const overlay = document.createElement('div');
  overlay.className = 'overlay';
  overlay.style.alignItems = 'flex-end';
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  const nom = identiteConnectee().complet || trad('Mon compte');
  const offre = badgeOffreCourt();
  const nbMachines = (UI.machines || []).filter((m) => !m.archived).length;
  const nbDocs = UI.counts?.manuals || 0;
  const alerteRappels = (UI.counts?.late || 0) > 0;
  const itemHtml = (nav, icone, teinte, titre, sousTitre, droiteHtml) => `
    <button type="button" class="plus-sheet-item" data-nav="${nav}">
      <span class="plus-sheet-item-gauche">
        <span class="plus-sheet-item-icone ${teinte}">${navIcone(icone)}</span>
        <span class="plus-sheet-item-texte">
          <span class="plus-sheet-item-titre">${esc(titre)}</span>
          <span class="plus-sheet-item-sous">${esc(sousTitre)}</span>
        </span>
      </span>
      <span class="plus-sheet-item-droite">${droiteHtml || ''}${picto('flecheDroite')}</span>
    </button>`;
  overlay.innerHTML = `
    <div class="plus-sheet">
      <div class="plus-sheet-poignee"><span></span></div>
      <div class="plus-sheet-entete">
        <div class="plus-sheet-identite">
          <div class="plus-sheet-avatar">${initialsFrom(nom)}<span class="plus-sheet-avatar-pastille"></span></div>
          <div>
            <div class="plus-sheet-nom-ligne">
              <span class="plus-sheet-nom">${esc(nom)}</span>
              <span class="badge ${offre.classe}">${offre.texte}</span>
            </div>
            <p class="plus-sheet-sous-titre">${esc(tR('{societe} • {n} machine(s) suivie(s)', { societe: UI.companyName || trad('Votre société'), n: nbMachines }))}</p>
          </div>
        </div>
        <button type="button" class="plus-sheet-fermer" id="plus-sheet-fermer-x" aria-label="${esc(trad('Fermer le menu'))}">${picto('fermer')}</button>
      </div>
      <div class="plus-sheet-corps">
        <div class="plus-sheet-section">
          <div class="plus-sheet-section-tete">
            <span class="plus-sheet-section-titre">${trad('Navigation parc')}</span>
            <span class="plus-sheet-section-accessoire">${trad('Accès rapide')}</span>
          </div>
          ${itemHtml('manuals', 'manuels', 'is-indigo', trad('Plans d\'entretien'), trad('Revues techniques, éclatés & atelier'), nbDocs ? `<span class="plus-sheet-item-compte">${esc(tR('{n} doc(s)', { n: nbDocs }))}</span>` : '')}
          ${(typeof ordresActif === 'function' && ordresActif() && vueAutoriseePourRole('ordres')) ? itemHtml('ordres', 'ordres', 'is-olive', trad('Ordres de travail'), trad('Tâches assignées, à cocher et à terminer'), '') : ''}
          ${vueAutoriseePourRole('agenda') ? itemHtml('agenda', 'agenda', 'is-signature', trad('Agenda & Échéances'), trad('Planning vidanges, contrôles et visites'), '') : ''}
          ${(tcoActif() && vueAutoriseePourRole('tco')) ? itemHtml('tco', 'couts', 'is-royal', trad('Coûts & TCO'), trad('Dépenses carburant, pièces & rentabilité'), '') : ''}
          ${(tcoActif() && vueAutoriseePourRole('stats')) ? itemHtml('stats', 'graphique', 'is-royal', trad('Statistiques'), trad('Dépenses, maintenance et stock en graphiques'), '') : ''}
          ${(telemetrieActif() && estGerant()) ? itemHtml('telemetrie', 'telemetrie', 'is-indigo', trad('Télémétrie'), trad('Compteurs automatiques des machines'), '') : ''}
          ${(SCHEMA.hasStock && planCouvreStock() && vueAutoriseePourRole('stock')) ? itemHtml('stock', 'stock', 'is-olive', trad('Stocks & SAV'), trad('Magasins, mouvements & alertes de seuil'), (UI.stockCounts?.seuilBas || 0) > 0 ? `<span class="plus-sheet-item-pastille"><span></span><span></span></span>` : '') : ''}
          ${(typeof achatsActif === 'function' && achatsActif() && vueAutoriseePourRole('achats')) ? itemHtml('achats', 'stock', 'is-olive', trad('Achats'), trad('Fournisseurs, commandes et bons'), '') : ''}
        </div>
        <div class="plus-sheet-separateur"></div>
        <div class="plus-sheet-section">
          <div class="plus-sheet-section-tete"><span class="plus-sheet-section-titre">${trad('Paramètres')}</span></div>
          ${itemHtml('support', 'support', 'is-signature', trad('Aide & support'), trad('Vos demandes au support et leurs réponses'), pastilleSupportHtml())}
          ${itemHtml('account', 'compte', 'is-neutre', trad('Mon compte'), trad('Société, identité légale et réglages'), '')}
          ${itemHtml('equipe', 'compte', 'is-neutre', trad('Équipe'), trad('Droits d\'accès et habilitations'), '')}
          ${aboSectionVisible() ? itemHtml('abonnement', 'paiement', 'is-neutre', trad('Mon abonnement'), trad('Offre, carte et factures'), '') : ''}
          ${itemHtml('reminders', 'rappels', 'is-amber', trad('Rappels et notifications'), trad('Notifications push et périodicités'), alerteRappels ? `<span class="plus-sheet-item-pastille"><span></span><span></span></span>` : '')}
          <button type="button" class="plus-sheet-item is-deconnexion" id="plus-sheet-logout">
            <span class="plus-sheet-item-gauche">
              <span class="plus-sheet-item-icone is-neutre"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg></span>
              <span class="plus-sheet-item-texte">
                <span class="plus-sheet-item-titre">${trad('Se déconnecter')}</span>
                <span class="plus-sheet-item-sous">${trad('Terminer la session actuelle')}</span>
              </span>
            </span>
            <span class="plus-sheet-item-version">v${esc(APP_VERSION)}</span>
          </button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  overlay.querySelector('#plus-sheet-fermer-x').addEventListener('click', () => overlay.remove());
  overlay.querySelectorAll('[data-nav]').forEach(btn => btn.addEventListener('click', () => {
    overlay.remove();
    goTo(btn.dataset.nav);
  }));
  overlay.querySelector('#plus-sheet-logout').addEventListener('click', () => { overlay.remove(); doLogout(); });
}
