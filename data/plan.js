/* Données de révision partagées : planning, examens, fiches de suivi.
   Utilisé par l'application « Mes révisions » (/) et par le carnet (/planning/). */
(function(){
const MAT = {
  chimie:{nom:"Chimie",c:"var(--chimie)",fort:"#d9825b",dessin:'<path d="M12 4h10M14 4v9L7 26a3 3 0 0 0 2.6 4.5h14.8A3 3 0 0 0 27 26l-7-13V4" fill="#fff8" stroke="#a5563a" stroke-width="2" stroke-linejoin="round"/><path d="M10 22h14" stroke="#a5563a" stroke-width="2"/><circle cx="15" cy="26" r="1.6" fill="#a5563a"/><circle cx="20" cy="24" r="1.2" fill="#a5563a"/>'},
  typo:{nom:"Typologie",c:"var(--typo)",fort:"#c25a85",dessin:'<path d="M17 5c-6 0-10 5-10 11 0 7 4 13 10 13s10-6 10-13c0-6-4-11-10-11z" fill="none" stroke="#a3416b" stroke-width="2"/><path d="M17 9c-4 0-6 3-6 7s2 9 6 9 6-5 6-9-2-7-6-7z M17 13c-2 0-2.5 2-2.5 3.5S15 21 17 21s2.5-3 2.5-4.5S19 13 17 13z" fill="none" stroke="#a3416b" stroke-width="1.6"/>'},
  methodo:{nom:"Méthodologie",c:"var(--methodo)",fort:"#b8902a",dessin:'<circle cx="14" cy="14" r="8" fill="#fff8" stroke="#8c6a12" stroke-width="2.2"/><path d="M20 20l8 8" stroke="#8c6a12" stroke-width="3" stroke-linecap="round"/>'},
  physique:{nom:"Physique",c:"var(--physique)",fort:"#4d7fc0",dessin:'<path d="M4 26C9 10 22 6 30 8" fill="none" stroke="#3a669e" stroke-width="2" stroke-dasharray="3 3"/><circle cx="30" cy="8" r="3.5" fill="#3a669e"/><path d="M3 29h28" stroke="#3a669e" stroke-width="2"/>'},
  maths:{nom:"Maths",c:"var(--maths)",fort:"#7f5bc8",dessin:'<path d="M9 30c3 0 3-4 4-12s1-14 5-14c2 0 3 1 3 3" fill="none" stroke="#5e3fa6" stroke-width="2.2" stroke-linecap="round"/><path d="M20 22h9M24.5 17.5v9" stroke="#5e3fa6" stroke-width="2.2" stroke-linecap="round"/>'},
  info:{nom:"Informatique",c:"var(--info)",fort:"#3c9a76",dessin:'<rect x="4" y="7" width="26" height="18" rx="3" fill="#fff8" stroke="#2c7a5c" stroke-width="2"/><path d="M11 13l-3 3 3 3M23 13l3 3-3 3M19 12l-4 8" stroke="#2c7a5c" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'},
  crimino:{nom:"Criminologie",c:"var(--crimino)",fort:"#93619f",dessin:'<path d="M6 7h10c1 0 1 1 1 1v20s0-1-1-1H6zM28 7H18c-1 0-1 1-1 1v20s0-1 1-1h10z" fill="#fff8" stroke="#74447f" stroke-width="2" stroke-linejoin="round"/><path d="M24 7v8l2-1.5 2 1.5V7" fill="#e889ad"/>'},
  pause:{nom:"Pause",c:"var(--pause)",fort:"#9b7fd4"}
};
const ORDRE = ["chimie","typo","methodo","physique","maths","info","crimino"];

const EXAMS = [
  {m:"chimie", d:"2027-01-13T09:15", txt:"Mercredi 13 janvier, 9h15–12h45"},
  {m:"typo", d:"2027-01-15T13:00", txt:"Vendredi 15 janvier, 13h–14h20"},
  {m:"methodo", d:"2027-01-18T13:00", txt:"Lundi 18 janvier, 13h–14h20"},
  {m:"physique", d:"2027-01-20T08:00", txt:"Mercredi 20 janvier, 8h–10h40"},
  {m:"maths", d:"2027-01-22T14:15", txt:"Vendredi 22 janvier, 14h15–18h15"},
  {m:"info", d:"2027-01-26T08:00", txt:"Mardi 26 janvier, 8h–10h40"},
  {m:"crimino", d:"2027-01-28T08:00", txt:"Jeudi 28 janvier, 8h–10h40"}
];

const HEURES = ["10h – 12h30","14h – 16h30","17h – 18h30"];
/* Chaque jour : [date, phase, matin, après-midi, fin de journée]. Un bloc = [matière, texte, échauffement?] */
const T = (m,t,e)=>[m,t,e||null];
const J = [
 ["2026-12-29",1,T("chimie","Chapitre 5 + série 7","30 min de typo : flashcards à revoir"),T("maths","Chapitre 2 + séries 5–6"),T("crimino","Lire et annoter les chapitres 3–4")],
 ["2026-12-30",1,T("physique","Chapitre 5 + séries 5–6","30 min de méthodo : questions ratées"),T("chimie","Chapitre 6 + série 8"),T("maths","Série 7")],
 ["2026-12-31",1,T("maths","Chapitre 3 + séries 8–10","30 min de typo : vrai ou faux"),T("pause","Libre, c'est le Nouvel An"),T("pause","Libre")],
 ["2027-01-01",0,T("pause","Repos"),T("pause","Repos"),T("pause","Repos")],
 ["2027-01-02",1,T("chimie","Chapitres 7–8 + séries 9–10","30 min de méthodo : questions ratées"),T("physique","Chapitre 6 + séries 7–8"),T("crimino","Lire et annoter les chapitres 5–6")],
 ["2027-01-03",1,T("maths","Chapitre 4 + série 11, prends le temps sur les notions","30 min de typo : flashcards à revoir"),T("info","Fiches 1–5 + séries 1–4"),T("crimino","Lire et annoter les chapitres 7–8")],
 ["2027-01-04",1,T("chimie","Chapitres 9–10 + séries 11–12","30 min de méthodo : redessiner les schémas"),T("physique","Chapitre 7 + séries 9–10"),T("chimie","Commencer la cheat sheet")],
 ["2027-01-05",1,T("maths","Chapitre 5 + séries 12–13","30 min de typo : chronologie"),T("info","Fiches 6–10 + séries 5–9"),T("crimino","Lire et annoter les chapitres 9–10")],
 ["2027-01-06",2,T("chimie","Examen blanc 1 (commune + spécifique 2022)","30 min de méthodo : questions ratées"),T("physique","Chapitre 8 + séries 11–13"),T("chimie","Corriger le blanc 1")],
 ["2027-01-07",2,T("maths","Chapitre 6 + série 14","30 min de typo : vrai ou faux"),T("info","Fiches 11–14 + séries 10–14"),T("crimino","Lire et annoter le chapitre 11")],
 ["2027-01-08",2,T("chimie","Examen blanc 2 (commune + spécifique 2023)","30 min de méthodo : examen surprise"),T("physique","Examen blanc 1 : examen 2025, sans calculatrice"),T("chimie","Finir la cheat sheet")],
 ["2027-01-09",2,T("maths","Examen blanc 1 : examen A25","30 min de typo : flashcards à revoir"),T("chimie","Corriger le blanc 2 + points faibles"),T("maths","Écrire le résumé manuscrit recto-verso")],
 ["2027-01-10",2,T("chimie","Examen blanc 3 (commune + spécifique 2024)","30 min de méthodo : mes erreurs"),T("chimie","Corriger + points faibles"),T("pause","Repos")],
 ["2027-01-11",2,T("chimie","Examen blanc 4 (commune + spécifique 2025)","30 min de méthodo : redessiner les schémas"),T("chimie","Corriger + relire la cheat sheet"),T("typo","Examen blanc 1 (1h20)")],
 ["2027-01-12",3,T("pause","Rendez-vous"),T("chimie","Relire la cheat sheet, en douceur"),T("pause","Soirée calme")],
 ["2027-01-13",3,T("chimie","EXAMEN DE CHIMIE, 9h15–12h45 à l'EPFL",null,true),T("typo","Examen blanc 2 si tu as l'énergie, sinon relire les fiches"),T("pause","Repos")],
 ["2027-01-14",3,T("typo","Relire les fiches 8–13"),T("typo","Revoir les erreurs des blancs"),T("pause","Soirée calme")],
 ["2027-01-15",3,T("typo","Dernière relecture légère"),T("typo","EXAMEN DE TYPOLOGIE, 13h–14h20",null,true),T("pause","Repos")],
 ["2027-01-16",3,T("physique","Examen blanc 2 : examen 2026 + correction"),T("maths","Examen blanc 2 : examen A24 + correction"),T("pause","Repos")],
 ["2027-01-17",3,T("methodo","Relire toutes les fiches + redessiner les schémas"),T("methodo","Se faire interroger"),T("pause","Soirée calme")],
 ["2027-01-18",3,T("methodo","Dernière relecture légère"),T("methodo","EXAMEN DE MÉTHODO, 13h–14h20, puis relire les formules de physique",null,true),T("pause","Repos")],
 ["2027-01-19",3,T("physique","Revoir les erreurs du blanc et les séries ratées"),T("physique","Relire les formules"),T("pause","Soirée calme")],
 ["2027-01-20",3,T("physique","EXAMEN DE PHYSIQUE, 8h–10h40 à l'Amphimax",null,true),T("pause","Rendez-vous, puis repos"),T("pause","Repos")],
 ["2027-01-21",3,T("maths","Relire le résumé manuscrit + les méthodes"),T("maths","Revoir les erreurs des blancs"),T("pause","Soirée calme")],
 ["2027-01-22",3,T("maths","Relecture légère des méthodes"),T("maths","EXAMEN DE MATHS, 14h15–18h15",null,true),T("pause","Repos")],
 ["2027-01-23",3,T("info","Cheat sheet + relire les fiches"),T("info","Examen blanc 1 + correction"),T("pause","Repos")],
 ["2027-01-24",3,T("info","Examen blanc 2 + correction"),T("crimino","Relire les post-its des chapitres 1–6"),T("pause","Repos")],
 ["2027-01-25",3,T("info","Dernière relecture légère"),T("info","Relire la cheat sheet"),T("pause","Soirée calme")],
 ["2027-01-26",3,T("info","EXAMEN D'INFO, 8h–10h40",null,true),T("crimino","Relire les post-its des chapitres 7–11"),T("pause","Repos")],
 ["2027-01-27",3,T("crimino","Feuilleter le livre annoté, vérifier les post-its (50 max)"),T("pause","Soirée calme"),T("pause","Repos")],
 ["2027-01-28",3,T("crimino","EXAMEN DE CRIMINO, 8h–10h40",null,true),T("pause","Fini ! Tu as tout donné"),T("pause","Fête ça")]
];
J.forEach(j=>[2,3,4].forEach(i=>{ if(j[i][1].startsWith("EXAMEN D")) j[i].push(true); }));
const PHASES = ["Pause","Notions et séries","Examens blancs et cheat sheets","Session : relire en douceur"];

const FICHES = {
 chimie:{
  infos:[["Quand","Mercredi 13 janvier, 9h15–12h45"],["Où","À l'EPFL, vérifie la salle et le trajet avant"],["Format","Une partie commune et une partie spécifique. Le prof a prévenu que la forme pourra être différente des tests blancs."],["Autorisé","Une cheat sheet. L'annexe donne déjà le tableau périodique et les constantes."]],
  astuce:"Si la forme change, la matière reste la même. Pour chaque notion, demande-toi si tu saurais l'expliquer et justifier chaque étape du calcul.",
  groupes:[["Séries",12,[1,2,3,4,5,6]],["Cheat sheet",["Commencée","Finie"],[]],["Tests blancs (commune + spécifique)",["2022","2023","2024","2025"],[]]],
  liens:[["Fiche du chapitre 4 : thermodynamique","https://claude.ai/artifact/7ZpNBeTPS4QmG63TEXdxzH","Formules, méthodes et pièges"],["Résumé du chapitre 7 : électrochimie","https://claude.ai/artifact/DXRqxaeoW9NrnFmqYMNgjt"],["Résumé du chapitre 8 : cinétique","https://claude.ai/artifact/UjFUqN6APE3PsCjNWQuHeP"]]},
 typo:{
  infos:[["Quand","Vendredi 15 janvier, 13h–14h20"],["Format","QCM et vrai ou faux"],["À savoir","Les personnages par siècle, avec début, milieu ou fin, jamais la date exacte. Les molécules, cibles et réactifs, les principes fondamentaux et les 8 fonctions élémentaires."],["Pas besoin","Les noms de marque des tests, les structures chimiques, les noms des marqueurs STR."]],
  astuce:"Pour le mot pour mot : repère les 3 ou 4 mots-clés du prof dans chaque définition. Écris-la de mémoire, compare, recommence le lendemain.",
  groupes:[["Fiches apprises par cœur",13,[]],["Examens blancs",4,[]]],
  liens:[["Appli de révision typologie","https://chiara818.github.io/revision-typologie/","Résumé, chronologie, 118 flashcards, 104 vrai ou faux"],["Le jeu « Affaire Reiss »","https://chiara818.github.io/revision-typologie/jeu/","Film, défis, anciens examens, schémas à compléter"]]},
 methodo:{
  infos:[["Quand","Lundi 18 janvier, 13h–14h20"],["Format","QCM, puis schémas et questions à développement"],["Barème","QCM : +2 si juste, −1 si faux. Schémas et développement sans points négatifs. Il faut 65 points pour avoir 4."],["Autorisé","Une calculatrice non programmable"]],
  astuce:"Les schémas et le développement ne coûtent jamais de points : réponds toujours. Au QCM, laisse vide si tu hésites vraiment entre plusieurs réponses.",
  groupes:[["Fiches apprises",13,[]],["Examens blancs du jeu",4,[]]],
  liens:[["Le jeu « Affaire Sans Trace »","https://chiara818.github.io/revision-typologie/methodo/","Film, 638 défis, 15 schémas à compléter, 4 examens blancs"],["Résumé du chapitre 8 : évaluation et LR","https://claude.ai/artifact/Jh9DRG8ptBYME8NAUnBcF3"]]},
 physique:{
  infos:[["Quand","Mercredi 20 janvier, 8h–10h40"],["Où","Amphimax 350 ou 414, suis la répartition des places"],["Autorisé","Rien : ni documents, ni calculatrice. Prends un correcteur blanc."],["Pas au programme","L'hydrodynamique, les référentiels accélérés et l'oscillateur harmonique"]],
  astuce:"Sans formulaire, apprends les formules de base et sache les retrouver. Fais un dessin, écris le repère, puis les équations avant les chiffres.",
  groupes:[["Séries",13,[1,2,3,4]],["Formules sues par cœur",["Oui"],[]],["Anciens examens",["2025","2026"],[]]],
  liens:[["Résumé avec méthodes et exemples","https://claude.ai/artifact/29QhSfiG5PXnp81xGqHJbK"],["Fiche de formules","https://claude.ai/artifact/5cL5qnxjUjzwHyWcQ2BYMV"],["3 examens blancs corrigés (style 2019)","https://claude.ai/artifact/PSgZrvUwLQeKGVkCUgkUBC"],["Résumé en une page","https://claude.ai/artifact/AV3feS3ZvrdVztgJqjMwDv"]]},
 maths:{
  infos:[["Quand","Vendredi 22 janvier, 14h15–18h15"],["Format","QCM, une seule bonne réponse par question"],["Barème","+3 si juste, 0 sans réponse, −1 si faux"],["Autorisé","Un résumé manuscrit recto-verso et le formulaire. Pas de calculatrice."]],
  astuce:"Après chaque chapitre, fais les questions des anciens examens sur ce chapitre. Si tu hésites vraiment, laisse la question vide.",
  groupes:[["Séries",14,[1,2,3,4]],["Résumé manuscrit",["Écrit"],[]],["Anciens examens",["A17","A18","A19","A20","A21","A22","A23","A24","A25"],[]],["Test intermédiaire",["Refait"],[]]],
  liens:[["Résumé du chapitre 6 : Taylor","https://claude.ai/artifact/7bQ2QF8nnFs9FAYMzgkcP6"]]},
 info:{
  infos:[["Quand","Mardi 26 janvier, 8h–10h40"],["Déjà fait","Le midterm, réussi avec 4,9"],["Entraînement","4 anciens examens, de 2023 à 2026"]],
  astuce:"Écris le code à la main comme à l'examen, puis vérifie-le dans le mode « Écris le code » de ton jeu.",
  groupes:[["Fiches",14,[]],["Séries",14,[]],["Cheat sheet Java ↔ Python",["Finie"],[]],["Anciens examens",["2023","2024","2025","2026"],[]]],
  liens:[["Le jeu « Affaire Null »","https://chiara818.github.io/revision-typologie/info/","640 défis, examens corrigés, 72 exercices de code"],["Résumé : algorithmes de recherche","https://claude.ai/artifact/R245gXfXSnnNFVTRmJTev1"],["Résumé : arbres spatiaux","https://claude.ai/artifact/CbFMcgp6uycNWXoJwEGY9a"]]},
 crimino:{
  infos:[["Quand","Jeudi 28 janvier, 8h–10h40"],["Format","100 affirmations en 10 blocs de 10, dont 50 vraies. Coche seulement les vraies."],["Barème","+1 par vraie cochée, −1 par fausse cochée, 10 points de bonus. Il faut 30 points nets pour avoir 4."],["Autorisé","Ta copie papier du Précis (4e éd.), la feuille d'errata, des dictionnaires. 50 post-its au maximum, mini-index illimités avec un seul mot."]],
  astuce:"Une minute par affirmation, livre compris. Ne coche que ce dont tu es sûre : laisser vide ne coûte rien.",
  groupes:[["Chapitres lus et annotés",11,[1,2]],["Post-its posés",["Oui"],[]]],
  liens:[["S'entraîner à l'examen de criminologie","https://chiara818.github.io/revision-typologie/crimino/","202 affirmations, examens blancs chronométrés au barème réel, révision par chapitre"]]}
};

window.PLAN={MAT,ORDRE,EXAMS,HEURES,J,PHASES,FICHES};
})();
