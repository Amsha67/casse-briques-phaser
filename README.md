# Casse-briques · Phaser 3

Petit casse-briques réalisé en TP (BTS SIO) avec la bibliothèque de jeu **Phaser 3**.
C'est la version de base du jeu : une raquette, une balle et 8 briques à casser.

## Règles du jeu

- Flèches **gauche / droite** : déplacer la raquette.
- Chaque brique cassée rapporte **1 point**.
- Toutes les briques cassées : **Gagné !**
- La balle sort par le bas : **Perdu**.
- **Espace** pour rejouer à la fin d'une partie.

Le texte des briques vient de l'adresse `/tasks` (une API de tâches). Si cette API
n'existe pas, le jeu affiche simplement « Tâche 1 » à « Tâche 8 » : c'est normal.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | La page : charge Phaser depuis Internet (CDN) puis le script du jeu. |
| `casse-phaser.js` | Tout le jeu : la scène `CasseScene` et la configuration Phaser. |
| `package.json` | Sert seulement à lancer un petit serveur web avec `npm start`. |

Il n'y a **rien à installer** : Phaser est chargé depuis Internet par la page.

## Lancer le jeu

Le jeu doit être ouvert **par un serveur web** (une adresse en `http://`), pas en
double-cliquant sur le fichier. Trois façons au choix :

### 1. Avec npm (le plus simple)

Il faut avoir [Node.js](https://nodejs.org) installé. Dans un terminal, **dans le
dossier du projet** (celui qui contient `package.json`) :

```bash
npm start
```

Le navigateur s'ouvre sur http://localhost:8080. `Ctrl + C` dans le terminal pour arrêter.

> Erreur `Could not read package.json` ? Le terminal n'est pas dans le bon dossier.
> Tape `cd` suivi du chemin du dossier qui contient `package.json`, puis relance.

### 2. Avec l'extension Live Server de VS Code

Clic droit sur `index.html` → **Open with Live Server**.

### 3. Avec MAMP

Mettre le dossier dans `C:\MAMP\htdocs\`, démarrer MAMP, puis ouvrir
`http://localhost:8888/<nom-du-dossier>/` (ou `http://localhost/<nom-du-dossier>/`
selon le port réglé dans MAMP).

## Récupérer le projet sur un autre PC

```bash
git clone https://github.com/Amsha67/casse-briques-phaser.git
cd casse-briques-phaser
npm start
```

## Ce que le TP fait travailler

- Une **scène** Phaser (`class CasseScene extends Phaser.Scene`) avec `create()` (mise en place) et `update()` (appelée à chaque image).
- La **physique Arcade** : corps physiques, rebonds (`setBounce`), vitesse (`setVelocity`), murs du monde (`setBoundsCollision`).
- Les **collisions** avec `this.physics.add.collider(...)` et une fonction appelée au contact.
- Le **clavier** avec `createCursorKeys()`.
- Un **groupe statique** pour les briques et une animation de disparition (`tweens`).
- Un appel **asynchrone** `fetch` avec `async / await` et `try / catch` (repli si l'API ne répond pas).

## Pistes pour la suite

Une version éducative (« Le forage », pour le serious game SMECTA) part de cette base :
couches de briques par époque (pierre, cuivre-bronze, fer) et matériaux à récolter
pour réparer le vaisseau.
