



"use strict";

async function chargerTaches() {
    try {
        const reponse = await fetch("/tasks");
        const taches = await reponse.json();
        return taches.map((t) => t.title);
    } catch (err) {
        return [];
    }
}

class CasseScene extends Phaser.Scene {
    constructor() {
        super("casse");
    }

    create() {
        this.score = 0;
        this.finie = false;
        // Briques
        this.briques = this.physics.add.staticGroup();
        chargerTaches().then((titres) =>
            this.creerBriques(titres));
        this.texte = this.add.text(16, 12, "Score : 0",
            { fontSize: "14px", color: "#FFFFFF" });
        // Pas de mur en bas : la balle peut sortir
        this.physics.world.setBoundsCollision(true, true,
            true, false);
        // Raquette
        this.raquette = this.add.rectangle(400, 427, 120, 14,
            0xf97316);
        this.physics.add.existing(this.raquette);
        this.raquette.body.setImmovable(true);
        this.raquette.body.setCollideWorldBounds(true);
        // Balle
        this.balle = this.add.circle(400, 300, 8, 0xffffff);
        this.physics.add.existing(this.balle);
        this.balle.body.setCircle(8);
        this.balle.body.setCollideWorldBounds(true);
        this.balle.body.setBounce(1, 1);
        this.balle.body.setVelocity(200, -250);
        this.touches = this.input.keyboard.createCursorKeys();
        this.physics.add.collider(this.balle, this.raquette,
            this.toucherRaquette, null, this);
        this.physics.add.collider(this.balle, this.briques,
            this.casserBrique, null, this);
    }

    creerBriques(titres) {
        const liste = [...titres, "Tâche 1", "Tâche 2",
            "Tâche 3", "Tâche 4",
            "Tâche 5", "Tâche 6", "Tâche 7", "Tâche 8"].slice(0, 8);
        liste.forEach((titre, i) => {
            const brique = this.add.text(25 + (i % 4) * 195,
                40 + Math.floor(i / 4) * 45,
                titre.slice(0, 22), {
                fontSize: "14px", color: "#18181B",
                backgroundColor: "#FFF7ED",
                fixedWidth: 180, fixedHeight: 30, padding:
                    { x: 8, y: 7 },
            });
            this.briques.add(brique);
        });

    }
    terminer(message) {
        this.finie = true;
        this.physics.pause();
        this.add.text(400, 225, message, {
            fontSize: "36px",
            color: "#F97316", fontStyle: "bold"
        }).setOrigin(0.5);
        this.add.text(400, 265, "Espace pour rejouer",
            {
                fontSize: "16px", color:
                    "#FFFFFF"
            }).setOrigin(0.5);
        this.input.keyboard.once("keydown-SPACE", () =>
            this.scene.restart());
    }

    casserBrique(balle, brique) {
        brique.body.enable = false;
        this.score += 1;
        this.texte.setText(`Score : ${this.score}`);
        this.tweens.add({
            targets: brique, alpha: 0, scale: 0.8, duration:
                200,
            onComplete: () => {
                brique.destroy();
                if (this.briques.countActive() === 0)
                    this.terminer("Gagné !");
            },
        });
    }
    toucherRaquette(balle, raquette) {
        balle.body.setVelocityX((balle.x - raquette.x) * 5);
    }


    update() {
        if (this.finie) return;
        if (this.touches.left.isDown)
            this.raquette.body.setVelocityX(-450);
        else if (this.touches.right.isDown)
            this.raquette.body.setVelocityX(450);
        else this.raquette.body.setVelocityX(0);
        if (this.balle.y > 470) this.terminer("Perdu");
    }

}


const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 450,
    parent: "jeu",
    backgroundColor: "#18181B",
    physics: {
        default: "arcade", arcade: {
            debug:
                false
        }
    },
    scene: [CasseScene],
};
new Phaser.Game(config);