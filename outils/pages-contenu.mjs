// Pages de contenu du site public (référencement) : une page par sujet de recherche, en français ET en anglais.
// Les faits (offres, capacités, fonctions) sont ceux de la page d'accueil : à tenir d'accord avec elle.
// Dans les textes : {{lien:ID}} devient l'adresse de la page ID dans la langue de la page ; {{accueil}} la page d'accueil ;
// {{essai}} le lien d'inscription. Mise en page : outils/generer-pages-publiques.mjs.

import { BOUTIQUES } from './seo-config.mjs';
import { PAGE_API } from './pages-api.mjs';

// Ce que les textes disent des applications mobiles suit l'état RÉEL des boutiques (BOUTIQUES dans seo-config.mjs) : rien n'est annoncé avant sa mise en ligne.
const IPHONE = BOUTIQUES.appStore.enLigne;
const PLAY = BOUTIQUES.googlePlay.enLigne;
const MOBILE = {
  fr: { avec: IPHONE ? 'des applications Android et iPhone' : 'une application Android', en: IPHONE ? 'Android et iPhone' : 'Android', existe: IPHONE ? 'existe en applications Android et iPhone' : 'existe en application Android' },
  en: { avec: IPHONE ? 'Android and iPhone apps' : 'an Android app', en: IPHONE ? 'Android and iPhone apps' : 'an Android app', existe: IPHONE ? 'there are also Android and iPhone apps' : 'there is also an Android app' },
};
const DISPO = { fr: IPHONE && PLAY ? 'Android et iPhone' : (IPHONE ? 'iPhone' : 'Android'), en: IPHONE && PLAY ? 'Android and iPhone' : (IPHONE ? 'iPhone' : 'Android') };

