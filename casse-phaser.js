"use strict";

/*
 * Lance le Casse-cadeaux de Noël tout seul, en plein écran.
 * La scène elle-même est dans casse-noel.js.
 */

// Les étiquettes des cadeaux peuvent venir de l'API /tasks (facultatif)
async function chargerTaches() {
    try {
        const reponse = await fetch("/tasks");
        if (!reponse.ok) return [];
        const taches = await reponse.json();
        return taches.map((t) => t.title).filter(Boolean);
    } catch (err) {
        return [];
    }
}

const jeu = new Phaser.Game({
    type: Phaser.AUTO,
    // Résolution de travail en 16:9, agrandie pour remplir la fenêtre
    width: 1280,
    height: 720,
    parent: "jeu",
    backgroundColor: "#13060b",
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [],
});

chargerTaches().then((titres) => {
    jeu.scene.add("casse-noel", CasseNoelScene, true, { noms: titres });
});
