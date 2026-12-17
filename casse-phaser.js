"use strict";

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