export const PAGES = [
  // ───────────────────────────────────────────────────────── 1. GMAO
  {
    id: 'gmao',
    fr: {
      fichier: 'logiciel-gmao-parc-engins.html',
      titre: 'Logiciel GMAO pour parc d\'engins et de machines | KALEA',
      description: 'GMAO simple pour engins, véhicules et machines : plans d\'entretien tirés des manuels, rappels d\'échéance et historique. Gratuit pour 2 machines.',
      fil: 'Logiciel GMAO',
      h1: 'Un logiciel GMAO simple pour votre parc d\'engins, de véhicules et de machines',
      intro: 'Une GMAO (gestion de la maintenance assistée par ordinateur) sert à savoir <strong>quelle machine doit être entretenue, quand, par qui, avec quelles pièces et pour quel coût</strong>. Beaucoup de solutions sont pensées pour de grandes usines. KALEA est conçue pour les entreprises qui ont <strong>de quelques machines à quelques dizaines</strong> : travaux publics, espaces verts, transport, location, collectivités.',
      sections: [
        { h2: 'Ce que fait KALEA, concrètement', liste: [
          '<strong>Plans d\'entretien depuis les manuels</strong> : vous déposez le PDF constructeur, KALEA en tire les tâches et les échéances. Voir <a href="{{lien:plan}}">le plan d\'entretien automatique</a>.',
          '<strong>Suivi à l\'heure, au kilomètre ou au calendrier</strong> : la première échéance atteinte déclenche l\'alerte. Voir <a href="{{lien:suivi}}">le suivi des engins de chantier</a>.',
          '<strong>Rappels avant l\'échéance</strong> par e-mail et notifications sur téléphone, pour le gérant comme pour le mécanicien.',
          '<strong>Agenda et interventions</strong> : planning des entretiens, checklist de ce qui est fait, historique de chaque machine.',
          '<strong>Pièces et stock</strong> : liste des pièces à commander regroupée par famille, kits d\'entretien, alertes de rupture (module Stocks &amp; SAV, offre Enterprise).',
          '<strong>Coûts et TCO</strong> : coût horaire par machine, amortissement, seuils de rentabilité (à partir de l\'offre Business).',
          '<strong>QR codes</strong> collés sur les machines : un scan ouvre la fiche de l\'engin sur le téléphone (à partir de l\'offre Business).',
          '<strong>Compteurs automatiques</strong> (télémétrie) pour mettre à jour les heures et les kilomètres sans saisie (offre Enterprise, matériel en sus).',
        ] },
        { h2: 'Pour qui ?', paras: [
          'Pour les entreprises de travaux, les paysagistes, les loueurs de matériel, les transporteurs et les collectivités qui gèrent un parc d\'engins et de véhicules <strong>sans service maintenance dédié</strong>, ou avec un seul responsable d\'atelier. L\'application fonctionne sur ordinateur et sur téléphone, avec ' + MOBILE.fr.avec + '.',
        ] },
        { h2: 'GMAO pour le BTP, le transport, l\'agricole', liste: [
          '<strong>BTP et terrassement</strong> : pelles, chargeuses, compacteurs suivis aux heures, QR code sur la machine, saisie sans réseau sur le chantier. Voir <a href="{{lien:btp}}">la GMAO pour le BTP</a>.',
          '<strong>Transport et livraison</strong> : camions et utilitaires suivis au kilomètre, avec une échéance au calendrier en plus quand il le faut. Voir <a href="{{lien:transport}}">la GMAO transport</a>.',
          '<strong>Agricole et espaces verts</strong> : tracteurs et matériels saisonniers suivis aux heures ou au calendrier.',
          '<strong>Location de matériel</strong> : historique et prochaine échéance de chaque machine, consultables avant qu\'elle reparte.',
        ] },
        { h2: 'Choisir une GMAO pour un petit parc : les bonnes questions', liste: [
          '<strong>Qui saisira les compteurs ?</strong> Si la saisie n\'est pas rapide sur téléphone, elle ne sera pas faite.',
          '<strong>D\'où viennent les plans d\'entretien ?</strong> Tout retaper à la main prend des jours : vérifiez ce que le logiciel fait des manuels.',
          '<strong>Fonctionne-t-elle sans réseau</strong>, là où travaillent vos machines ?',
          '<strong>Qui est prévenu</strong>, et comment, avant une échéance ?',
          '<strong>Le prix est-il affiché</strong>, par machine et par utilisateur, sans devis ni engagement ?',
          '<strong>Pouvez-vous récupérer vos données</strong> si vous changez d\'outil ?',
        ] },
        { h2: 'GMAO ou tableur ?', paras: [
          'Un tableur convient pour démarrer avec très peu de machines. La GMAO devient utile quand les échéances se multiplient et que plusieurs personnes interviennent : elle prévient, garde l\'historique de chaque machine et évite les fichiers en double. Voir aussi <a href="{{lien:suivi}}">le suivi des engins de chantier</a>.',
        ] },
        { h2: 'Une GMAO pensée pour démarrer vite', paras: [
          'Pas de paramétrage interminable : <strong>vous importez le manuel, vous relisez le plan proposé, vous validez</strong>. Le plan reste modifiable ; chaque tâche peut avoir sa propre échéance. Si vous ne trouvez pas le carnet de votre modèle, nous pouvons établir le plan à votre place (29 € TTC par plan, sur demande).',
        ] },
        { h2: 'Tarifs', paras: [
          'Gratuit pour <strong>2 machines</strong>. Ensuite : <strong>Starter 12 €/mois</strong> (5 machines), <strong>Business 39 €/mois</strong> (20 machines, utilisateurs illimités, ordres de travail, QR codes, coûts et TCO, statistiques), <strong>Enterprise 79 €/mois</strong> (40 machines, Stocks &amp; SAV, signature numérique, télémétrie, API ouverte en lecture seule). Prix mensuels toutes taxes comprises, sans engagement, avec des machines supplémentaires facturées à l\'unité selon l\'offre. Le détail et un simulateur sont sur <a href="{{accueil}}#tarifs">la page Tarifs</a>.',
        ] },
        { h2: 'Conçu en Nouvelle-Calédonie', paras: [
          'KALEA est éditée en Nouvelle-Calédonie. Les données de votre société ne sont lisibles que par les comptes de votre société, et l\'historique s\'exporte en CSV.',
        ] },
      ],
      faq: [
        { q: 'Qu\'est-ce qu\'une GMAO ?', r: 'Une GMAO est un logiciel de gestion de la maintenance : il centralise les machines, les plans d\'entretien, les échéances, les interventions, les pièces et les coûts, pour éviter les entretiens oubliés et les pannes évitables.' },
        { q: 'KALEA est-elle une vraie GMAO ?', r: 'Oui, pour la maintenance préventive d\'un parc d\'engins, de véhicules et de machines : plans, échéances, rappels, interventions, pièces et coûts. Elle vise la simplicité plutôt que la couverture d\'un site industriel complet.' },
        { q: 'Faut-il installer quelque chose ?', r: 'Non. KALEA fonctionne dans le navigateur, sur ordinateur et sur téléphone, et ' + MOBILE.fr.existe + '.' },
        { q: 'Puis-je l\'essayer gratuitement ?', r: 'Oui : l\'offre Gratuit couvre 2 machines, sans carte bancaire.' },
        { q: 'Combien coûte une GMAO comme KALEA ?', r: 'Gratuit pour 2 machines, puis 12 € par mois pour 5 machines, 39 € pour 20 machines et 79 € pour 40 machines, toutes taxes comprises et sans engagement.' },
        { q: 'Peut-on reprendre la liste de machines que nous avons déjà ?', r: 'Oui : le gérant peut importer plusieurs machines depuis un fichier CSV préparé dans un tableur, avec un aperçu avant création.' },
        { q: 'La GMAO fonctionne-t-elle sans réseau ?', r: 'Les dernières données restent consultables et vous pouvez enregistrer une intervention ou signaler une panne ; l\'envoi se fait au retour du réseau.' },
      ],
    },
    en: {
      fichier: 'en/cmms-fleet-maintenance-software.html',
      titre: 'CMMS software for equipment and vehicle fleets | KALEA',
      description: 'Simple CMMS for equipment, vehicles and machines: maintenance plans built from manuals, due-date reminders and history. Free for 2 machines.',
      fil: 'CMMS software',
      h1: 'Simple CMMS software for your equipment, vehicle and machine fleet',
      intro: 'A CMMS (computerised maintenance management system) tells you <strong>which machine needs servicing, when, by whom, with which parts and at what cost</strong>. Many tools are designed for large plants. KALEA is built for companies with <strong>a few machines up to a few dozen</strong>: civil works, landscaping, transport, rental, local authorities.',
      sections: [
        { h2: 'What KALEA does, in practice', liste: [
          '<strong>Maintenance plans from the manuals</strong>: upload the manufacturer PDF and KALEA extracts the tasks and intervals. See <a href="{{lien:plan}}">the automatic maintenance plan</a>.',
          '<strong>Tracking by hours, kilometres or calendar</strong>: the first interval reached triggers the alert. See <a href="{{lien:suivi}}">construction equipment tracking</a>.',
          '<strong>Reminders before the due date</strong> by e-mail and phone notifications, for the manager and the mechanic alike.',
          '<strong>Schedule and service jobs</strong>: maintenance planning, a checklist of what was done, and a full history for each machine.',
          '<strong>Parts and stock</strong>: the list of parts to order grouped by family, maintenance kits, stock-out alerts (Stock &amp; Service module, Enterprise plan).',
          '<strong>Costs and TCO</strong>: hourly cost per machine, depreciation, break-even thresholds (from the Business plan).',
          '<strong>QR codes</strong> stuck on the machines: one scan opens the machine sheet on the phone (from the Business plan).',
          '<strong>Automatic meters</strong> (telemetry) to update hours and kilometres without manual entry (Enterprise plan, hardware extra).',
        ] },
        { h2: 'Who is it for?', paras: [
          'For construction companies, landscapers, equipment rental firms, carriers and local authorities that run a fleet of machines and vehicles <strong>without a dedicated maintenance department</strong>, or with a single workshop manager. It works on computer and phone, and there is ' + MOBILE.en.avec + '.',
        ] },
        { h2: 'CMMS for construction, transport and farming', liste: [
          '<strong>Construction and earthworks</strong>: excavators, loaders and compactors tracked in hours, a QR code on the machine, offline entry on site. See <a href="{{lien:btp}}">the construction CMMS</a>.',
          '<strong>Transport and delivery</strong>: trucks and vans tracked in kilometres, with a calendar due date on top when needed. See <a href="{{lien:transport}}">fleet maintenance for transport</a>.',
          '<strong>Farming and landscaping</strong>: tractors and seasonal equipment tracked in hours or by calendar.',
          '<strong>Equipment rental</strong>: each machine\'s history and next due date, readable before it goes out again.',
        ] },
        { h2: 'Choosing a CMMS for a small fleet: the right questions', liste: [
          '<strong>Who will enter the readings?</strong> If entry is not quick on a phone, it won\'t happen.',
          '<strong>Where do the maintenance plans come from?</strong> Retyping everything takes days: check what the software does with manuals.',
          '<strong>Does it work offline</strong>, where your machines work?',
          '<strong>Who gets warned</strong>, and how, before a due date?',
          '<strong>Is the price published</strong>, per machine and per user, with no quote or commitment?',
          '<strong>Can you get your data back</strong> if you change tools?',
        ] },
        { h2: 'CMMS or spreadsheet?', paras: [
          'A spreadsheet is fine to start with very few machines. A CMMS becomes useful when due dates multiply and several people are involved: it warns you, keeps each machine\'s history and avoids duplicate files. See also <a href="{{lien:suivi}}">construction equipment tracking</a>.',
        ] },
        { h2: 'A CMMS designed to get started fast', paras: [
          'No endless set-up: <strong>you import the manual, review the proposed plan and validate it</strong>. The plan stays editable, and each task can have its own interval. If you can\'t find the manual for your model, we can build the plan for you (€29 including tax per plan, on request).',
        ] },
        { h2: 'Pricing', paras: [
          'Free for <strong>2 machines</strong>. Then: <strong>Starter €12/month</strong> (5 machines), <strong>Business €39/month</strong> (20 machines, unlimited users, work orders, QR codes, costs and TCO, statistics), <strong>Enterprise €79/month</strong> (40 machines, Stock &amp; Service, digital signature, telemetry, read-only open API). Monthly prices include all taxes, with no commitment; extra machines are billed individually depending on the plan. Details and a simulator are on <a href="{{accueil}}#tarifs">the pricing section</a>.',
        ] },
        { h2: 'Designed in New Caledonia', paras: [
          'KALEA is published in New Caledonia. Your company\'s data can only be read by your company\'s accounts, and the history can be exported as CSV.',
        ] },
      ],
      faq: [
        { q: 'What is a CMMS?', r: 'A CMMS is maintenance management software: it centralises machines, maintenance plans, due dates, service jobs, parts and costs, to avoid forgotten services and avoidable breakdowns.' },
        { q: 'Is KALEA a real CMMS?', r: 'Yes, for preventive maintenance of a fleet of equipment, vehicles and machines: plans, intervals, reminders, service jobs, parts and costs. It favours simplicity over covering a full industrial site.' },
        { q: 'Do I need to install anything?', r: 'No. KALEA runs in the browser, on computer and phone, and ' + MOBILE.en.existe + '.' },
        { q: 'Can I try it for free?', r: 'Yes: the Free plan covers 2 machines, with no credit card.' },
        { q: 'How much does a CMMS like KALEA cost?', r: 'Free for 2 machines, then €12 per month for 5 machines, €39 for 20 machines and €79 for 40 machines, all taxes included and with no commitment.' },
        { q: 'Can we reuse the machine list we already have?', r: 'Yes: the manager can import several machines from a CSV file prepared in a spreadsheet, with a preview before creation.' },
        { q: 'Does the CMMS work offline?', r: 'The latest data stays readable and you can record a service job or report a breakdown; it is sent when the network comes back.' },
      ],
    },
  },

  // ───────────────────────────────────────────────────────── 2. Plan d'entretien automatique
  {
    id: 'plan',
    fr: {
      fichier: 'plan-entretien-automatique.html',
      titre: 'Plan d\'entretien automatique depuis le manuel | KALEA',
      description: 'Déposez le PDF du manuel de votre engin : KALEA en tire les tâches et les échéances (heures, km, calendrier). Vous validez le plan. Gratuit pour 2 machines.',
      fil: 'Plan d\'entretien automatique',
      h1: 'Plan d\'entretien automatique : déposez le manuel, KALEA construit le plan',
      intro: 'Chercher la bonne page dans quarante manuels, recopier des intervalles, oublier une échéance… KALEA fait ce travail à votre place : <strong>vous déposez le manuel constructeur, la lecture automatique en tire un plan d\'entretien</strong>, et vous gardez la main pour le relire et le corriger.',
      sections: [
        { h2: 'En trois étapes', liste: [
          '<strong>Importez le manuel.</strong> Déposez le PDF constructeur de la machine. Une photo de la plaque ou du carnet suffit à retrouver le bon document ; le modèle et l\'année peuvent être précisés.',
          '<strong>Validez le plan proposé.</strong> KALEA en tire les tâches, les échéances et l\'unité de suivi (heures, kilomètres ou mois), premier entretien compris. Vous relisez, vous corrigez si besoin, puis vous confirmez.',
          '<strong>Suivez, puis commandez.</strong> Vous relevez le compteur quand vous voulez : le tableau d\'échéances se met à jour, les rappels partent avant la date, et la liste de pièces se regroupe par famille.',
        ] },
        { h2: 'Ce que KALEA extrait du manuel', liste: [
          'les <strong>intervalles récurrents</strong>, en heures, en kilomètres ou au calendrier ;',
          'les <strong>fiches d\'entretien</strong> et les spécifications (huiles, filtres, graisses…) ;',
          'les <strong>préconisations</strong> du constructeur, tâche par tâche.',
        ] },
        { h2: 'Vous gardez la main', paras: [
          'Le plan n\'est jamais figé : chaque tâche peut être modifiée, et chacune peut avoir <strong>sa propre échéance</strong>. Une machine suit son compteur horaire et son calendrier en même temps (double suivi) : <strong>la première échéance atteinte</strong> déclenche l\'alerte et prépare la checklist d\'intervention. Le plan proposé ne remplace ni les recommandations du constructeur, ni l\'avis d\'un professionnel.',
        ] },
        { h2: 'Et si le manuel est introuvable ?', paras: [
          'Vous n\'avez pas le temps, ou vous ne retrouvez pas le carnet de votre modèle ? Envoyez-nous la photo de la plaque constructeur : nous recherchons et configurons le plan dans l\'application. Cette prestation coûte <strong>29 € TTC par plan</strong>, payable une fois le plan livré et validé avec vous.',
        ] },
        { h2: 'Aller plus loin', paras: [
          'Une fois le plan en place : <a href="{{lien:suivi}}">suivi des engins de chantier</a> (compteurs, QR codes, signalement de panne) et <a href="{{lien:gmao}}">logiciel GMAO complet</a> (pièces, stock, coûts).',
        ] },
      ],
      faq: [
        { q: 'Quels documents puis-je importer ?', r: 'Le manuel ou le carnet d\'entretien du constructeur au format PDF. Une photo de la plaque constructeur aide à retrouver le bon document.' },
        { q: 'Le plan généré est-il fiable ?', r: 'Il s\'appuie sur votre manuel, mais c\'est à vous de le relire et de le valider avant de l\'utiliser. KALEA ne remplace ni les préconisations du constructeur ni l\'avis d\'un professionnel qualifié.' },
        { q: 'Puis-je modifier le plan ?', r: 'Oui : tâches, intervalles et unités de suivi restent modifiables, machine par machine.' },
        { q: 'Combien d\'analyses de manuel sont incluses ?', r: 'Chaque offre inclut un quota mensuel d\'analyses de carnet (10 dans l\'offre Gratuit). Le détail est dans le tableau comparatif de la page Tarifs.' },
      ],
    },
    en: {
      fichier: 'en/automatic-maintenance-plan.html',
      titre: 'Automatic maintenance plan from the manual | KALEA',
      description: 'Upload your machine\'s manual PDF: KALEA extracts the tasks and intervals (hours, km, calendar). You review, you validate. Free for 2 machines.',
      fil: 'Automatic maintenance plan',
      h1: 'Automatic maintenance plan: upload the manual, KALEA builds the plan',
      intro: 'Hunting for the right page in forty manuals, copying out intervals, forgetting a service… KALEA does that work for you: <strong>you upload the manufacturer manual, automatic reading builds a maintenance plan from it</strong>, and you stay in control to review and correct it.',
      sections: [
        { h2: 'In three steps', liste: [
          '<strong>Import the manual.</strong> Upload the machine\'s manufacturer PDF. A photo of the plate or logbook is enough to find the right document; you can add the model and year.',
          '<strong>Validate the proposed plan.</strong> KALEA extracts the tasks, the intervals and the tracking unit (hours, kilometres or months), first service included. You review, correct if needed, then confirm.',
          '<strong>Track, then order.</strong> Read the meter whenever you like: the schedule updates, reminders go out before the due date, and the parts list is grouped by family.',
        ] },
        { h2: 'What KALEA extracts from the manual', liste: [
          'the <strong>recurring intervals</strong>, in hours, kilometres or calendar time;',
          'the <strong>service sheets</strong> and specifications (oils, filters, greases…);',
          'the manufacturer\'s <strong>recommendations</strong>, task by task.',
        ] },
        { h2: 'You stay in control', paras: [
          'The plan is never locked: every task can be edited, and each one can have <strong>its own due date</strong>. A machine follows its hour meter and its calendar at the same time (dual tracking): <strong>the first interval reached</strong> triggers the alert and prepares the service checklist. The proposed plan does not replace the manufacturer\'s recommendations or a qualified professional\'s advice.',
        ] },
        { h2: 'What if the manual can\'t be found?', paras: [
          'No time, or you can\'t find the logbook for your model? Send us a photo of the manufacturer\'s plate: we find the manual and set up the plan in the application. This service costs <strong>€29 including tax per plan</strong>, payable once the plan has been delivered and agreed with you.',
        ] },
        { h2: 'Going further', paras: [
          'Once the plan is in place: <a href="{{lien:suivi}}">construction equipment tracking</a> (meters, QR codes, breakdown reporting) and the <a href="{{lien:gmao}}">full CMMS</a> (parts, stock, costs).',
        ] },
      ],
      faq: [
        { q: 'Which documents can I import?', r: 'The manufacturer\'s manual or service logbook as a PDF. A photo of the manufacturer\'s plate helps find the right document.' },
        { q: 'Is the generated plan reliable?', r: 'It is based on your manual, but you must review and validate it before using it. KALEA does not replace the manufacturer\'s recommendations or a qualified professional\'s advice.' },
        { q: 'Can I edit the plan?', r: 'Yes: tasks, intervals and tracking units stay editable, machine by machine.' },
        { q: 'How many manual analyses are included?', r: 'Each plan includes a monthly quota of logbook analyses (10 on the Free plan). Details are in the comparison table of the pricing section.' },
      ],
    },
  },

  // ───────────────────────────────────────────────────────── 3. Suivi des engins de chantier
  {
    id: 'suivi',
    fr: {
      fichier: 'suivi-engins-chantier.html',
      titre: 'Suivi des engins de chantier : entretien, heures, km | KALEA',
      description: 'Suivi des engins de chantier : heures, km et calendrier, rappels d\'entretien, pannes et historique de chaque machine. Gratuit pour 2 machines.',
      fil: 'Suivi des engins de chantier',
      h1: 'Suivi des engins de chantier : heures, entretien et pannes',
      intro: 'Un engin arrêté, c\'est du travail qui attend, un chantier décalé ou une location à payer à la place. Le <strong>suivi des engins de chantier</strong> consiste à savoir, pour chaque machine, où en est son compteur, quel entretien arrive et ce qui a déjà été fait. KALEA suit chaque engin <strong>à son rythme réel</strong> : au compteur horaire, au kilométrage, au calendrier, ou compteur et calendrier à la fois, et prévient avant que l\'échéance ne soit dépassée.',
      sections: [
        { h2: 'Ce qu\'il faut suivre pour chaque engin', liste: [
          '<strong>Le compteur</strong> : heures moteur ou kilomètres, relevé assez souvent pour que les échéances restent justes.',
          '<strong>Les échéances d\'entretien</strong> : vidanges, filtres, graissage, contrôles, selon le carnet du constructeur.',
          '<strong>L\'historique</strong> : qui a fait quoi, quand, à quel compteur, avec quelles pièces.',
          '<strong>Les pannes</strong> : ce qui a été signalé, ce qui est résolu, ce qui attend.',
          '<strong>Les dépenses</strong> : pièces, main-d\'œuvre, frais, pour savoir ce que coûte vraiment chaque machine.',
        ] },
        { h2: 'Heures, kilomètres ou calendrier selon la machine', paras: [
          'Une pelle, une chargeuse ou un compacteur se suivent aux heures, un camion ou un fourgon aux kilomètres, une remorque ou un équipement peu utilisé plutôt au calendrier. KALEA gère <strong>les trois</strong>, et un <strong>double suivi</strong> quand il le faut (par exemple heures et calendrier) : la première échéance atteinte déclenche l\'alerte et prépare la checklist de l\'intervention.',
          'Les intervalles ne sont pas à inventer : KALEA les tire du manuel de la machine, et vous les relisez avant de valider. Voir <a href="{{lien:plan}}">le plan d\'entretien automatique</a>.',
        ] },
        { h2: 'Relever le compteur, sans y passer du temps', liste: [
          '<strong>Saisie en un geste</strong> depuis la fiche de la machine.',
          '<strong>Relevé en photo</strong> : photographiez le compteur, KALEA lit la valeur (selon l\'offre).',
          '<strong>Compteurs automatiques</strong> avec un boîtier de télémétrie : les heures et les kilomètres se mettent à jour tout seuls (offre Enterprise, matériel en sus).',
        ] },
        { h2: 'Un QR code sur chaque engin', paras: [
          'Collez un QR code sur la machine : <strong>un scan avec l\'appareil photo du téléphone ouvre directement sa fiche</strong> (compteur, prochaine échéance, historique, bouton d\'intervention). Pratique sur un chantier, où personne n\'a le temps de chercher dans une liste. Les QR codes équipements et chantiers sont inclus à partir de l\'offre Business.',
        ] },
        { h2: 'Rappels et pannes', liste: [
          '<strong>Rappels avant l\'échéance</strong> par e-mail et notifications.',
          '<strong>Signalement de panne</strong> depuis le téléphone, en quelques secondes ; le gérant est prévenu dans l\'application.',
          '<strong>Coût d\'arrêt</strong> d\'une panne, pour mesurer ce que coûte un engin immobilisé (module Coûts &amp; TCO, à partir de l\'offre Business).',
          '<strong>Travail en équipe</strong> : à partir de l\'offre Business, les utilisateurs sont illimités ; chacun a son droit d\'accès et peut recevoir des ordres de travail.',
        ] },
        { h2: 'Sur un chantier sans réseau', paras: [
          'Là où le téléphone ne capte pas, KALEA garde une copie des dernières données reçues : vous les consultez, vous enregistrez une intervention ou vous signalez une panne, et <strong>l\'envoi se fait au retour du réseau</strong>.',
        ] },
        { h2: 'Tableur, carnet papier ou logiciel de suivi ?', paras: [
          'Pour deux ou trois machines et une seule personne, un tableur bien tenu peut suffire. Il atteint ses limites quand le parc grandit : personne ne pense à ouvrir le fichier, les compteurs ne sont plus à jour, l\'historique est dispersé entre le carnet de la cabine et le bureau, et <strong>rien ne vous prévient</strong>. Un logiciel de suivi envoie les rappels, garde l\'historique sur la fiche de chaque engin et le rend lisible depuis le chantier.',
        ] },
        { h2: 'Mettre le suivi en place', liste: [
          '<strong>Créez vos engins</strong>, un par un ou en important la liste que vous avez déjà dans un tableur (fichier CSV).',
          '<strong>Déposez le manuel</strong> de chaque machine, puis relisez et validez le plan proposé.',
          '<strong>Relevez les compteurs</strong> actuels : les échéances se calculent à partir d\'eux.',
          '<strong>Collez les QR codes</strong> sur les engins (à partir de l\'offre Business).',
        ] },
        { h2: 'Et les contrôles réglementaires ?', paras: [
          'Si le plan ne contient pas un contrôle périodique que vous devez faire (vérification d\'un équipement de levage, par exemple), vous pouvez <strong>ajouter la tâche manquante</strong>, suivie au calendrier avec le double suivi quand la machine est déjà suivie au compteur. KALEA vous la rappelle ; elle ne remplace ni la personne ni l\'organisme habilité à faire la vérification.',
        ] },
        { h2: 'Aller plus loin', paras: [
          'Pour les pièces, les stocks et les coûts, voir <a href="{{lien:gmao}}">le logiciel GMAO complet</a>. Pour chiffrer une machine tout de suite : le <a href="{{lien:calculateur}}">calculateur gratuit de coût horaire</a>.',
        ] },
      ],
      faq: [
        { q: 'Peut-on suivre ses engins de chantier avec Excel ?', r: 'Oui pour un très petit parc, à condition de tenir le fichier à jour et de penser à le consulter. Un logiciel de suivi ajoute les rappels automatiques, l\'historique par machine et l\'accès depuis le téléphone. Vous pouvez importer votre liste de machines au format CSV pour ne pas repartir de zéro.' },
        { q: 'KALEA localise-t-elle les engins ?', r: 'KALEA sert d\'abord à suivre l\'entretien. La position d\'une machine demande un boîtier de télémétrie compatible (offre Enterprise, matériel en sus) : écrivez-nous avant d\'acheter un boîtier.' },
        { q: 'Puis-je suivre des véhicules et des engins dans le même outil ?', r: 'Oui : chaque machine choisit son unité de suivi (heures ou kilomètres), avec un calendrier en plus si besoin.' },
        { q: 'Faut-il un boîtier sur chaque machine ?', r: 'Non. Le relevé manuel ou en photo suffit. Les compteurs automatiques sont une option (offre Enterprise, matériel en sus).' },
        { q: 'Les QR codes sont-ils inclus ?', r: 'Oui à partir de l\'offre Business. Vous imprimez l\'étiquette depuis l\'application.' },
        { q: 'L\'application fonctionne-t-elle sur téléphone ?', r: 'Oui, dans le navigateur et en application ' + MOBILE.fr.en + '. Le téléphone sert au relevé du compteur, au scan des QR codes et au signalement de panne.' },
      ],
    },
    en: {
      fichier: 'en/construction-equipment-maintenance-tracking.html',
      titre: 'Construction equipment maintenance tracking: hours, km | KALEA',
      description: 'Track construction equipment maintenance by hours, km or calendar: reminders, breakdowns and each machine\'s history. Free for 2 machines.',
      fil: 'Equipment maintenance tracking',
      h1: 'Construction equipment maintenance tracking: hours, service and breakdowns',
      intro: 'A machine that is stopped means work waiting, a delayed site or a rental to pay for instead. <strong>Construction equipment tracking</strong> means knowing, for each machine, where its meter stands, which service is coming and what has already been done. KALEA tracks each machine <strong>at its real pace</strong>: by hour meter, by mileage, by calendar, or meter and calendar at once, and warns you before the due date is missed.',
      sections: [
        { h2: 'What to track for each machine', liste: [
          '<strong>The meter</strong>: engine hours or kilometres, read often enough for due dates to stay right.',
          '<strong>Service due dates</strong>: oil changes, filters, greasing, inspections, following the manufacturer\'s logbook.',
          '<strong>The history</strong>: who did what, when, at which reading, with which parts.',
          '<strong>Breakdowns</strong>: what was reported, what is fixed, what is waiting.',
          '<strong>Spending</strong>: parts, labour, expenses, to know what each machine really costs.',
        ] },
        { h2: 'Hours, kilometres or calendar, depending on the machine', paras: [
          'An excavator, a loader or a compactor is tracked in hours, a truck or a van in kilometres, a trailer or rarely used equipment rather by calendar. KALEA handles <strong>all three</strong>, with <strong>dual tracking</strong> when needed (for example hours and calendar): the first interval reached triggers the alert and prepares the service checklist.',
          'You don\'t have to invent the intervals: KALEA extracts them from the machine\'s manual, and you review them before validating. See <a href="{{lien:plan}}">the automatic maintenance plan</a>.',
        ] },
        { h2: 'Reading the meter without wasting time', liste: [
          '<strong>One-step entry</strong> from the machine sheet.',
          '<strong>Photo reading</strong>: photograph the meter and KALEA reads the value (depending on the plan).',
          '<strong>Automatic meters</strong> with a telemetry box: hours and kilometres update on their own (Enterprise plan, hardware extra).',
        ] },
        { h2: 'A QR code on every machine', paras: [
          'Stick a QR code on the machine: <strong>one scan with the phone camera opens its sheet directly</strong> (meter, next due date, history, service button). Handy on a site, where nobody has time to search a list. Equipment and site QR codes are included from the Business plan.',
        ] },
        { h2: 'Reminders and breakdowns', liste: [
          '<strong>Reminders before the due date</strong> by e-mail and notifications.',
          '<strong>Breakdown reporting</strong> from the phone, in a few seconds; the manager is alerted in the app.',
          '<strong>Downtime cost</strong> of a breakdown, to measure what a stopped machine costs (Costs &amp; TCO module, from the Business plan).',
          '<strong>Teamwork</strong>: from the Business plan, users are unlimited; each one has their own access level and can be given work orders.',
        ] },
        { h2: 'On a site with no signal', paras: [
          'Where the phone gets no signal, KALEA keeps a copy of the last data received: you can read it, record a service job or report a breakdown, and <strong>it is sent when the network comes back</strong>.',
        ] },
        { h2: 'Spreadsheet, paper logbook or tracking software?', paras: [
          'For two or three machines and a single person, a well-kept spreadsheet may be enough. It reaches its limits as the fleet grows: nobody thinks of opening the file, readings are out of date, history is split between the cab logbook and the office, and <strong>nothing warns you</strong>. Tracking software sends reminders, keeps the history on each machine\'s sheet and makes it readable from the site.',
        ] },
        { h2: 'Setting up your tracking', liste: [
          '<strong>Create your machines</strong>, one by one or by importing the list you already have in a spreadsheet (CSV file).',
          '<strong>Upload the manual</strong> of each machine, then review and validate the proposed plan.',
          '<strong>Enter the current readings</strong>: due dates are worked out from them.',
          '<strong>Stick the QR codes</strong> on the machines (from the Business plan).',
        ] },
        { h2: 'What about statutory inspections?', paras: [
          'If the plan lacks a periodic inspection you have to carry out (a lifting equipment check, for example), you can <strong>add the missing task</strong>, tracked by calendar with dual tracking when the machine is already tracked by meter. KALEA reminds you; it does not replace the person or body authorised to carry out the inspection.',
        ] },
        { h2: 'Going further', paras: [
          'For parts, stock and costs, see <a href="{{lien:gmao}}">the full CMMS</a>. To put a figure on a machine right away: the <a href="{{lien:calculateur}}">free hourly cost calculator</a>.',
        ] },
      ],
      faq: [
        { q: 'Can I track construction equipment with Excel?', r: 'Yes for a very small fleet, provided the file is kept up to date and someone remembers to check it. Tracking software adds automatic reminders, a history per machine and access from the phone. You can import your machine list as a CSV file so you don\'t start from scratch.' },
        { q: 'Does KALEA locate the machines?', r: 'KALEA is first of all for maintenance tracking. A machine\'s position requires a compatible telemetry box (Enterprise plan, hardware extra): write to us before buying one.' },
        { q: 'Can I track vehicles and equipment in the same tool?', r: 'Yes: each machine picks its tracking unit (hours or kilometres), with a calendar on top if needed.' },
        { q: 'Do I need a box on every machine?', r: 'No. Manual or photo reading is enough. Automatic meters are an option (Enterprise plan, hardware extra).' },
        { q: 'Are QR codes included?', r: 'Yes, from the Business plan. You print the label from the application.' },
        { q: 'Does it work on a phone?', r: 'Yes, in the browser and as ' + MOBILE.en.en + '. The phone is used for meter reading, QR code scanning and breakdown reporting.' },
      ],
    },
  },

  // ───────────────────────────────────────────────────────── GMAO pour le BTP
  {
    id: 'btp',
    fr: {
      fichier: 'gmao-btp-engins-chantier.html',
      titre: 'GMAO BTP : entretien des engins et du matériel | KALEA',
      description: 'GMAO pour entreprises du BTP et de terrassement : engins suivis aux heures, pannes signalées depuis le chantier, VGP rappelées. Gratuit pour 2 machines.',
      fil: 'GMAO BTP',
      h1: 'GMAO pour le BTP : l\'entretien de vos engins, depuis le chantier jusqu\'au bureau',
      intro: 'Dans le bâtiment et les travaux publics, les machines sont rarement à l\'atelier : elles sont sur les chantiers, avec des conducteurs qui changent et un réseau qui ne passe pas partout. Une <strong>GMAO pour le BTP</strong> doit donc être saisie sur place, en quelques secondes, et prévenir le bureau sans attendre le vendredi. C\'est pour des entreprises de <strong>quelques engins à quelques dizaines</strong> que KALEA est conçue.',
      sections: [
        { h2: 'Le matériel d\'une entreprise du BTP, dans une seule liste', paras: [
          'Pelles, mini-pelles, chargeuses, compacteurs, groupes électrogènes, compresseurs, remorques, fourgons : chaque matériel a sa fiche, sa catégorie et son mode de suivi. Les engins se suivent <strong>aux heures</strong>, les véhicules <strong>aux kilomètres</strong>, le petit matériel plutôt <strong>au calendrier</strong>, avec un second suivi quand le carnet mélange les unités.',
          'Vous partez d\'une liste tenue dans un tableur ? Le gérant l\'importe en une fois au format CSV. Pour les échéances, déposez le manuel constructeur : voir <a href="{{lien:plan}}">le plan d\'entretien automatique</a>.',
        ] },
        { h2: 'Qui fait quoi, entre le chantier et le bureau', liste: [
          '<strong>Le conducteur d\'engin</strong> relève le compteur, signale une panne en indiquant sa gravité et si la machine est à l\'arrêt, et traite les ordres de travail qui lui sont confiés.',
          '<strong>Le chef d\'atelier ou le mécanicien</strong> suit les pannes, planifie les entretiens, enregistre les interventions et prépare les pièces.',
          '<strong>Le gérant</strong> voit les retards, les machines immobilisées et ce que coûte chaque engin.',
          'Les offres Gratuit et Starter comptent un seul utilisateur. Pour travailler à plusieurs, chacun avec son <strong>droit d\'accès</strong>, il faut l\'offre Business : utilisateurs illimités et ordres de travail inclus.',
        ] },
        { h2: 'Sur le chantier, avec ou sans réseau', paras: [
          'Un <strong>QR code</strong> collé sur la machine ouvre sa fiche avec l\'appareil photo du téléphone (offre Business). Sans réseau, KALEA garde une copie des dernières données reçues : le signalement de panne et l\'intervention s\'enregistrent sur place et <strong>partent au retour du réseau</strong>.',
        ] },
        { h2: 'VGP et contrôles périodiques', paras: [
          'Les vérifications générales périodiques (VGP) des engins de levage et de chantier concernés ont leurs propres dates. Vous pouvez les <strong>ajouter comme tâches au calendrier</strong> sur la machine : KALEA vous les rappelle et garde la trace de ce qui est fait. Leur coût peut être enregistré avec la machine (module Coûts &amp; TCO, à partir de l\'offre Business).',
          'KALEA ne dit pas quels matériels sont soumis à VGP, ni à quelle fréquence, et ne remplace pas la personne ou l\'organisme qui fait la vérification.',
        ] },
        { h2: 'Panne, arrêt et coût réel', liste: [
          '<strong>Panne signalée</strong> : le gérant est prévenu dans l\'application et peut en faire un ordre de travail (offre Business).',
          '<strong>Coût d\'arrêt</strong> : ce que coûte un engin immobilisé s\'ajoute à son analyse (offre Business et au-delà).',
          '<strong>Dépenses</strong> : pièces, main-d\'œuvre, gazole de chantier, transport au porte-char.',
          '<strong>Coût à l\'heure</strong> par engin, pour décider s\'il faut réparer, remplacer ou louer. Pour un premier chiffre sans compte : le <a href="{{lien:calculateur}}">calculateur gratuit de coût horaire</a>.',
        ] },
        { h2: 'Pièces, kits et signature', paras: [
          'La <strong>préparation des pièces</strong> regroupe ce que les entretiens à venir vont consommer (offre Business). L\'offre Enterprise ajoute le <strong>stock de pièces</strong> avec seuils d\'alerte, la <strong>signature à l\'écran</strong> des interventions avec rapport PDF (signature électronique simple, preuve de suivi interne) et le suivi des <strong>habilitations</strong> des personnes qui interviennent.',
        ] },
        { h2: 'Combien ça coûte', paras: [
          'Gratuit pour <strong>2 machines</strong>, puis <strong>12 €/mois</strong> (Starter, 5 machines, 1 utilisateur), <strong>39 €/mois</strong> (Business, 20 machines) ou <strong>79 €/mois</strong> (Enterprise, 40 machines), toutes taxes comprises et sans engagement. Voir <a href="{{accueil}}#tarifs">les tarifs détaillés</a> et ce que fait <a href="{{lien:gmao}}">le logiciel GMAO</a> dans son ensemble.',
        ] },
      ],
      faq: [
        { q: 'Quelle GMAO pour une petite entreprise du BTP ?', r: 'Cherchez une saisie rapide sur téléphone, un fonctionnement sans réseau, des plans d\'entretien qui ne sont pas à retaper et un prix affiché sans devis. KALEA répond à ces points et se teste gratuitement sur 2 machines.' },
        { q: 'Les conducteurs ont-ils besoin d\'un compte ?', r: 'Oui, pour relever un compteur ou signaler une panne à leur nom. Le droit de saisie ne leur permet pas de modifier les machines. À partir de l\'offre Business, les utilisateurs sont illimités.' },
        { q: 'KALEA suit-elle les VGP ?', r: 'Vous pouvez créer l\'échéance au calendrier sur chaque matériel concerné et être prévenu. KALEA ne remplace ni l\'organisme ni la personne qui réalise la vérification.' },
        { q: 'KALEA gère-t-elle le planning des chantiers ?', r: 'Non. KALEA suit l\'entretien des machines : ce n\'est ni un logiciel de planning de chantier, ni de devis ou de facturation.' },
      ],
    },
    en: {
      fichier: 'en/construction-cmms-plant-maintenance.html',
      titre: 'Construction CMMS: plant and equipment maintenance | KALEA',
      description: 'CMMS for construction and earthworks firms: plant tracked in hours, breakdowns reported from site, inspection reminders. Free for 2 machines.',
      fil: 'Construction CMMS',
      h1: 'Construction CMMS: maintaining your plant, from the site to the office',
      intro: 'In construction and civil works, machines are rarely in the workshop: they are out on sites, with changing operators and patchy signal. A <strong>construction CMMS</strong> therefore has to be filled in on the spot, in seconds, and warn the office without waiting for Friday. KALEA is built for companies with <strong>a few machines up to a few dozen</strong>.',
      sections: [
        { h2: 'All your plant and equipment in one list', paras: [
          'Excavators, mini excavators, loaders, compactors, generators, compressors, trailers, vans: each item has its sheet, its category and its way of being tracked. Plant is tracked <strong>in hours</strong>, vehicles <strong>in kilometres</strong>, small equipment rather <strong>by calendar</strong>, with a second tracking unit when the manual mixes them.',
          'Starting from a spreadsheet? The manager can import it in one go as a CSV file. For service intervals, upload the manufacturer manual: see <a href="{{lien:plan}}">the automatic maintenance plan</a>.',
        ] },
        { h2: 'Who does what, between site and office', liste: [
          '<strong>The operator</strong> enters the meter reading, reports a breakdown with its severity and whether the machine is stopped, and handles the work orders assigned to them.',
          '<strong>The workshop manager or mechanic</strong> follows up breakdowns, schedules services, records the work and prepares parts.',
          '<strong>The owner or manager</strong> sees what is overdue, which machines are stopped and what each one costs.',
          'Free and Starter include a single user. To work as a team, each with their own <strong>access level</strong>, you need the Business plan: unlimited users and work orders included.',
        ] },
        { h2: 'On site, with or without signal', paras: [
          'A <strong>QR code</strong> on the machine opens its sheet from the phone camera (Business plan). With no signal, KALEA keeps a copy of the last data received: breakdown reports and service records are entered on the spot and <strong>sent when the network comes back</strong>.',
        ] },
        { h2: 'Periodic and statutory inspections', paras: [
          'Lifting and site equipment subject to periodic inspection has its own dates. You can <strong>add them as calendar tasks</strong> on the machine: KALEA reminds you and keeps a record of what was done. Their cost can be logged against the machine (Costs &amp; TCO module, from the Business plan).',
          'KALEA does not tell you which equipment must be inspected, or how often, and does not replace the person or body carrying out the inspection.',
        ] },
        { h2: 'Breakdowns, downtime and true cost', liste: [
          '<strong>Breakdown reported</strong>: the manager is alerted in the app and can turn it into a work order (Business plan).',
          '<strong>Downtime cost</strong>: what a stopped machine costs is added to its analysis (Business plan and above).',
          '<strong>Spending</strong>: parts, labour, site diesel, low-loader transport.',
          '<strong>Cost per hour</strong> for each machine, to decide whether to repair, replace or hire. For a first figure with no account: the <a href="{{lien:calculateur}}">free hourly cost calculator</a>.',
        ] },
        { h2: 'Parts, kits and signature', paras: [
          '<strong>Parts preparation</strong> groups what the coming services will consume (Business plan). The Enterprise plan adds <strong>parts stock</strong> with low-level alerts, <strong>on-screen signature</strong> of service jobs with a PDF report (simple electronic signature, internal tracking evidence) and the tracking of <strong>qualifications</strong> of the people doing the work.',
        ] },
        { h2: 'What it costs', paras: [
          'Free for <strong>2 machines</strong>, then <strong>€12/month</strong> (Starter, 5 machines, 1 user), <strong>€39/month</strong> (Business, 20 machines) or <strong>€79/month</strong> (Enterprise, 40 machines), all taxes included, no commitment. See <a href="{{accueil}}#tarifs">detailed pricing</a> and what <a href="{{lien:gmao}}">the CMMS software</a> does as a whole.',
        ] },
      ],
      faq: [
        { q: 'Which CMMS for a small construction company?', r: 'Look for quick entry on a phone, offline use, maintenance plans you do not have to retype and a published price with no quote. KALEA covers these and can be tried free on 2 machines.' },
        { q: 'Do operators need an account?', r: 'Yes, to enter a reading or report a breakdown under their name. The data-entry access level does not let them edit machines. From the Business plan, users are unlimited.' },
        { q: 'Does KALEA track statutory inspections?', r: 'You can create the calendar due date on each item concerned and be reminded. KALEA does not replace the body or person who carries out the inspection.' },
        { q: 'Does KALEA plan construction sites?', r: 'No. KALEA tracks machine maintenance: it is not site scheduling, quoting or invoicing software.' },
      ],
    },
  },

  // ───────────────────────────────────────────────────────── GMAO pour le transport
  {
    id: 'transport',
    fr: {
      fichier: 'gmao-transport-flotte-vehicules.html',
      titre: 'GMAO transport : entretien d\'une flotte de véhicules | KALEA',
      description: 'GMAO pour transporteurs et flottes : entretien au kilomètre et à la date, rappels du contrôle technique, pannes, historique. Gratuit pour 2 véhicules.',
      fil: 'GMAO transport',
      h1: 'GMAO transport : camions, fourgons et utilitaires entretenus à temps',
      intro: 'Un véhicule immobilisé, c\'est une tournée à réorganiser et un client qui attend. Pour une entreprise de transport ou de livraison, la <strong>GMAO</strong> sert à une chose : savoir quel véhicule doit passer à l\'atelier avant que la panne ou la date limite ne décide à votre place. KALEA suit chaque véhicule <strong>au kilomètre et au calendrier</strong>.',
      sections: [
        { h2: 'Au kilomètre et à la date : la première échéance l\'emporte', paras: [
          'Une vidange se compte en kilomètres, mais aussi en mois pour un véhicule qui roule peu. KALEA gère ce <strong>double suivi</strong> : « tous les 30 000 km ou tous les ans » devient une seule alerte, déclenchée par ce qui arrive en premier.',
          'Les intervalles se tirent du carnet du constructeur : vous le déposez en PDF, vous relisez le plan proposé, vous validez. Voir <a href="{{lien:plan}}">le plan d\'entretien automatique</a>.',
        ] },
        { h2: 'Contrôle technique et échéances à date fixe', paras: [
          'Ajoutez le <strong>contrôle technique</strong> et les autres échéances à date de vos véhicules comme tâches au calendrier, avec leur fréquence. En enregistrant le contrôle effectué à sa date, la prochaine échéance se calcule : la fiche du véhicule et le tableau de bord la signalent à l\'approche, et vous recevez le rappel. C\'est à vous d\'indiquer la fréquence qui s\'applique à chaque véhicule.',
        ] },
        { h2: 'Le kilométrage relevé par ceux qui conduisent', liste: [
          '<strong>Le chauffeur</strong>, avec un droit de saisie, relève le compteur et signale une panne depuis son téléphone, sans pouvoir modifier la fiche du véhicule (à partir de l\'offre Business : les offres Gratuit et Starter comptent un seul utilisateur).',
          '<strong>Relevé en photo</strong> : le compteur est photographié, KALEA lit la valeur (selon l\'offre).',
          '<strong>Relevés oubliés</strong> : le tableau de bord signale un véhicule sans relevé depuis plus longtemps que d\'habitude.',
          '<strong>Relevé automatique</strong> avec un boîtier de télémétrie compatible (offre Enterprise, matériel en sus) : écrivez-nous avant d\'en acheter un.',
        ] },
        { h2: 'Ce que coûte chaque véhicule au kilomètre', paras: [
          'Avec le module <strong>Coûts &amp; TCO</strong> (offre Business et au-delà), enregistrez les interventions, les pleins et les autres frais : KALEA calcule le <strong>coût de revient au kilomètre</strong> de chaque véhicule renseigné avec son prix d\'achat, et aide à repérer celui qu\'il faudrait remplacer. Les montants viennent de ce que vous saisissez.',
        ] },
        { h2: 'Ce que KALEA ne fait pas', paras: [
          'KALEA est une GMAO, pas un logiciel de gestion du transport : <strong>pas de planification de tournées, pas de chronotachygraphe ni de temps de conduite, pas de facturation des courses</strong>. Elle se concentre sur l\'état et l\'entretien du parc, et laisse vos autres outils faire le reste.',
        ] },
        { h2: 'Pour quelle taille de flotte, et à quel prix', paras: [
          'De l\'artisan avec quelques utilitaires au transporteur avec quelques dizaines de véhicules. Gratuit pour <strong>2 véhicules</strong>, puis <strong>12 €/mois</strong> (5), <strong>39 €/mois</strong> (20, utilisateurs illimités) ou <strong>79 €/mois</strong> (40), toutes taxes comprises, sans engagement, avec des véhicules supplémentaires facturés à l\'unité selon l\'offre. Voir <a href="{{accueil}}#tarifs">les tarifs</a>. Votre parc compte aussi des engins ? Voir <a href="{{lien:btp}}">la GMAO pour le BTP</a>.',
        ] },
      ],
      faq: [
        { q: 'Qu\'est-ce qu\'une GMAO transport ?', r: 'Un logiciel de maintenance appliqué à une flotte : il suit le kilométrage et les dates de chaque véhicule, prévient avant les entretiens, garde l\'historique des interventions et aide à mesurer les coûts.' },
        { q: 'KALEA remplace-t-elle un logiciel de transport (TMS) ?', r: 'Non. KALEA ne planifie pas les tournées et ne gère ni les temps de conduite ni la facturation. Elle s\'occupe de l\'entretien des véhicules.' },
        { q: 'Peut-on suivre camions, remorques et chariots ensemble ?', r: 'Oui : chaque matériel choisit son mode de suivi, au kilomètre, à l\'heure ou au calendrier.' },
        { q: 'Comment démarrer avec une flotte existante ?', r: 'Le gérant importe la liste des véhicules depuis un fichier CSV, puis saisit ou fait relever les kilométrages actuels et dépose les carnets.' },
      ],
    },
    en: {
      fichier: 'en/fleet-maintenance-software-transport.html',
      titre: 'Fleet maintenance software for transport companies | KALEA',
      description: 'Maintenance software for carriers and fleets: service by mileage and date, inspection reminders, breakdowns and history. Free for 2 vehicles.',
      fil: 'Transport fleet maintenance',
      h1: 'Fleet maintenance software: trucks and vans serviced on time',
      intro: 'A vehicle off the road means a round to reorganise and a customer waiting. For a transport or delivery company, a <strong>fleet CMMS</strong> has one job: telling you which vehicle must go to the workshop before a breakdown or a deadline decides for you. KALEA tracks each vehicle <strong>by mileage and by calendar</strong>.',
      sections: [
        { h2: 'Mileage and date: whichever comes first', paras: [
          'An oil change is counted in kilometres, but also in months for a vehicle that does little distance. KALEA handles this <strong>dual tracking</strong>: “every 30,000 km or every year” becomes one alert, triggered by whatever comes first.',
          'Intervals come from the manufacturer\'s logbook: upload the PDF, review the proposed plan and validate it. See <a href="{{lien:plan}}">the automatic maintenance plan</a>.',
        ] },
        { h2: 'Roadworthiness tests and fixed dates', paras: [
          'Add the <strong>roadworthiness test</strong> and your vehicles\' other dated deadlines as calendar tasks, with their frequency. When you record the completed test with its date, the next due date is worked out: the vehicle sheet and the dashboard flag it as it approaches, and you get the reminder. Setting the frequency that applies to each vehicle is up to you.',
        ] },
        { h2: 'Mileage entered by the people who drive', liste: [
          '<strong>The driver</strong>, with data-entry access, records the odometer and reports a breakdown from their phone, without being able to edit the vehicle sheet (from the Business plan: Free and Starter include a single user).',
          '<strong>Photo reading</strong>: photograph the meter and KALEA reads the value (depending on the plan).',
          '<strong>Forgotten readings</strong>: the dashboard flags a vehicle with no reading for longer than usual.',
          '<strong>Automatic reading</strong> with a compatible telemetry box (Enterprise plan, hardware extra): write to us before buying one.',
        ] },
        { h2: 'What each vehicle costs per kilometre', paras: [
          'With the <strong>Costs &amp; TCO</strong> module (Business plan and above), record service jobs, fuel fills and other expenses: KALEA works out the <strong>cost per kilometre</strong> of each vehicle that has a purchase price, and helps spot the one to replace. The figures come from what you enter.',
        ] },
        { h2: 'What KALEA does not do', paras: [
          'KALEA is a maintenance system, not transport management software: <strong>no route planning, no tachograph or driving hours, no job invoicing</strong>. It focuses on the condition and maintenance of the fleet and leaves the rest to your other tools.',
        ] },
        { h2: 'Fleet size and price', paras: [
          'From a tradesperson with a few vans to a carrier with a few dozen vehicles. Free for <strong>2 vehicles</strong>, then <strong>€12/month</strong> (5), <strong>€39/month</strong> (20, unlimited users) or <strong>€79/month</strong> (40), all taxes included, no commitment; extra vehicles are billed individually depending on the plan. See <a href="{{accueil}}#tarifs">pricing</a>. Got plant as well? See <a href="{{lien:btp}}">the construction CMMS</a>.',
        ] },
      ],
      faq: [
        { q: 'What is a transport CMMS?', r: 'Maintenance software applied to a fleet: it follows each vehicle\'s mileage and dates, warns before services, keeps the work history and helps measure costs.' },
        { q: 'Does KALEA replace a transport management system (TMS)?', r: 'No. KALEA does not plan routes and does not manage driving hours or invoicing. It looks after vehicle maintenance.' },
        { q: 'Can trucks, trailers and forklifts be tracked together?', r: 'Yes: each item picks its way of being tracked, by mileage, hours or calendar.' },
        { q: 'How do I start with an existing fleet?', r: 'The manager imports the vehicle list from a CSV file, then enters or collects the current odometer readings and uploads the logbooks.' },
      ],
    },
  },

  // ───────────────────────────────────────────────────────── 4. Calculateur gratuit de coût horaire
  {
    id: 'calculateur',
    outil: 'cout-horaire',
    fr: {
      fichier: 'calculateur-cout-horaire.html',
      titre: 'Calculateur de coût horaire d\'un engin, gratuit | KALEA',
      description: 'Calculez le coût à l\'heure ou au km de votre engin : achat, revente, entretien, dépenses. Gratuit, sans compte, vos montants restent sur votre appareil.',
      fil: 'Calculateur de coût horaire',
      h1: 'Combien vous coûte votre engin à l\'heure ?',
      intro: 'Gratuit et sans compte. <strong>Les montants que vous saisissez restent sur votre appareil.</strong>',
      sections: [
        { h2: 'Comment le calcul est fait', paras: [
          '<strong>(prix d\'achat − revente estimée + dépenses) ÷ (compteur aujourd\'hui − compteur à l\'achat)</strong>',
          'La perte de valeur est ce que vous avez payé, moins ce que vous pourriez en tirer aujourd\'hui. On y ajoute vos dépenses depuis l\'achat, puis on divise par les heures ou les kilomètres faits pendant que la machine est à vous.',
        ] },
        { h2: 'Machine achetée d\'occasion', paras: [
          'Seul votre usage compte. Une machine achetée à 3 000 h et affichant 5 400 h a fait <strong>2 400 h chez vous</strong> : diviser par 5 400 h donnerait un coût trop bas.',
        ] },
        { h2: 'Bien comparer deux coûts', paras: [
          'Pour comparer deux machines, ou un coût avec un tarif de location, comptez les mêmes dépenses des deux côtés : carburant, assurance, transport, conducteur.',
          'KALEA calcule ce coût machine par machine à partir de vos interventions : voir <a href="{{lien:gmao}}">le logiciel GMAO</a>.',
        ] },
      ],
      faq: [
        { q: 'Mes montants sont-ils envoyés ou enregistrés ?', r: 'Non. Le calcul se fait dans votre navigateur et rien de ce que vous saisissez n\'est transmis. Seule la visite de la page est comptée, sans cookie.' },
        { q: 'Que mettre dans la revente estimée ?', r: 'Le prix que vous pensez pouvoir obtenir aujourd\'hui. C\'est une estimation : le résultat change avec elle. Laissée vide, tout le prix d\'achat est compté.' },
        { q: 'Faut-il compter le carburant ?', r: 'Comme vous voulez, à condition de faire pareil pour toutes les machines que vous comparez. Le champ est facultatif.' },
      ],
    },
    en: {
      fichier: 'en/hourly-cost-calculator.html',
      titre: 'Free equipment hourly cost calculator | KALEA',
      description: 'Work out the cost per hour or per km of your machine: purchase, resale, maintenance, spending. Free, no account, your figures stay on your device.',
      fil: 'Hourly cost calculator',
      h1: 'What does your machine cost you per hour?',
      intro: 'Free, no account needed. <strong>The figures you enter stay on your device.</strong>',
      sections: [
        { h2: 'How it is calculated', paras: [
          '<strong>(purchase price − estimated resale value + spending) ÷ (today\'s reading − reading at purchase)</strong>',
          'The loss of value is what you paid, minus what you could get for it today. Your spending since purchase is added, then divided by the hours or kilometres done while the machine has been yours.',
        ] },
        { h2: 'Bought second-hand', paras: [
          'Only your own use counts. A machine bought at 3,000 h and now showing 5,400 h has done <strong>2,400 h with you</strong>: dividing by 5,400 h would give a cost that is too low.',
        ] },
        { h2: 'Comparing two costs fairly', paras: [
          'To compare two machines, or a cost with a rental rate, count the same expenses on both sides: fuel, insurance, transport, operator.',
          'KALEA works out this cost machine by machine from your maintenance records: see <a href="{{lien:gmao}}">the CMMS software</a>.',
        ] },
      ],
      faq: [
        { q: 'Are my figures sent or saved?', r: 'No. The calculation happens in your browser and nothing you type is transmitted. Only the page visit is counted, without cookies.' },
        { q: 'What should I enter as the resale value?', r: 'The price you think you could get today. It is an estimate: the result moves with it. If left empty, the whole purchase price is counted.' },
        { q: 'Should fuel be counted?', r: 'Your choice, as long as you do the same for every machine you compare. The field is optional.' },
      ],
    },
  },
  // ───────────────────────────────────────────────────────── 4. Télécharger l'application (boutons des boutiques réellement en ligne : voir BOUTIQUES)
  {
    id: 'telecharger',
    telechargement: true,
    fr: {
      fichier: 'telecharger.html',
      titre: 'Télécharger l\'application KALEA (' + DISPO.fr + ') | KALEA',
      description: 'Installez KALEA sur votre téléphone (' + DISPO.fr + ') ou utilisez-le dans le navigateur : même compte, mêmes machines. Gratuit pour 2 machines.',
      fil: 'Télécharger l\'application',
      h1: 'Télécharger l\'application KALEA',
      intro: 'KALEA fonctionne <strong>dans le navigateur</strong>, sur ordinateur comme sur téléphone, sans rien installer. L\'application mobile vous donne en plus un <strong>accès direct depuis l\'écran d\'accueil</strong> de votre téléphone, avec le même compte.',
      sections: [
        { h2: 'Sur téléphone', paras: [
          'Téléchargez l\'application depuis la boutique de votre téléphone avec les boutons ci-dessus, puis connectez-vous avec le compte que vous utilisez déjà : <strong>vos machines, vos plans d\'entretien et votre équipe sont retrouvés tels quels</strong>.',
        ] },
        { h2: 'Sur ordinateur, sans rien installer', paras: [
          'KALEA s\'ouvre aussi dans le navigateur : <a href="/app.html">ouvrir KALEA dans le navigateur</a>.',
        ] },
        { h2: 'Gratuit pour commencer', paras: [
          'L\'application se télécharge gratuitement. L\'offre Gratuit permet de suivre <strong>2 machines</strong> ; les offres payantes sont détaillées sur <a href="{{accueil}}#tarifs">la page des tarifs</a>.',
        ] },
        { h2: 'Pour aller plus loin', paras: [
          'Pour voir ce que fait KALEA, lisez la présentation du <a href="{{lien:gmao}}">logiciel GMAO</a> ou celle du <a href="{{lien:suivi}}">suivi des engins de chantier</a>.',
        ] },
      ],
      faq: [
        { q: 'Faut-il l\'application pour utiliser KALEA ?', r: 'Non. KALEA fonctionne dans le navigateur, sur ordinateur et sur téléphone. L\'application ajoute un accès direct depuis l\'écran d\'accueil du téléphone.' },
        { q: 'Le téléchargement est-il payant ?', r: 'Non, l\'application se télécharge gratuitement. L\'offre Gratuit permet de suivre 2 machines ; au-delà, un abonnement est nécessaire.' },
        { q: 'Vais-je retrouver mes données dans l\'application ?', r: 'Oui, avec le même compte : l\'application et le navigateur affichent les mêmes machines et les mêmes plans d\'entretien.' },
        ...(IPHONE ? [] : [{ q: 'Existe-t-il une application iPhone ?', r: 'Pas pour l\'instant. Sur iPhone, utilisez KALEA dans le navigateur Safari.' }]),
      ],
    },
    en: {
      fichier: 'en/download.html',
      titre: 'Download the KALEA app (' + DISPO.en + ') | KALEA',
      description: 'Install KALEA on your phone (' + DISPO.en + ') or use it in your browser: same account, same machines. Free for 2 machines.',
      fil: 'Download the app',
      h1: 'Download the KALEA app',
      intro: 'KALEA works <strong>in the browser</strong>, on computer and phone, with nothing to install. The mobile app adds <strong>direct access from your phone\'s home screen</strong>, with the same account.',
      sections: [
        { h2: 'On your phone', paras: [
          'Download the app from your phone\'s store with the buttons above, then sign in with the account you already use: <strong>your machines, maintenance plans and team are there as you left them</strong>.',
        ] },
        { h2: 'On a computer, with nothing to install', paras: [
          'KALEA also opens in the browser: <a href="/app.html">open KALEA in the browser</a>.',
        ] },
        { h2: 'Free to start', paras: [
          'The app is free to download. The Free plan lets you track <strong>2 machines</strong>; paid plans are detailed on <a href="{{accueil}}#tarifs">the pricing page</a>.',
        ] },
        { h2: 'Going further', paras: [
          'To see what KALEA does, read about the <a href="{{lien:gmao}}">CMMS software</a> or about <a href="{{lien:suivi}}">construction equipment tracking</a>.',
        ] },
      ],
      faq: [
        { q: 'Do I need the app to use KALEA?', r: 'No. KALEA works in the browser, on computer and phone. The app adds direct access from your phone\'s home screen.' },
        { q: 'Is the download paid?', r: 'No, the app is free to download. The Free plan lets you track 2 machines; beyond that, a subscription is required.' },
        { q: 'Will I find my data in the app?', r: 'Yes, with the same account: the app and the browser show the same machines and maintenance plans.' },
        ...(IPHONE ? [] : [{ q: 'Is there an iPhone app?', r: 'Not yet. On iPhone, use KALEA in the Safari browser.' }]),
      ],
    },
  },
  PAGE_API,
];

