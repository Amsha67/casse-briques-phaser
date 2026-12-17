# Casse-cadeaux de Noël · Phaser 3

Casse-briques de Noël réalisé en TP (BTS SIO) avec la bibliothèque de jeu **Phaser 3**.
Il est pensé comme un **mini-jeu** : dans le jeu principal, on saute de toit en toit et
on entre par une cheminée pour y jouer. Il marche aussi tout seul, en plein écran.

## L'histoire

Pirouette, le lutin du Père Noël, a voulu emballer les cadeaux avec sa magie… mais son
sort a raté : les cadeaux flottent au plafond ! Il faut les toucher avec la boule magique
pour qu'ils retombent sous le sapin. Pirouette raconte tout ça dans des bulles, au début,
entre les niveaux et à la fin (un clic pour passer à la suite).

## Règles du jeu

- La **souris** déplace le sucre d'orge (la raquette). Au doigt sur mobile.
  Les flèches **gauche / droite** (ou **Q / D**) marchent aussi.
- **Clic** (ou **Espace**) pour lancer la boule de Noël.
- Chaque cadeau touché retombe sous le sapin. Tu as **3 boules**.
- **P** ou **Échap** (ou le bouton pause en haut à droite) met le jeu en pause. Le jeu
  se met aussi en pause tout seul si on change de fenêtre.
- Le bouton son en haut à droite (ou la touche **M**) coupe ou remet le son et la
  musique.

### Les menus

- **Menu de départ** : Jouer, Classement, Son (et « Remonter » dans le jeu des toits).
  **Entrée** lance la partie. Le meilleur temps est affiché en bas.
- **Pause** : Reprendre, Recommencer, Son, Menu (ou « Remonter par la cheminée »).
- **Son** (depuis le menu ou la pause) : une réglette pour la **musique** et une pour les
  **bruitages** (de 0 à 100 %, **50 %** au départ), et un bouton pour couper le son.
  Les réglages sont gardés pour la prochaine fois.
- **Fin de partie** : Rejouer, Classement, Menu (ou « Remonter »).

### Le chronomètre et le classement

Le chronomètre (en haut) tourne pendant que l'on joue. Il s'arrête pendant les bulles de
Pirouette, la pause et l'écran « Bravo ! » entre deux niveaux.

Quand on gagne la partie assez vite pour entrer dans les **5 meilleurs temps**, le jeu
demande le prénom (le dernier prénom tapé est déjà écrit). Le classement est gardé dans
le navigateur (`localStorage`), sur cet ordinateur.

### La musique de fond

Le jeu joue en boucle le fichier **`musique.mp3`**, posé à côté de `index.html` :
*Santa's Tricks*, de **Myuu** (« Dark Christmas Music »). La musique baisse pendant la
pause. Pour en changer, il suffit de remplacer ce fichier. Sans lui, le jeu marche
normalement, sans musique.

### Les étoiles

À la fin de chaque niveau, on gagne des étoiles : **3** sans perdre de boule, **2** avec
une boule perdue, **1** au-delà. L'écran de fin montre les étoiles des 3 niveaux.

### Les sons

Tous les sons sont fabriqués dans le code avec Web Audio : aucun fichier audio à charger.
Grelot quand la boule touche le sucre d'orge, une note de plus en plus aiguë à chaque
cadeau ouvert, « pouf » des cadeaux piégés, grognement du Grignotin, petits bips de
Pirouette quand il parle, fanfare de fin de niveau et de victoire. Comme le navigateur
bloque le son jusqu'au premier clic, le jeu reste muet avant.

### Les 3 niveaux

| Niveau | Décor | Cadeaux |
|---|---|---|
| 1 · Le salon | Fenêtres enneigées et cheminée | 10 |
| 2 · Sous le sapin | Grand sapin illuminé, cadeaux en forme de sapin | 10, dont 1 gros et 2 piégés |
| 3 · La hotte du Père Noël | La nuit sur les toits, avec la neige | 15, dont 5 gros, 3 piégés et 1 Grignotin |

Les **gros cadeaux violets** (avec une étoile) se touchent deux fois : le premier coup
enlève l'emballage. La boule va un tout petit peu plus vite à chaque niveau.

Les **cadeaux piégés** gigotent de temps en temps (c'est l'indice pour les repérer). Quand
on les touche, ils font « Pouf ! » et lâchent un **morceau de charbon** : il ne faut pas
l'attraper, sinon le sucre d'orge rapetisse pendant 8 secondes.

