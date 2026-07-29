# SOS Hyperphagie

Application web (PWA) pensée comme un **bouton d'urgence** pour aider à traverser une crise d'hyperphagie : un tap suffit pour accéder à un plan d'action immédiat, adapté à la situation en cours.

## Fonctionnement

1. **Bouton rouge d'urgence** en page d'accueil.
2. **4 questions rapides à choix multiples** (où tu en es, ce qui a déclenché l'envie, si tu es seul(e), l'intensité) — répondre prend moins de 20 secondes. Un lien permet aussi de sauter directement aux conseils génériques.
3. **Plan d'action personnalisé** : une liste de techniques concrètes, classées selon les réponses, chacune avec un bouton "Faire maintenant" qui ouvre l'outil correspondant.
4. **Outils accessibles à tout moment** : respiration guidée (4-4-6), minuteur d'attente de 10 minutes avec idées de distraction, ancrage sensoriel 5-4-3-2-1, phrases d'auto-compassion, contacts d'aide.
5. **Journal local** pour noter les déclencheurs après coup et repérer les schémas dans le temps.
6. **Réglages** pour ajouter un contact de confiance (nom + téléphone) et une note personnelle ("ma raison").

Toutes les données (contact, notes, journal) sont stockées **uniquement sur l'appareil** (`localStorage`), rien n'est envoyé à un serveur.

## Installer l'icône sur l'écran d'accueil (comme un "widget")

Il s'agit d'une PWA (Progressive Web App) : elle s'installe comme une vraie icône d'application, fonctionne hors-ligne, et s'ouvre en plein écran sans barre de navigateur. Un vrai "widget" natif nécessiterait une app native distincte par OS (Android App Widget / iOS WidgetKit) ; l'icône PWA en plein écran remplit le même besoin — un tap et l'aide s'affiche immédiatement.

**Android (Chrome) :**
1. Ouvrir le site dans Chrome.
2. Menu ⋮ → **Ajouter à l'écran d'accueil** (ou une bannière d'installation apparaît automatiquement).
3. Confirmer : l'icône rouge SOS apparaît sur l'écran d'accueil.

**iPhone (Safari) :**
1. Ouvrir le site dans Safari (obligatoire, pas Chrome iOS).
2. Bouton **Partager** (carré avec flèche) → **Sur l'écran d'accueil**.
3. Confirmer : l'icône apparaît comme une app normale.

Une fois installée, l'app fonctionne **hors-ligne** (service worker) — utile en cas de crise sans réseau.

## Lancer en local (développement)

Aucune dépendance, aucun build. Servir simplement le dossier en HTTP (les service workers exigent HTTP/HTTPS, pas `file://`) :

```bash
python3 -m http.server 8080
# puis ouvrir http://localhost:8080
```

Pour un déploiement réel, héberger ces fichiers statiques sur n'importe quel hébergeur HTTPS (GitHub Pages, Netlify, Vercel, etc.) — HTTPS est nécessaire pour que la PWA soit installable.

## Important

Cette application est un **outil de soutien immédiat**, pas un substitut à un accompagnement médical, psychologique ou diététique. En cas de détresse importante ou de danger, les numéros suivants sont accessibles en un tap depuis l'app :

- **Anorexie Boulimie Info Écoute** — 09 69 32 59 00 (lun/mar/jeu/ven, 16h–18h)
- **SOS Amitié** — 09 72 39 40 50 (24h/24, 7j/7)
- **Numéro national de prévention du suicide** — 3114 (24h/24, 7j/7, gratuit)
- **Urgence vitale** — 15 (SAMU) ou 112

## Structure du projet

```
index.html          Structure des écrans (accueil, quiz, résultats, outils, journal, réglages)
css/style.css        Thème sombre, apaisant, grandes zones de tap
js/app.js            Logique : navigation, quiz, génération du plan, outils, journal, réglages
manifest.json         Manifeste PWA (nom, icônes, couleurs)
service-worker.js     Cache hors-ligne de l'app
icons/                Icônes de l'app (192, 512, et 180 pour iOS)
```