// ───────────────────────────────────────────────────────── PAGES DE CAMPAGNE (publication Facebook « Comment suivez-vous les entretiens de votre parc ? », 12/12/2026)
// Une page par réponse proposée dans le post. Français seulement, NON indexées (noindex), absentes du sitemap et des listes de liens du site :
// elles ne servent qu'à ceux qui touchent une réponse dans le post. Le chemin de la page suffit à compter les clics par réponse (mesure.js).
// Les faits sont ceux des pages de contenu ci-dessus et du centre d'aide (import CSV, export CSV, copie locale, rappels).
export const URL_POST_FACEBOOK_QUESTION = 'https://www.facebook.com/kalea.pro/posts/pfbid0GD6uG69DjkMq3XFiQy55GzNyc8xRyoUJ3bsNg3RCNBxxJSvxnaNAcLJwunvCVBPyl';
export const PAGES_CAMPAGNE = [
  {
    id: 'suivi-carnet', fichier: 'suivi/carnet.html', libelle: 'Un carnet ou un classeur',
    titre: 'Un carnet ou un classeur pour vos entretiens ? | KALEA',
    description: 'Votre carnet d\'entretien, en mieux : historique de chaque machine, échéance recalculée à chaque relevé de compteur, rappels avant l\'échéance. Gratuit pour 2 machines.',
    h1: 'Vous suivez vos entretiens sur un carnet ou un classeur',
    intro: 'Un carnet reste pratique, mais il s\'égare, il s\'abîme, et il ne prévient personne quand une échéance approche. Voici ce que <strong>KALEA</strong> ajoute à votre façon de faire.',
    h2: 'Ce que vous gagnez',
    liste: [
      '<strong>Un historique par machine, toujours à jour</strong> : chaque entretien avec sa date et son relevé de compteur, retrouvé en quelques secondes, et exportable en CSV.',
      '<strong>Plus de page à recalculer</strong> : vous saisissez le compteur, KALEA recalcule la prochaine échéance (heures, kilomètres ou calendrier).',
      '<strong>Un rappel avant l\'échéance</strong>, par e-mail et notification sur téléphone : un carnet n\'en envoie pas.',
      '<strong>Les plans d\'entretien viennent du manuel</strong> : vous déposez le PDF du constructeur, KALEA en tire les tâches et les échéances, vous relisez et vous validez.',
      '<strong>La même information pour tous</strong> : le gérant et le mécanicien voient la même chose, sur téléphone ou sur ordinateur, y compris sans réseau sur le chantier.',
    ],
  },
  {
    id: 'suivi-tableur', fichier: 'suivi/tableur.html', libelle: 'Un tableur',
    titre: 'Un tableur pour vos entretiens ? | KALEA',
    description: 'Gardez votre liste de machines : importez votre tableur en CSV, et laissez KALEA recalculer les échéances et envoyer les rappels. Gratuit pour 2 machines.',
    h1: 'Vous suivez vos entretiens dans un tableur',
    intro: 'Un tableur fonctionne tant que les échéances sont peu nombreuses et qu\'une seule personne le tient à jour. Ensuite, les formules se cassent, les fichiers se multiplient, et il ne prévient personne. Voici ce que <strong>KALEA</strong> reprend à votre place.',
    h2: 'Ce que vous gagnez',
    liste: [
      '<strong>Vous gardez votre liste de machines</strong> : enregistrez votre tableur Excel ou Google Sheets en CSV et importez-le. Un aperçu vous montre le résultat avant que quoi que ce soit soit créé, et l\'import peut être annulé (fonction réservée au gérant).',
      '<strong>Les échéances se recalculent seules</strong> après chaque intervention : plus de formule à recopier.',
      '<strong>Un seul fichier pour toute l\'équipe</strong> : le mécanicien saisit depuis son téléphone, vous voyez l\'historique de chaque machine.',
      '<strong>Des rappels avant l\'échéance</strong>, par e-mail et notification sur téléphone.',
      '<strong>Vos données restent à vous</strong> : la liste des machines et l\'historique des interventions s\'exportent en CSV, vous pouvez toujours les rouvrir dans un tableur.',
      '<strong>Les plans d\'entretien, eux, viennent du manuel</strong> de la machine : vous déposez le PDF, KALEA propose les tâches et les échéances, vous validez.',
    ],
  },
  {
    id: 'suivi-logiciel', fichier: 'suivi/logiciel.html', libelle: 'Un logiciel',
    titre: 'Vous avez déjà un logiciel de suivi ? Six questions | KALEA',
    description: 'Vous suivez déjà vos entretiens avec un logiciel ? Six questions à lui poser pour un petit parc, et ce que KALEA répond. Gratuit pour 2 machines.',
    h1: 'Vous utilisez déjà un logiciel pour suivre vos entretiens',
    intro: 'Si votre logiciel vous convient, tant mieux. S\'il vous semble lourd pour un petit parc, voici six questions à lui poser, et ce que répond <strong>KALEA</strong>.',
    h2: 'Six questions, six réponses',
    liste: [
      '<strong>Qui saisira les compteurs ?</strong> Sur KALEA, la saisie est rapide, sur téléphone comme sur ordinateur.',
      '<strong>D\'où viennent les plans d\'entretien ?</strong> Du manuel : vous déposez le PDF du constructeur, KALEA en tire les tâches et les échéances, vous validez.',
      '<strong>Fonctionne-t-il sans réseau ?</strong> Oui : sur le chantier, vous pouvez lire et saisir sans réseau (la copie locale s\'active dans l\'application), et tout se met à jour au retour de la connexion.',
      '<strong>Qui est prévenu avant une échéance ?</strong> Le gérant comme le mécanicien, par e-mail et notification sur téléphone.',
      '<strong>Le prix est-il affiché ?</strong> Oui, sur le site, sans devis. KALEA est gratuit pour 2 machines.',
      '<strong>Pouvez-vous récupérer vos données ?</strong> Oui : la liste des machines et l\'historique des interventions s\'exportent en CSV.',
    ],
  },
  {
    id: 'suivi-memoire', fichier: 'suivi/memoire.html', libelle: 'De mémoire',
    titre: 'Vous suivez vos entretiens de mémoire ? | KALEA',
    description: 'Ne retenez plus les échéances : KALEA les suit en heures, en kilomètres ou au calendrier et vous prévient avant. Gratuit pour 2 machines.',
    h1: 'Vous suivez vos entretiens de mémoire',
    intro: 'De mémoire, tout va bien, jusqu\'au jour où un entretien passe à la trappe. Avec <strong>KALEA</strong>, vous n\'avez plus à tout retenir : c\'est l\'outil qui s\'en souvient.',
    h2: 'Ce que vous gagnez',
    liste: [
      '<strong>Les échéances sont suivies pour vous</strong> : à l\'heure, au kilomètre ou au calendrier, la première échéance atteinte déclenche l\'alerte.',
      '<strong>Vous êtes prévenu avant</strong>, par e-mail et notification sur téléphone, et le mécanicien aussi.',
      '<strong>Rien à retaper</strong> : vous déposez le manuel de la machine (PDF), KALEA en tire les tâches et les échéances, vous relisez et vous validez.',
      '<strong>Quelques secondes par intervention</strong> : vous saisissez le compteur, vous cochez les tâches réalisées, la prochaine échéance est recalculée.',
      '<strong>Pour essayer</strong> : KALEA est gratuit pour 2 machines.',
    ],
  },
  // ── Campagne « Le manuel constructeur de votre machine : il est où ? » (publication Facebook, 22/12/2026). Même principe que « suivi » ci-dessus.
  // Les faits viennent du centre d'aide (trouver le manuel sur internet, plan proposé à valider) et du service « Établissement de votre plan d'entretien » (29 € l'acte, sur photo de la plaque constructeur).
  // L'adresse du post Facebook (urlPost) sera ajoutée après sa publication : sans elle, la page n'invite pas à commenter.
  {
    id: 'manuel-cabine', groupe: 'manuel', fichier: 'manuel/cabine.html', libelle: 'Dans la cabine',
    titre: 'Le manuel de votre machine est dans la cabine ? | KALEA',
    description: 'Le manuel reste dans la cabine, KALEA suit les échéances : plan d\'entretien tiré du manuel, rappels avant l\'échéance. Gratuit pour 2 machines.',
    h1: 'Le manuel de votre machine est dans la cabine',
    intro: 'Dans la cabine, le manuel est à portée de main, mais personne ne le feuillette pour savoir quel entretien approche. Voici ce que <strong>KALEA</strong> en fait, sans que le manuel ait à quitter la cabine.',
    h2: 'Ce que vous gagnez',
    liste: [
      '<strong>Le manuel est lu une seule fois</strong> : vous déposez son PDF, KALEA repère les intervalles d\'entretien et propose le plan de la machine. Vous le relisez et vous le validez avant qu\'il soit suivi. Si vous n\'avez que la version papier, voir « Au bureau, dans un classeur ».',
      '<strong>Les échéances suivent le compteur</strong> : à l\'heure, au kilomètre ou au calendrier, la première échéance atteinte déclenche l\'alerte.',
      '<strong>Un rappel avant l\'échéance</strong>, par e-mail et notification sur téléphone : le gérant est prévenu, le mécanicien aussi.',
      '<strong>La saisie se fait sur le téléphone</strong>, depuis la machine, y compris sans réseau (la copie locale s\'active dans l\'application).',
    ],
  },
  {
    id: 'manuel-classeur', groupe: 'manuel', fichier: 'manuel/classeur.html', libelle: 'Au bureau, dans un classeur',
    titre: 'Le manuel de votre machine est dans un classeur ? | KALEA',
    description: 'Manuel papier au bureau : retrouvez son PDF depuis KALEA, ou faites établir le plan d\'entretien sur photo de la plaque constructeur (29 €). Gratuit pour 2 machines.',
    h1: 'Le manuel de votre machine est dans un classeur, au bureau',
    intro: 'Un classeur garde le manuel, mais il ne dit pas quand l\'entretien arrive. <strong>KALEA</strong> travaille à partir du manuel au format PDF : voici deux façons d\'y arriver si vous n\'avez que le papier.',
    h2: 'Deux façons de partir de là',
    liste: [
      '<strong>Chercher le PDF sur internet depuis KALEA</strong> : dans « Ajouter une machine », des liens de recherche sont préparés à partir de la marque, du modèle et de l\'année. Vous enregistrez le PDF qui correspond à votre machine, puis vous le déposez.',
      '<strong>Ou faire établir le plan pour vous</strong> : avec le service « Établissement de votre plan d\'entretien » (29 € l\'acte), vous envoyez la photo de la plaque constructeur, et KALEA recherche et configure le plan complet dans l\'application.',
      '<strong>Dans les deux cas, vous validez</strong> : le plan proposé s\'affiche avec ses échéances, que vous pouvez modifier avant de le suivre.',
      '<strong>Le classeur reste utile</strong> pour les détails du constructeur ; KALEA s\'occupe des échéances et des rappels, par e-mail et notification sur téléphone.',
    ],
  },
  {
    id: 'manuel-pdf', groupe: 'manuel', fichier: 'manuel/pdf.html', libelle: 'Sur un ordinateur, en PDF',
    titre: 'Le manuel de votre machine est en PDF ? | KALEA',
    description: 'Votre manuel est déjà en PDF : déposez-le dans KALEA, relisez le plan d\'entretien proposé et validez. Gratuit pour 2 machines.',
    h1: 'Le manuel de votre machine est déjà en PDF',
    intro: 'C\'est le meilleur point de départ : <strong>KALEA</strong> lit directement le PDF du manuel et en tire un plan d\'entretien.',
    h2: 'Comment ça se passe',
    liste: [
      '<strong>Vous ajoutez la machine</strong> et vous déposez le PDF du manuel constructeur.',
      '<strong>KALEA repère les échéances</strong> et affiche le plan proposé : un tableau des tâches et de leurs intervalles.',
      '<strong>Vous relisez, vous modifiez ou vous supprimez</strong> chaque étape, puis vous validez. Rien n\'est suivi avant votre validation.',
      '<strong>Ensuite, tout est suivi pour vous</strong> : à l\'heure, au kilomètre ou au calendrier, avec un rappel avant chaque échéance.',
      '<strong>Pour essayer</strong> : KALEA est gratuit pour 2 machines.',
    ],
  },
  {
    id: 'manuel-introuvable', groupe: 'manuel', fichier: 'manuel/introuvable.html', libelle: 'Personne ne sait',
    titre: 'Personne ne sait où est le manuel de la machine ? | KALEA',
    description: 'Manuel introuvable : cherchez-le depuis KALEA, ou faites établir le plan d\'entretien sur photo de la plaque constructeur (29 €). Gratuit pour 2 machines.',
    h1: 'Personne ne sait où est le manuel de la machine',
    intro: 'Ça arrive, surtout sur une machine achetée d\'occasion. Un manuel introuvable ne veut pas dire pas de plan d\'entretien : voici deux pistes avec <strong>KALEA</strong>.',
    h2: 'Deux pistes',
    liste: [
      '<strong>Le chercher depuis KALEA</strong> : dans « Ajouter une machine », des liens de recherche sont préparés à partir de la marque, du modèle et de l\'année, pour le manuel du fabricant comme pour le manuel d\'atelier. Vous enregistrez le PDF qui correspond à votre machine, puis vous le déposez.',
      '<strong>Le faire chercher pour vous</strong> : avec le service « Établissement de votre plan d\'entretien » (29 € l\'acte), vous envoyez la photo de la plaque constructeur, et KALEA recherche et configure le plan complet dans l\'application.',
      '<strong>Vous validez le plan</strong> avant qu\'il soit suivi, et vous pouvez en modifier les étapes.',
      '<strong>Ensuite, les échéances sont suivies</strong> et un rappel part avant chacune, par e-mail et notification sur téléphone.',
    ],
  },
];