Le **Grignotin** est un cadeau grognon déguisé en cadeau normal (Pirouette prévient
qu'il y en a un au niveau 3). Au premier coup, il se réveille, ouvre une grande bouche,
saute sous les autres cadeaux et se promène en crachant du charbon. Deux coups de plus
le calment : il redevient un vrai cadeau et lâche toujours un bonus pour remercier.

### Les bonus

Un cadeau sur cinq lâche un bonus. Il faut l'attraper avec le sucre d'orge :

| Bonus | Effet |
|---|---|
| Étoile dorée | Sucre d'orge plus grand pendant 10 secondes |
| Flocon | Boule ralentie pendant 8 secondes |
| Cœur | Une boule en plus (5 au maximum) |

**Pirouette** passe de temps en temps en courant : si la boule le touche, il lance un bonus.

Les noms sur les étiquettes des cadeaux viennent de l'adresse `/tasks` (une API de
tâches). Si cette API n'existe pas, le jeu met des prénoms (« Léa », « Papy »…) : c'est
normal, et l'erreur 404 sur `/tasks` dans la console aussi.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | La page plein écran : charge Phaser depuis Internet (CDN) puis les deux scripts. |
| `casse-noel.js` | Tout le mini-jeu : la scène `CasseNoelScene`. Elle dessine elle-même ses images. |
| `casse-phaser.js` | Lance le mini-jeu tout seul (taille, plein écran, noms venant de `/tasks`). |
| `package.json` | Sert seulement à lancer un petit serveur web avec `npm start`. |

Il n'y a **rien à installer** : Phaser est chargé depuis Internet par la page, et il n'y
a aucune image à charger.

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

## Intégrer le mini-jeu dans le jeu des toits

La scène `CasseNoelScene` (clé `"casse-noel"`) est faite pour être ajoutée telle quelle :

- elle a **sa propre physique sans gravité**, même si le jeu principal en a une ;
- elle **s'adapte à la taille du jeu** (tout est calculé à partir de 800 × 450) ;
- les niveaux, les bonus et l'histoire se règlent en haut de `casse-noel.js`
  (`NIVEAUX`, `BONUS`, `HISTOIRE_DEBUT`…) ;
- elle **n'a aucun fichier à charger** : ses images sont dessinées au lancement.

1. Charger `casse-noel.js` dans la page du jeu principal, avant le script du jeu.
2. Ajouter la scène à la liste : `scene: [ScenesDesToits, CasseNoelScene]`.
3. Quand le joueur entre dans une cheminée, mettre la scène des toits en pause et
   lancer le mini-jeu en lui donnant la clé de la scène à reprendre :

```js
// Dans la scène des toits (ici sa clé est "toits")
entrerDansLaCheminee() {
    this.scene.pause();
    this.scene.launch("casse-noel", { retour: "toits" });
}

create() {
    // ...
    // Appelé quand on remonte par la cheminée
    this.events.on("resume", (sys, resultat) => {
        // resultat = { gagne: true/false, cadeaux: 12, total: 35, niveau: 2,
        //              etoiles: 5, etoilesParNiveau: [3, 2], temps: 83400 }
        if (resultat && resultat.gagne) this.score += 100;
    });
}
```

Options possibles dans `launch("casse-noel", { ... })`, toutes facultatives :

| Option | Rôle | Par défaut |
|---|---|---|
| `retour` | Clé de la scène à reprendre à la fin (boutons « Remonter »). | aucune |
| `noms` | Liste des textes à écrire sur les étiquettes des cadeaux. | des prénoms |
| `vies` | Nombre de boules au départ (5 au maximum). | `3` |
| `histoire` | `false` pour ne pas afficher les bulles de Pirouette (utile après la 1re cheminée). | `true` |
| `menu` | `false` pour commencer directement la partie, sans le menu de départ. | `true` |
| `musique` | Chemin d'un autre fichier de musique, ou `false` si le jeu principal a déjà la sienne. | `"musique.mp3"` |

`temps` est en millisecondes.

## Ce que le TP fait travailler

- Une **scène** Phaser (`class CasseNoelScene extends Phaser.Scene`) avec `init()` (options reçues), `create()` (mise en place) et `update()` (appelée à chaque image).
- La **physique Arcade** : corps physiques, rebonds (`setBounce`), vitesse (`setVelocity`), murs du monde (`setBoundsCollision`).
- Les **collisions** avec `this.physics.add.collider(...)` et une fonction appelée au contact.
- La **souris** (`pointermove`, `pointerdown`) et le **clavier** (`createCursorKeys()`).
- Des **images dessinées en code** sur un canvas (`textures.createCanvas`) et des **particules** (confettis, braises).
- Le **passage d'une scène à l'autre** : `scene.launch`, `scene.pause`, `scene.resume` avec un résultat.
- Un **groupe statique** pour les cadeaux et des animations (`tweens`).
- Des **sons fabriqués en code** avec Web Audio (oscillateurs, bruit blanc filtré).
- Une **sauvegarde** dans le navigateur avec `localStorage` (classement, son, prénom).
- Un appel **asynchrone** `fetch` avec `async / await` et `try / catch` (repli si l'API ne répond pas).

## Pistes pour la suite

Une version éducative (« Le forage », pour le serious game SMECTA) part de cette base :
couches de briques par époque (pierre, cuivre-bronze, fer) et matériaux à récolter
pour réparer le vaisseau.
