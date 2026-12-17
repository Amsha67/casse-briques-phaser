"use strict";

const NOEL_POLICE = "Georgia, 'Times New Roman', serif";
const PAPIERS = [
    { papier: "#c62f3a", motif: "#d9454f", ruban: "#f4c95d" },
    { papier: "#1f7a4d", motif: "#288c5a", ruban: "#f6efe0" },
    { papier: "#f4c95d", motif: "#f8d97f", ruban: "#c62f3a" },
    { papier: "#f6efe0", motif: "#e9dfc8", ruban: "#1f7a4d" },
];
const PAPIER_GROS = { papier: "#5b2a86", motif: "#6d3a99", ruban: "#f4c95d" };

const NOMS_PAR_DEFAUT = ["Léa", "Papy", "Tom", "Mamie", "Hugo", "Maman",
    "Papa", "Zoé", "Noah", "Tata", "Lucas", "Jade", "Tonton", "Inès", "Le chat"];
const NIVEAUX = [
    {
        nom: "Le salon",
        decor: "salon",
        grille: ["ccccc", "ccccc"],
    },
    {
        nom: "Sous le sapin",
        decor: "sapin",
        grille: ["..c..", ".cpc.", "cccpc", "..G.."],
        histoire: [
            "Bravo ! Maintenant, les cadeaux du sapin.",
            "Tu vois le gros cadeau violet ? Il est très bien emballé : touche-le deux fois !",
            "Attention : les cadeaux qui gigotent sont piégés ! N'attrape pas le charbon qui en tombe.",
        ],
    },
    {
        nom: "La hotte du Père Noël",
        decor: "toit",
        grille: ["GcGpG", "cpmcp", "cGcGc"],
        histoire: [
            "Dernier niveau : la hotte du Père Noël !",
            "Oh non ! Un Grignotin se cache parmi les cadeaux : un cadeau grognon qui crache du charbon !",
            "Touche-le trois fois pour le calmer. Courage, tu y es presque !",
        ],
    },
];
const TOTAL_CADEAUX = NIVEAUX.reduce((n, niv) =>
    n + niv.grille.join("").replace(/\./g, "").length, 0);
const HISTOIRE_DEBUT = [
    "Coucou ! Moi, c'est Pirouette, le lutin du Père Noël.",
    "J'ai voulu emballer les cadeaux avec ma magie… mais mon sort a raté : ils flottent au plafond !",
    "Lance la boule magique pour les décrocher. Chaque cadeau touché retombe sous le sapin.",
    "Et si tu me vois passer, touche-moi avec la boule : je te lancerai un bonus !",
];
const HISTOIRE_GAGNE = "Tous les cadeaux sont sous le sapin ! Merci, tu as sauvé Noël !";
const HISTOIRE_PERDU = "Oh non, plus de boules… Ce n'est pas grave, tu feras mieux la prochaine fois !";
const BONUS = {
    etoile: { annonce: "Grand sucre d'orge !", couleur: "#f4c95d" },
    flocon: { annonce: "Boule ralentie !", couleur: "#9fd8ff" },
    coeur: { annonce: "Une boule en plus !", couleur: "#ff8a8a" },
    charbon: { annonce: "Oups, du charbon !", couleur: "#b8b8c4" },
};
const TIRAGE_BONUS = ["etoile", "etoile", "flocon", "flocon", "coeur"];
const CHANCE_BONUS = 0.2;
const VIES_MAX = 5;
const COULEURS_AMPOULES = [0xff4b4b, 0xffd166, 0x5ee08a, 0x6cc4ff];
const MUSIQUE_FICHIER = "musique.mp3";
const CLE_VOLUMES = "casse-noel-volumes";
const ATTENUATION_PAUSE = 0.35;
const CLE_CLASSEMENT = "casse-noel-classement";
const CLE_DERNIER_NOM = "casse-noel-dernier-nom";
const TAILLE_CLASSEMENT = 5;

function lireStockage(cle, defaut) {
    try {
        const valeur = localStorage.getItem(cle);
        return valeur === null ? defaut : JSON.parse(valeur);
    } catch (e) {
        return defaut;
    }
}

function ecrireStockage(cle, valeur) {
    try { localStorage.setItem(cle, JSON.stringify(valeur)); } catch (e) { }
}

function lireVolumes() {
    const lu = lireStockage(CLE_VOLUMES, {}) || {};
    const propre = (v) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.5);
    return { musique: propre(lu.musique), effets: propre(lu.effets) };
}

function formaterTemps(ms) {
    const dixiemes = Math.floor(ms / 100);
    const minutes = Math.floor(dixiemes / 600);
    const secondes = Math.floor(dixiemes / 10) % 60;
    return `${minutes}:${String(secondes).padStart(2, "0")}.${dixiemes % 10}`;
}

function lireClassement() {
    const liste = lireStockage(CLE_CLASSEMENT, []);
    if (!Array.isArray(liste)) return [];
    return liste
        .filter((e) => e && typeof e.nom === "string" && Number.isFinite(e.temps))
        .sort((a, b) => a.temps - b.temps)
        .slice(0, TAILLE_CLASSEMENT);
}

function rangDansClassement(temps) {
    const rang = lireClassement().filter((e) => e.temps <= temps).length;
    return rang < TAILLE_CLASSEMENT ? rang : -1;
}

function ajouterAuClassement(entree) {
    const liste = lireClassement();
    liste.push(entree);
    liste.sort((a, b) => a.temps - b.temps);
    const garde = liste.slice(0, TAILLE_CLASSEMENT);
    ecrireStockage(CLE_CLASSEMENT, garde);
    return garde.indexOf(entree);
}
function rectArrondi(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

function textureCanvas(scene, cle, w, h, dessiner) {
    if (!scene.textures.exists(cle)) {
        const tex = scene.textures.createCanvas(cle, w, h);
        dessiner(tex.getContext(), w, h);
        tex.refresh();
    }
    return cle;
}
function couleurHex(texte) {
    return Phaser.Display.Color.HexStringToColor(texte).color;
}
function nomCourt(nom) {
    return nom.length > 10 ? nom.slice(0, 9) + "…" : nom;
}
function halo(ctx, w, couleur) {
    const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, couleur);
    g.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, w);
}

function dessinerLutin(ctx, w, options = {}) {
    const u = w / 36;
    const P = (x, y) => [x * u, y * u];
    const trait = "#2a1712";
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(1, 0.9 * u);
    ctx.strokeStyle = trait;
    const forme = (dessin, remplissage, contour = true) => {
        ctx.beginPath();
        dessin();
        ctx.fillStyle = remplissage;
        ctx.fill();
        if (contour) ctx.stroke();
    };
    const rond = (x, y, r) => ctx.arc(x * u, y * u, r * u, 0, Math.PI * 2);
    const ovale = (x, y, rx, ry, a = 0) => ctx.ellipse(x * u, y * u, rx * u, ry * u, a, 0, Math.PI * 2);
    const avecCorps = options.partie !== "tete";
    const avecTete = options.partie !== "corps";
    if (avecCorps) {
        for (const x0 of [14, 19]) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(x0 * u, 39 * u, 3 * u, 5.5 * u);
            ctx.clip();
            for (let y = 39, i = 0; y < 44.5; y += 1.3, i++) {
                ctx.fillStyle = i % 2 ? "#fbf6ea" : "#d33a45";
                ctx.fillRect(x0 * u, y * u, 3 * u, 1.3 * u);
            }
            ctx.restore();
            ctx.strokeRect(x0 * u, 39 * u, 3 * u, 5.5 * u);
        }
        for (const x0 of [13.5, 18.5]) {
            forme(() => {
                ctx.moveTo(...P(x0, 44));
                ctx.lineTo(...P(x0 + 5.5, 44));
                ctx.quadraticCurveTo(...P(x0 + 8, 44), ...P(x0 + 9, 41.6));
                ctx.quadraticCurveTo(...P(x0 + 9.2, 47.2), ...P(x0 + 4, 47.4));
                ctx.lineTo(...P(x0, 47.4));
                ctx.quadraticCurveTo(...P(x0 - 1, 45.5), ...P(x0, 44));
            }, "#7a4424");
            forme(() => rond(x0 + 9, 41.3, 0.95), "#f4c95d");
        }
        forme(() => ovale(11.2, 33.2, 2.2, 4.2, 0.45), "#24804f");
        forme(() => ovale(24.8, 33.2, 2.2, 4.2, -0.45), "#24804f");
        forme(() => rond(9.4, 36.4, 1.7), "#f5cfa6");
        forme(() => rond(26.6, 36.4, 1.7), "#f5cfa6");
        forme(() => {
            ctx.moveTo(...P(13.5, 30));
            ctx.lineTo(...P(22.5, 30));
            ctx.lineTo(...P(25.5, 38.5));
            const pointes = [24, 22.5, 21, 19.5, 18, 16.5, 15, 13.5, 12, 10.5];
            pointes.forEach((x, i) => ctx.lineTo(...P(x, i % 2 ? 38.5 : 41)));
            ctx.closePath();
        }, "#2c9461");
        ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
        ctx.beginPath();
        ctx.moveTo(...P(14.5, 31));
        ctx.lineTo(...P(16.5, 31));
        ctx.lineTo(...P(15.5, 38));
        ctx.lineTo(...P(13, 38));
        ctx.fill();
        forme(() => ctx.rect(11.6 * u, 35 * u, 12.8 * u, 2 * u), "#3a2418");
        forme(() => ctx.rect(16.7 * u, 34.6 * u, 2.6 * u, 2.8 * u), "#f4c95d");
        forme(() => rond(18, 32.4, 0.8), "#f4c95d");
        forme(() => {
            ctx.moveTo(...P(12.4, 29.4));
            ctx.lineTo(...P(23.6, 29.4));
            ctx.lineTo(...P(22.2, 32));
            ctx.lineTo(...P(20.1, 30.8));
            ctx.lineTo(...P(18, 32.7));
            ctx.lineTo(...P(15.9, 30.8));
            ctx.lineTo(...P(13.8, 32));
            ctx.closePath();
        }, "#d33a45");
    }
    if (avecTete) {
        forme(() => {
            ctx.moveTo(...P(11, 19.5));
            ctx.quadraticCurveTo(...P(5, 16.5), ...P(3.2, 14.6));
            ctx.quadraticCurveTo(...P(5.5, 22.5), ...P(11.5, 25));
        }, "#f5cfa6");
        forme(() => {
            ctx.moveTo(...P(25, 19.5));
            ctx.quadraticCurveTo(...P(31, 16.5), ...P(32.8, 14.6));
            ctx.quadraticCurveTo(...P(30.5, 22.5), ...P(24.5, 25));
        }, "#f5cfa6");
        ctx.strokeStyle = "rgba(220, 120, 110, 0.7)";
        ctx.beginPath();
        ctx.moveTo(...P(9.5, 20.2));
        ctx.quadraticCurveTo(...P(7, 18.5), ...P(5.6, 17.2));
        ctx.moveTo(...P(26.5, 20.2));
        ctx.quadraticCurveTo(...P(29, 18.5), ...P(30.4, 17.2));
        ctx.stroke();
        ctx.strokeStyle = trait;
        forme(() => rond(18, 22, 8.8), "#f5cfa6");
        forme(() => {
            ctx.moveTo(...P(10.6, 15.5));
            ctx.lineTo(...P(12.4, 18.6));
            ctx.lineTo(...P(13.6, 16.2));
            ctx.lineTo(...P(15.3, 19));
            ctx.lineTo(...P(16.6, 16.3));
            ctx.lineTo(...P(18.4, 18.4));
            ctx.lineTo(...P(19.2, 15.6));
            ctx.closePath();
        }, "#c9682f");
        if (options.yeuxFermes) {
            ctx.lineWidth = Math.max(1, 1.1 * u);
            for (const x of [14.8, 21.4]) {
                ctx.beginPath();
                ctx.arc(x * u, 21.6 * u, 1.9 * u, 1.15 * Math.PI, 1.85 * Math.PI);
                ctx.stroke();
            }
            ctx.lineWidth = Math.max(1, 0.9 * u);
        } else {
            for (const x of [14.8, 21.4]) {
                forme(() => ovale(x, 22, 2.2, 2.7), "#ffffff");
                forme(() => rond(x + 0.5, 22.4, 1.5), "#3b2416", false);
                ctx.fillStyle = "#ffffff";
                ctx.beginPath();
                rond(x + 1, 21.6, 0.6);
                ctx.fill();
            }
        }
        ctx.strokeStyle = "#8a4a22";
        for (const [x, debut, fin] of [[14.8, 1.2, 1.75], [21.4, 1.25, 1.8]]) {
            ctx.beginPath();
            ctx.arc(x * u, 19.8 * u, 2 * u, debut * Math.PI, fin * Math.PI);
            ctx.stroke();
        }
        ctx.strokeStyle = trait;
        ctx.fillStyle = "rgba(240, 110, 110, 0.45)";
        ctx.beginPath();
        ovale(12.4, 25.3, 1.9, 1.3);
        ovale(24, 25.3, 1.9, 1.3);
        ctx.fill();
        ctx.fillStyle = "rgba(150, 80, 40, 0.5)";
        ctx.beginPath();
        for (const [x, y] of [[11.6, 24.6], [12.8, 24.3], [12.2, 25.7], [23.2, 24.3], [24.4, 24.6], [23.8, 25.7]]) {
            ctx.moveTo(x * u, y * u);
            rond(x, y, 0.32);
        }
        ctx.fill();
        forme(() => rond(18.6, 24.6, 1.25), "#efb48e");
        if (options.boucheFermee) {
            ctx.lineWidth = Math.max(1, 1 * u);
            ctx.beginPath();
            ctx.arc(18.3 * u, 26 * u, 2.4 * u, 0.2 * Math.PI, 0.8 * Math.PI);
            ctx.stroke();
            ctx.lineWidth = Math.max(1, 0.9 * u);
        } else {
            forme(() => {
                ctx.moveTo(...P(15.7, 26.6));
                ctx.quadraticCurveTo(...P(18.3, 30.6), ...P(20.9, 26.6));
                ctx.closePath();
            }, "#8a2c2c");
            ctx.fillStyle = "#ff8fa3";
            ctx.beginPath();
            ovale(18.3, 28.3, 1.3, 0.75);
            ctx.fill();
        }
        forme(() => {
            ctx.moveTo(...P(26.2, 13));
            ctx.quadraticCurveTo(...P(25.6, 2.4), ...P(16.4, 2.3));
            ctx.quadraticCurveTo(...P(8.4, 2.6), ...P(4.6, 10.3));
            ctx.quadraticCurveTo(...P(9.4, 7.6), ...P(9.8, 13));
            ctx.closePath();
        }, "#d33a45");
        ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
        ctx.beginPath();
        ctx.moveTo(...P(22.5, 5));
        ctx.quadraticCurveTo(...P(24.4, 8), ...P(24.2, 11.6));
        ctx.lineTo(...P(22.6, 11.6));
        ctx.quadraticCurveTo(...P(22.8, 8), ...P(21, 5.2));
        ctx.fill();
        forme(() => {
            const x = 8.8 * u, y = 11.6 * u, lw = 18.4 * u, lh = 4.2 * u, r = 2.1 * u;
            ctx.moveTo(x + r, y);
            ctx.arcTo(x + lw, y, x + lw, y + lh, r);
            ctx.arcTo(x + lw, y + lh, x, y + lh, r);
            ctx.arcTo(x, y + lh, x, y, r);
            ctx.arcTo(x, y, x + lw, y, r);
        }, "#fbf6ea");
        forme(() => rond(4.4, 11.4, 2), "#f4c95d");
        ctx.beginPath();
        ctx.moveTo(...P(3.2, 12));
        ctx.lineTo(...P(5.6, 12));
        ctx.stroke();
        ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
        ctx.beginPath();
        rond(3.8, 10.6, 0.5);
        ctx.fill();
    }
}
class SonsNoel {
    constructor(scene, volume = 0.5) {
        const gestionnaire = scene.sound;
        this.ctx = gestionnaire && gestionnaire.context ? gestionnaire.context : null;
        this.actif = SonsNoel.lirePreference();
        if (!this.ctx) return;
        this.sortie = this.ctx.createGain();
        this.sortie.gain.value = 0.7 * volume;
        this.sortie.connect(gestionnaire.destination || this.ctx.destination);
        const longueur = this.ctx.sampleRate;
        this.bruitBlanc = this.ctx.createBuffer(1, longueur, this.ctx.sampleRate);
        const donnees = this.bruitBlanc.getChannelData(0);
        for (let i = 0; i < longueur; i++) donnees[i] = Math.random() * 2 - 1;
    }
    static lirePreference() {
        try { return localStorage.getItem("casse-noel-son") !== "non"; } catch (e) { return true; }
    }
    basculer() {
        this.actif = !this.actif;
        try { localStorage.setItem("casse-noel-son", this.actif ? "oui" : "non"); } catch (e) { }
    }
    reglerVolume(volume) {
        if (this.sortie) this.sortie.gain.value = 0.7 * volume;
    }
    pret() {
        return this.actif && this.ctx && this.ctx.state === "running";
    }
    note(freq, debut, duree, { type = "sine", volume = 0.3, glisse = null } = {}) {
        const t = this.ctx.currentTime + debut;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        if (glisse) osc.frequency.exponentialRampToValueAtTime(glisse, t + duree);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(volume, t + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + duree);
        osc.connect(gain).connect(this.sortie);
        osc.start(t);
        osc.stop(t + duree + 0.02);
    }
    bruit(debut, duree, { volume = 0.3, de = 2000, a = 400 } = {}) {
        const t = this.ctx.currentTime + debut;
        const source = this.ctx.createBufferSource();
        source.buffer = this.bruitBlanc;
        const filtre = this.ctx.createBiquadFilter();
        filtre.type = "lowpass";
        filtre.frequency.setValueAtTime(de, t);
        filtre.frequency.exponentialRampToValueAtTime(a, t + duree);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(volume, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + duree);
        source.connect(filtre).connect(gain).connect(this.sortie);
        source.start(t);
        source.stop(t + duree + 0.02);
    }
    arpege(notes, ecart, duree, options) {
        notes.forEach((f, i) => this.note(f, i * ecart, duree, options));
    }
    grelot(debut = 0) {
        if (!this.pret()) return;
        this.note(1568, debut, 0.25, { volume: 0.25 });
        this.note(2350, debut, 0.18, { volume: 0.12 });
        this.note(3136, debut + 0.01, 0.12, { type: "triangle", volume: 0.06 });
    }
    lancer() {
        if (!this.pret()) return;
        this.note(880, 0, 0.14, { volume: 0.2, glisse: 1320 });
    }
    cadeau(numero) {
        if (!this.pret()) return;
        const gamme = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
        const f = gamme[(numero - 1) % gamme.length];
        this.note(f, 0, 0.2, { type: "triangle", volume: 0.3 });
        this.note(f * 2, 0.05, 0.14, { volume: 0.1 });
        this.bruit(0, 0.08, { volume: 0.08, de: 3000, a: 800 });
    }

    emballage() {
        if (!this.pret()) return;
        this.bruit(0, 0.12, { volume: 0.2, de: 5000, a: 1500 });
        this.note(330, 0, 0.12, { type: "square", volume: 0.08, glisse: 260 });
    }
    pouf() {
        if (!this.pret()) return;
        this.bruit(0, 0.35, { volume: 0.4, de: 900, a: 150 });
        this.note(220, 0, 0.3, { volume: 0.15, glisse: 110 });
    }
    charbon() {
        if (!this.pret()) return;
        this.note(392, 0, 0.18, { type: "square", volume: 0.1 });
        this.note(330, 0.18, 0.18, { type: "square", volume: 0.1 });
        this.note(262, 0.36, 0.32, { type: "square", volume: 0.1, glisse: 220 });
    }
    bonus() {
        if (!this.pret()) return;
        this.arpege([784, 988, 1175, 1568], 0.06, 0.18, { type: "triangle", volume: 0.25 });
        this.note(2093, 0.24, 0.25, { volume: 0.12 });
    }
    perdre() {
        if (!this.pret()) return;
        this.note(523, 0, 0.22, { volume: 0.25 });
        this.note(440, 0.15, 0.22, { volume: 0.25 });
        this.note(349, 0.3, 0.45, { volume: 0.25, glisse: 262 });
    }
    hihi() {
        if (!this.pret()) return;
        this.note(1200, 0, 0.08, { type: "square", volume: 0.06, glisse: 1600 });
        this.note(1300, 0.11, 0.08, { type: "square", volume: 0.06, glisse: 1750 });
    }
    grrr() {
        if (!this.pret()) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(110, t);
        osc.frequency.linearRampToValueAtTime(80, t + 0.5);
        const filtre = this.ctx.createBiquadFilter();
        filtre.type = "lowpass";
        filtre.frequency.value = 700;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.25, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
        const tremblement = this.ctx.createOscillator();
        tremblement.frequency.value = 22;
        const profondeur = this.ctx.createGain();
        profondeur.gain.value = 0.1;
        tremblement.connect(profondeur).connect(gain.gain);
        osc.connect(filtre).connect(gain).connect(this.sortie);
        osc.start(t);
        tremblement.start(t);
        osc.stop(t + 0.6);
        tremblement.stop(t + 0.6);
    }
    aie() {
        if (!this.pret()) return;
        this.note(900, 0, 0.16, { type: "square", volume: 0.08, glisse: 500 });
    }
    calme() {
        if (!this.pret()) return;
        this.arpege([659, 784, 1047], 0.08, 0.22, { type: "triangle", volume: 0.25 });
    }
    ptou() {
        if (!this.pret()) return;
        this.bruit(0, 0.08, { volume: 0.18, de: 2000, a: 500 });
        this.note(300, 0, 0.09, { volume: 0.15, glisse: 150 });
    }

    blip() {
        if (!this.pret()) return;
        this.note(620 + Math.random() * 160, 0, 0.045, { type: "triangle", volume: 0.06 });
    }
    etoile(rang) {
        if (!this.pret()) return;
        const f = [1047, 1319, 1568][rang] || 1568;
        this.note(f, 0, 0.35, { volume: 0.3 });
        this.note(f * 2, 0, 0.2, { type: "triangle", volume: 0.08 });
    }
    niveau() {
        if (!this.pret()) return;
        this.arpege([523, 659, 784, 1047], 0.12, 0.25, { type: "triangle", volume: 0.25 });
        [523, 659, 784].forEach((f) => this.note(f, 0.5, 0.6, { type: "triangle", volume: 0.15 }));
    }
    victoire() {
        if (!this.pret()) return;
        this.arpege([523, 659, 784, 1047, 784, 1047], 0.12, 0.25, { type: "triangle", volume: 0.25 });
        [523, 659, 784, 1047].forEach((f) => this.note(f, 0.75, 1.1, { type: "triangle", volume: 0.13 }));
        [0.8, 0.95, 1.1, 1.25].forEach((d) => this.grelot(d));
    }
}
class CasseNoelScene extends Phaser.Scene {
    constructor() {
        super({
            key: "casse-noel",
            physics: { default: "arcade", arcade: { gravity: { x: 0, y: 0 }, debug: false } },
        });
    }

    init(donnees = {}) {
        this.donnees = donnees;
        this.retour = donnees.retour || null;
        this.noms = donnees.noms && donnees.noms.length ? donnees.noms : NOMS_PAR_DEFAUT;
        this.viesDepart = Math.min(donnees.vies ?? 3, VIES_MAX);
        this.histoire = donnees.histoire !== false;
        this.introVue = donnees.introVue === true;
        this.avecMenu = donnees.menu !== false;
        this.fichierMusique = donnees.musique === false ? null : (donnees.musique || MUSIQUE_FICHIER);
    }
    create() {
        const { width: W, height: H } = this.scale;
        this.W = W;
        this.H = H;
        this.k = Math.min(W / 800, H / 450);
        this.etat = "histoire";
        this.niveau = 1;
        this.ouverts = 0;
        this.indexNom = 0;
        this.vies = this.viesDepart;
        this.gagne = false;
        this.ralenti = false;
        this.dialogue = null;
        this.fond = null;
        this.minuteurTaille = null;
        this.minuteurFlocon = null;
        this.etoiles = [];
        this.chrono = 0;
        this.enPause = false;
        this.panneau = null;
        this.menuObjets = null;
        this.time.paused = false;
        this.tweens.resumeAll();
        this.volumes = lireVolumes();
        this.reglage = null;
        this.boutonSonPanneau = null;
        this.sons = new SonsNoel(this, this.volumes.effets);
        this.creerDecor();
        this.creerTexturesPerso();
        this.creerTextureCharbon();
        this.creerTexturesEtoiles();
        this.creerJoueur();
        this.creerHud();
        this.creerCommandes();
        this.construireNiveau();
        this.programmerLutin();
        this.preparerMusique();
        if (this.avecMenu) this.afficherMenu();
        else this.commencer();
    }
    commencer() {
        if (this.menuObjets) {
            this.menuObjets.forEach((o) => {
                this.tweens.killTweensOf(o);
                o.destroy();
            });
            this.menuObjets = null;
        }
        if (this.histoire && !this.introVue) {
            this.raconter(HISTOIRE_DEBUT, () => this.preparerBoule(true));
        } else {
            this.preparerBoule(true);
        }
        this.majCurseur();
    }
    creerDecor() {
        const { W, H, k } = this;
        this.clesDecor = {
            salon: textureCanvas(this, `noel-decor-salon-${W}x${H}`, W, H, (ctx) => this.dessinerSalon(ctx)),
            sapin: textureCanvas(this, `noel-decor-sapin-${W}x${H}`, W, H, (ctx) => this.dessinerSapin(ctx)),
            toit: textureCanvas(this, `noel-decor-toit-${W}x${H}`, W, H, (ctx) => this.dessinerToit(ctx)),
        };

        const tEtincelle = Math.round(10 * k);
        this.cleEtincelle = textureCanvas(this, `noel-etincelle-${tEtincelle}`, tEtincelle, tEtincelle,
            (ctx, w) => halo(ctx, w, "rgba(255, 255, 255, 1)"));
        const cw = Math.max(3, Math.round(7 * k)), ch = Math.max(2, Math.round(4 * k));
        this.cleConfetti = textureCanvas(this, `noel-confetti-${cw}x${ch}`, cw, ch, (ctx, w, h) => {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, w, h);
        });

        this.braises = this.add.particles(0, H + 4, this.cleEtincelle, {
            x: { min: 0, max: W },
            speedY: { min: -70 * k, max: -25 * k },
            speedX: { min: -12 * k, max: 12 * k },
            lifespan: { min: 2500, max: 4500 },
            scale: { start: 0.6, end: 0 },
            alpha: { start: 0.8, end: 0 },
            tint: [0xffb347, 0xff7a2f, 0xffd166],
            blendMode: "ADD",
            frequency: 120,
        }).setDepth(1);
        this.neige = this.add.particles(0, -10, this.cleEtincelle, {
            x: { min: 0, max: W },
            speedY: { min: 25 * k, max: 60 * k },
            speedX: { min: -15 * k, max: 15 * k },
            lifespan: 12000,
            scale: { min: 0.25, max: 0.6 },
            alpha: { min: 0.5, max: 0.9 },
            frequency: 70,
            emitting: false,
        }).setDepth(1);
        this.creerGuirlande();
    }
    dessinerMur(ctx, haut, bas) {
        const { W, H, k } = this;
        const mur = ctx.createLinearGradient(0, 0, 0, H);
        mur.addColorStop(0, haut);
        mur.addColorStop(1, bas);
        ctx.fillStyle = mur;
        ctx.fillRect(0, 0, W, H);
        const pas = 48 * k;
        ctx.fillStyle = "rgba(255, 220, 180, 0.035)";
        for (let x = 0; x < W; x += pas) ctx.fillRect(x, 0, pas * 0.38, H);
        ctx.fillStyle = "rgba(244, 201, 93, 0.08)";
        for (let y = pas; y < H; y += pas) {
            for (let x = pas * 0.69; x < W; x += pas) {
                const d = 3 * k;
                ctx.beginPath();
                ctx.moveTo(x, y - d);
                ctx.lineTo(x + d, y);
                ctx.lineTo(x, y + d);
                ctx.lineTo(x - d, y);
                ctx.fill();
            }
        }
    }
    finirDecor(ctx, lueur, voile) {
        const { W, H, k } = this;
        if (lueur) {
            const feu = ctx.createRadialGradient(W / 2, H + 60 * k, 10, W / 2, H + 60 * k, H);
            feu.addColorStop(0, `rgba(255, 140, 50, ${lueur})`);
            feu.addColorStop(0.5, "rgba(200, 70, 30, 0.12)");
            feu.addColorStop(1, "rgba(0, 0, 0, 0)");
            ctx.fillStyle = feu;
            ctx.fillRect(0, 0, W, H);
        }
        ctx.fillStyle = `rgba(8, 3, 6, ${voile})`;
        ctx.fillRect(0, 0, W, H);
        const coins = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.75);
        coins.addColorStop(0, "rgba(0, 0, 0, 0)");
        coins.addColorStop(1, "rgba(0, 0, 0, 0.55)");
        ctx.fillStyle = coins;
        ctx.fillRect(0, 0, W, H);
    }
    dessinerSalon(ctx) {
        const { W, H, k } = this;
        this.dessinerMur(ctx, "#2a0d17", "#13060b");
        const fenetre = (x, y, w, h) => {
            ctx.fillStyle = "#3a1f14";
            ctx.fillRect(x - 7 * k, y - 7 * k, w + 14 * k, h + 14 * k);
            const ciel = ctx.createLinearGradient(0, y, 0, y + h);
            ciel.addColorStop(0, "#0b1530");
            ciel.addColorStop(1, "#22386b");
            ctx.fillStyle = ciel;
            ctx.fillRect(x, y, w, h);
            for (let i = 0; i < 40; i++) {
                ctx.fillStyle = `rgba(255, 255, 255, ${0.4 + Math.random() * 0.5})`;
                ctx.beginPath();
                ctx.arc(x + Math.random() * w, y + Math.random() * h, (0.8 + Math.random()) * k, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.fillStyle = "#e9f1ff";
            ctx.beginPath();
            ctx.moveTo(x, y + h);
            ctx.quadraticCurveTo(x + w * 0.3, y + h - 16 * k, x + w * 0.6, y + h - 6 * k);
            ctx.quadraticCurveTo(x + w * 0.85, y + h - 13 * k, x + w, y + h - 4 * k);
            ctx.lineTo(x + w, y + h);
            ctx.fill();
            ctx.fillStyle = "#3a1f14";
            ctx.fillRect(x + w / 2 - 3 * k, y, 6 * k, h);
            ctx.fillRect(x, y + h * 0.45 - 3 * k, w, 6 * k);
            ctx.fillStyle = "#e9f1ff";
            ctx.fillRect(x - 10 * k, y + h + 5 * k, w + 20 * k, 5 * k);
        };
        fenetre(W * 0.05, H * 0.42, W * 0.14, H * 0.32);
        fenetre(W * 0.81, H * 0.42, W * 0.14, H * 0.32);
        const fx = W * 0.34, fw = W * 0.32, fy = H * 0.79;
        ctx.fillStyle = "#4a2219";
        ctx.fillRect(fx, fy, fw, H - fy);
        ctx.strokeStyle = "rgba(0, 0, 0, 0.3)";
        ctx.lineWidth = 1;
        const rang = 12 * k;
        for (let y = fy, r = 0; y < H; y += rang, r++) {
            ctx.beginPath();
            ctx.moveTo(fx, y);
            ctx.lineTo(fx + fw, y);
            for (let x = fx + (r % 2 ? rang : 0); x < fx + fw; x += rang * 2) {
                ctx.moveTo(x, y);
                ctx.lineTo(x, y + rang);
            }
            ctx.stroke();
        }
        const ox = fx + fw * 0.2, ow = fw * 0.6, oy = fy + 26 * k;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(ox, H);
        ctx.lineTo(ox, oy + ow * 0.2);
        ctx.quadraticCurveTo(ox + ow / 2, oy - ow * 0.12, ox + ow, oy + ow * 0.2);
        ctx.lineTo(ox + ow, H);
        ctx.closePath();
        ctx.fillStyle = "#0c0403";
        ctx.fill();
        ctx.clip();
        const feu = ctx.createRadialGradient(ox + ow / 2, H, 4, ox + ow / 2, H, ow * 0.6);
        feu.addColorStop(0, "rgba(255, 210, 100, 0.95)");
        feu.addColorStop(0.4, "rgba(255, 110, 40, 0.6)");
        feu.addColorStop(1, "rgba(120, 20, 10, 0)");
        ctx.fillStyle = feu;
        ctx.fillRect(ox, oy - ow * 0.2, ow, H);
        ctx.restore();
        ctx.fillStyle = "#2e140c";
        ctx.fillRect(fx - 12 * k, fy - 8 * k, fw + 24 * k, 12 * k);
        ["#c62f3a", "#1f7a4d", "#c62f3a"].forEach((couleur, i) => {
            const x = fx + fw * (0.22 + i * 0.28), y = fy + 4 * k;
            ctx.fillStyle = couleur;
            ctx.fillRect(x - 7 * k, y + 6 * k, 14 * k, 18 * k);
            ctx.beginPath();
            ctx.ellipse(x + 3 * k, y + 24 * k, 10 * k, 6 * k, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#fbf6ea";
            ctx.fillRect(x - 8 * k, y, 16 * k, 7 * k);
        });
        this.finirDecor(ctx, 0.45, 0.12);
    }
    dessinerSapin(ctx) {
        const { W, H, k } = this;
        this.dessinerMur(ctx, "#0f2a1f", "#06120c");
        const cx = W / 2, haut = H * 0.1, bas = H * 0.86, demi = W * 0.27;
        const hauteur = bas - haut;
        for (let i = 3; i >= 0; i--) {
            const yHaut = haut + i * hauteur * 0.2;
            const yBas = yHaut + hauteur * 0.4;
            const hw = demi * (0.4 + i * 0.2);
            const g = ctx.createLinearGradient(cx - hw, 0, cx + hw, 0);
            g.addColorStop(0, "#123a26");
            g.addColorStop(0.5, "#1f5c3a");
            g.addColorStop(1, "#123a26");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(cx, yHaut);
            ctx.lineTo(cx + hw, yBas);
            ctx.quadraticCurveTo(cx, yBas + 14 * k, cx - hw, yBas);
            ctx.closePath();
            ctx.fill();
        }
        ctx.fillStyle = "#4a2a1a";
        ctx.fillRect(cx - 18 * k, bas, 36 * k, H - bas);
        const dansLeSapin = () => {
            const y = haut + 25 * k + Math.random() * (hauteur - 30 * k);
            const largeur = demi * ((y - haut) / hauteur) * 0.85;
            return [cx + (Math.random() * 2 - 1) * largeur, y];
        };
        const couleursLumieres = ["255, 75, 75", "255, 209, 102", "94, 224, 138", "108, 196, 255"];
        for (let i = 0; i < 70; i++) {
            const [x, y] = dansLeSapin();
            const c = couleursLumieres[i % couleursLumieres.length];
            const lueur = ctx.createRadialGradient(x, y, 0, x, y, 7 * k);
            lueur.addColorStop(0, `rgba(${c}, 0.9)`);
            lueur.addColorStop(1, `rgba(${c}, 0)`);
            ctx.fillStyle = lueur;
            ctx.fillRect(x - 7 * k, y - 7 * k, 14 * k, 14 * k);
        }
        for (let i = 0; i < 16; i++) {
            const [x, y] = dansLeSapin();
            ctx.fillStyle = ["#c62f3a", "#f4c95d", "#6cc4ff"][i % 3];
            ctx.beginPath();
            ctx.arc(x, y, 5 * k, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
            ctx.beginPath();
            ctx.arc(x - 1.6 * k, y - 1.6 * k, 1.4 * k, 0, Math.PI * 2);
            ctx.fill();
        }
        const lueurEtoile = ctx.createRadialGradient(cx, haut, 0, cx, haut, 50 * k);
        lueurEtoile.addColorStop(0, "rgba(255, 220, 120, 0.6)");
        lueurEtoile.addColorStop(1, "rgba(255, 220, 120, 0)");
        ctx.fillStyle = lueurEtoile;
        ctx.fillRect(cx - 50 * k, haut - 50 * k, 100 * k, 100 * k);
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
            const r = (i % 2 ? 7 : 18) * k;
            const a = -Math.PI / 2 + (i * Math.PI) / 5;
            ctx[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * r, haut + Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fillStyle = "#f4c95d";
        ctx.fill();
        [[-150, "#c62f3a"], [-95, "#f4c95d"], [70, "#1f7a4d"], [125, "#c62f3a"]].forEach(([dx, couleur]) => {
            const x = cx + dx * k, w = 42 * k, h = 30 * k, y = H - h - 4 * k;
            ctx.fillStyle = couleur;
            ctx.fillRect(x, y, w, h);
            ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
            ctx.fillRect(x + w / 2 - 3 * k, y, 6 * k, h);
        });
        this.finirDecor(ctx, 0.3, 0.3);
    }
    dessinerToit(ctx) {
        const { W, H, k } = this;
        const ciel = ctx.createLinearGradient(0, 0, 0, H);
        ciel.addColorStop(0, "#070d22");
        ciel.addColorStop(0.6, "#16244a");
        ciel.addColorStop(1, "#26386a");
        ctx.fillStyle = ciel;
        ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 140; i++) {
            ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + Math.random() * 0.6})`;
            ctx.beginPath();
            ctx.arc(Math.random() * W, Math.random() * H * 0.75, (0.5 + Math.random()) * k, 0, Math.PI * 2);
            ctx.fill();
        }
        const lx = W * 0.1, ly = H * 0.5;
        const lueur = ctx.createRadialGradient(lx, ly, 0, lx, ly, 100 * k);
        lueur.addColorStop(0, "rgba(246, 239, 224, 0.3)");
        lueur.addColorStop(1, "rgba(246, 239, 224, 0)");
        ctx.fillStyle = lueur;
        ctx.fillRect(lx - 100 * k, ly - 100 * k, 200 * k, 200 * k);
        ctx.fillStyle = "#f6efe0";
        ctx.beginPath();
        ctx.arc(lx, ly, 32 * k, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(0, 0, 0, 0.07)";
        [[-10, -6, 7], [9, 8, 5], [6, -14, 4]].forEach(([dx, dy, r]) => {
            ctx.beginPath();
            ctx.arc(lx + dx * k, ly + dy * k, r * k, 0, Math.PI * 2);
            ctx.fill();
        });
        const sol = H * 0.93;
        for (let x = -20 * k; x < W;) {
            const w = (90 + Math.random() * 60) * k;
            const h = H * (0.14 + Math.random() * 0.14);
            const toit = 34 * k;
            ctx.fillStyle = "#0d1430";
            ctx.fillRect(x + w * 0.65, sol - h - toit - 14 * k, 14 * k, 30 * k);
            ctx.fillRect(x, sol - h, w, h);
            ctx.beginPath();
            ctx.moveTo(x - 6 * k, sol - h);
            ctx.lineTo(x + w / 2, sol - h - toit);
            ctx.lineTo(x + w + 6 * k, sol - h);
            ctx.fill();
            ctx.strokeStyle = "#dfe9ff";
            ctx.lineWidth = 4 * k;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(x - 6 * k, sol - h);
            ctx.lineTo(x + w / 2, sol - h - toit);
            ctx.lineTo(x + w + 6 * k, sol - h);
            ctx.stroke();
            ctx.fillStyle = "rgba(255, 209, 102, 0.85)";
            for (let f = 0; f < 2; f++) {
                if (Math.random() < 0.75) {
                    ctx.fillRect(x + w * (0.2 + f * 0.45), sol - h + h * 0.3, 14 * k, 16 * k);
                }
            }
            x += w + (10 + Math.random() * 30) * k;
        }
        const hx = W * 0.88, hy = H * 0.84;
        [["#c62f3a", -26], ["#f4c95d", -6], ["#1f7a4d", 14]].forEach(([couleur, dx]) => {
            ctx.fillStyle = couleur;
            ctx.fillRect(hx + dx * k, hy - 62 * k, 20 * k, 24 * k);
        });
        const sac = ctx.createLinearGradient(hx - 55 * k, 0, hx + 55 * k, 0);
        sac.addColorStop(0, "#7a1520");
        sac.addColorStop(0.5, "#c62f3a");
        sac.addColorStop(1, "#7a1520");
        ctx.fillStyle = sac;
        ctx.beginPath();
        ctx.moveTo(hx - 50 * k, hy + 40 * k);
        ctx.quadraticCurveTo(hx - 64 * k, hy - 20 * k, hx - 28 * k, hy - 42 * k);
        ctx.lineTo(hx + 28 * k, hy - 42 * k);
        ctx.quadraticCurveTo(hx + 64 * k, hy - 20 * k, hx + 50 * k, hy + 40 * k);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#f4c95d";
        ctx.lineWidth = 4 * k;
        ctx.beginPath();
        ctx.moveTo(hx - 30 * k, hy - 34 * k);
        ctx.quadraticCurveTo(hx, hy - 28 * k, hx + 30 * k, hy - 34 * k);
        ctx.stroke();
        ctx.fillStyle = "#e9f1ff";
        ctx.beginPath();
        ctx.moveTo(0, H);
        ctx.lineTo(0, sol + 4 * k);
        for (let x = 0; x <= W; x += 40 * k) ctx.quadraticCurveTo(x + 20 * k, sol - 6 * k, x + 40 * k, sol + 4 * k);
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();
        this.finirDecor(ctx, 0, 0.18);
    }
    majDecor() {
        const def = NIVEAUX[this.niveau - 1];
        const cle = this.clesDecor[def.decor];
        if (!this.fond) {
            this.fond = this.add.image(0, 0, cle).setOrigin(0).setDepth(0);
        } else if (this.fond.texture.key !== cle) {
            const ancien = this.fond;
            const nouveau = this.add.image(0, 0, cle).setOrigin(0).setDepth(0.5).setAlpha(0);
            this.fond = nouveau;
            this.tweens.add({
                targets: nouveau, alpha: 1, duration: 700,
                onComplete: () => { ancien.destroy(); nouveau.setDepth(0); },
            });
        }
        if (def.decor === "toit") {
            this.braises.stop();
            this.neige.start();
        } else {
            this.neige.stop();
            this.braises.start();
        }
    }
    creerGuirlande() {
        const { W, k } = this;
        const espacement = W / 5;
        const creux = 14 * k;
        const hauteur = Math.round(40 * k);
        const yCorde = (x) => {
            const t = (((x % espacement) + espacement) % espacement) / espacement;
            return 5 * k + 4 * creux * t * (1 - t);
        };
        const cle = textureCanvas(this, `noel-guirlande-${W}x${hauteur}`, W, hauteur, (ctx) => {
            ctx.strokeStyle = "#173d27";
            ctx.lineWidth = 7 * k;
            ctx.lineCap = "round";
            ctx.beginPath();
            for (let x = 0; x <= W; x += 2) ctx[x === 0 ? "moveTo" : "lineTo"](x, yCorde(x));
            ctx.stroke();
            const verts = ["#2f6b43", "#3f8a55", "#24563a", "#4c9a62"];
            ctx.lineWidth = 1.4 * k;
            for (let x = 0; x <= W; x += 2.5 * k) {
                for (let n = 0; n < 3; n++) {
                    const a = Math.random() * Math.PI * 2;
                    const l = (4 + Math.random() * 4) * k;
                    const y = yCorde(x);
                    ctx.strokeStyle = verts[(Math.random() * verts.length) | 0];
                    ctx.beginPath();
                    ctx.moveTo(x, y);
                    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
                    ctx.stroke();
                }
            }
            for (let x = 0; x <= W + 1; x += espacement) {
                ctx.fillStyle = "#c62f3a";
                for (const s of [-1, 1]) {
                    ctx.beginPath();
                    ctx.ellipse(x + s * 7 * k, 6 * k, 7 * k, 4.5 * k, s * 0.4, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.fillStyle = "#9e1f2a";
                ctx.beginPath();
                ctx.arc(x, 6 * k, 3.5 * k, 0, Math.PI * 2);
                ctx.fill();
            }
        });
        this.add.image(0, 0, cle).setOrigin(0).setDepth(2);
        const aw = Math.round(8 * k), ah = Math.round(12 * k);
        const cleAmpoule = textureCanvas(this, `noel-ampoule-${aw}x${ah}`, aw, ah, (ctx, w, h) => {
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.ellipse(w / 2, h * 0.62, w / 2, h * 0.38, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#6b6b6b";
            ctx.fillRect(w * 0.25, 0, w * 0.5, h * 0.28);
        });
        const th = Math.round(40 * k);
        const cleHalo = textureCanvas(this, `noel-halo-${th}`, th, th,
            (ctx, w) => halo(ctx, w, "rgba(255, 255, 255, 0.9)"));
        let i = 0;
        for (let x = 18 * k; x < W; x += 32 * k, i++) {
            const y = yCorde(x) + 3 * k;
            const teinte = COULEURS_AMPOULES[i % COULEURS_AMPOULES.length];
            const lueur = this.add.image(x, y + ah * 0.6, cleHalo)
                .setTint(teinte).setBlendMode("ADD").setAlpha(0.55).setDepth(2);
            const ampoule = this.add.image(x, y, cleAmpoule)
                .setOrigin(0.5, 0).setTint(teinte).setAngle(Phaser.Math.Between(-12, 12)).setDepth(2);
            this.tweens.add({
                targets: [lueur, ampoule],
                alpha: { from: 1, to: 0.3 },
                duration: Phaser.Math.Between(600, 1400),
                delay: Phaser.Math.Between(0, 1200),
                yoyo: true,
                repeat: -1,
                ease: "Sine.easeInOut",
            });
        }
    }
    creerTexturesPerso() {
        const { k } = this;
        const lw = Math.round(45 * k), lh = Math.round(60 * k);
        this.cleLutin = textureCanvas(this, `noel-lutin-v2-${lw}x${lh}`, lw, lh, (ctx, w) => dessinerLutin(ctx, w));
        const pw = Math.round(108 * k), ph = Math.round(144 * k);
        this.cleCorpsPortrait = textureCanvas(this, `noel-lutin-v3-corps-${pw}x${ph}`, pw, ph,
            (ctx, w) => dessinerLutin(ctx, w, { partie: "corps" }));
        this.clesPortrait = {
            normal: textureCanvas(this, `noel-lutin-v3-tete-${pw}x${ph}`, pw, ph,
                (ctx, w) => dessinerLutin(ctx, w, { partie: "tete" })),
            yeux: textureCanvas(this, `noel-lutin-v3-tete-yeux-${pw}x${ph}`, pw, ph,
                (ctx, w) => dessinerLutin(ctx, w, { partie: "tete", yeuxFermes: true })),
            bouche: textureCanvas(this, `noel-lutin-v3-tete-bouche-${pw}x${ph}`, pw, ph,
                (ctx, w) => dessinerLutin(ctx, w, { partie: "tete", boucheFermee: true })),
        };
        const t = Math.round(34 * k);
        const c = t / 2;
        this.clesBonus = {
            etoile: textureCanvas(this, `noel-bonus-etoile-${t}`, t, t, (ctx) => {
                halo(ctx, t, "rgba(255, 215, 110, 0.55)");
                ctx.beginPath();
                for (let i = 0; i < 10; i++) {
                    const r = i % 2 ? t * 0.16 : t * 0.36;
                    const a = -Math.PI / 2 + (i * Math.PI) / 5;
                    ctx[i ? "lineTo" : "moveTo"](c + Math.cos(a) * r, c + Math.sin(a) * r);
                }
                ctx.closePath();
                ctx.fillStyle = "#f4c95d";
                ctx.fill();
                ctx.strokeStyle = "#b8862a";
                ctx.lineWidth = Math.max(1, 1.5 * k);
                ctx.stroke();
            }),
            flocon: textureCanvas(this, `noel-bonus-flocon-${t}`, t, t, (ctx) => {
                halo(ctx, t, "rgba(160, 216, 255, 0.55)");
                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = Math.max(1.5, 2 * k);
                ctx.lineCap = "round";
                const r = t * 0.34;
                for (let i = 0; i < 6; i++) {
                    const a = (i * Math.PI) / 3;
                    const dx = Math.cos(a), dy = Math.sin(a);
                    ctx.beginPath();
                    ctx.moveTo(c, c);
                    ctx.lineTo(c + dx * r, c + dy * r);
                    const bx = c + dx * r * 0.6, by = c + dy * r * 0.6, b = r * 0.3;
                    for (const s of [-1, 1]) {
                        const a2 = a + s * 0.7;
                        ctx.moveTo(bx, by);
                        ctx.lineTo(bx + Math.cos(a2) * b, by + Math.sin(a2) * b);
                    }
                    ctx.stroke();
                }
            }),
            coeur: textureCanvas(this, `noel-bonus-coeur-${t}`, t, t, (ctx) => {
                halo(ctx, t, "rgba(255, 140, 150, 0.55)");
                const s = t * 0.3;
                ctx.beginPath();
                ctx.moveTo(c, c + s * 0.9);
                ctx.bezierCurveTo(c - s * 1.6, c - s * 0.2, c - s * 0.6, c - s * 1.3, c, c - s * 0.45);
                ctx.bezierCurveTo(c + s * 0.6, c - s * 1.3, c + s * 1.6, c - s * 0.2, c, c + s * 0.9);
                ctx.fillStyle = "#ff4b5c";
                ctx.fill();
                ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
                ctx.beginPath();
                ctx.ellipse(c - s * 0.55, c - s * 0.4, s * 0.22, s * 0.14, -0.6, 0, Math.PI * 2);
                ctx.fill();
            }),
        };
    }
    creerTexturesEtoiles() {
        const t = Math.round(48 * this.k), c = t / 2;
        const chemin = (ctx) => {
            ctx.beginPath();
            for (let i = 0; i < 10; i++) {
                const r = i % 2 ? t * 0.2 : t * 0.46;
                const a = -Math.PI / 2 + (i * Math.PI) / 5;
                ctx[i ? "lineTo" : "moveTo"](c + Math.cos(a) * r, c + 2 + Math.sin(a) * r);
            }
            ctx.closePath();
        };
        this.cleEtoilePleine = textureCanvas(this, `noel-etoile-pleine-${t}`, t, t, (ctx) => {
            chemin(ctx);
            const or = ctx.createLinearGradient(0, 0, 0, t);
            or.addColorStop(0, "#ffe7a0");
            or.addColorStop(1, "#e0a63a");
            ctx.fillStyle = or;
            ctx.fill();
            ctx.strokeStyle = "#9c6b1e";
            ctx.lineWidth = Math.max(1.5, t * 0.05);
            ctx.lineJoin = "round";
            ctx.stroke();
        });
        this.cleEtoileVide = textureCanvas(this, `noel-etoile-vide-${t}`, t, t, (ctx) => {
            chemin(ctx);
            ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
            ctx.fill();
            ctx.strokeStyle = "rgba(244, 201, 93, 0.55)";
            ctx.lineWidth = Math.max(1.5, t * 0.05);
            ctx.lineJoin = "round";
            ctx.stroke();
        });
    }
    creerTextureCharbon() {
        const k = this.k;
        const t = Math.round(30 * k), c = t / 2;
        this.clesBonus.charbon = textureCanvas(this, `noel-charbon-${t}`, t, t, (ctx) => {
            halo(ctx, t, "rgba(210, 210, 225, 0.55)");
            const points = [[-0.36, -0.1], [-0.18, -0.36], [0.16, -0.32], [0.38, -0.06],
                [0.3, 0.28], [-0.04, 0.38], [-0.32, 0.24]];
            ctx.beginPath();
            points.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](c + x * t, c + y * t));
            ctx.closePath();
            ctx.fillStyle = "#26262b";
            ctx.fill();
            ctx.strokeStyle = "#0e0e10";
            ctx.lineWidth = Math.max(1, 1.2 * k);
            ctx.stroke();
            ctx.fillStyle = "#4a4a54";
            ctx.beginPath();
            ctx.moveTo(c - 0.18 * t, c - 0.36 * t);
            ctx.lineTo(c + 0.16 * t, c - 0.32 * t);
            ctx.lineTo(c + 0.02 * t, c - 0.06 * t);
            ctx.lineTo(c - 0.22 * t, c - 0.1 * t);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
            ctx.fillRect(c - 0.08 * t, c - 0.24 * t, 2 * k, 2 * k);
            ctx.fillRect(c + 0.16 * t, c + 0.1 * t, 1.5 * k, 1.5 * k);
        });
    }
    construireNiveau() {
        const { W, k } = this;
        const def = NIVEAUX[this.niveau - 1];
        const colonnes = Math.max(...def.grille.map((l) => l.length));
        const marge = 40 * k, ecart = 12 * k;
        const w = Math.floor((W - 2 * marge - (colonnes - 1) * ecart) / colonnes);
        const h = Math.round(38 * k);
        const xRuban = Math.round(w * 0.76);
        const largeurEtiquette = xRuban - 26 * k;
        const cles = PAPIERS.map((c, n) =>
            textureCanvas(this, `noel-cadeau-${n}-${w}x${h}`, w, h, (ctx) =>
                this.dessinerCadeau(ctx, w, h, c, xRuban, largeurEtiquette)));
        const cleGros = textureCanvas(this, `noel-cadeau-gros-${w}x${h}`, w, h, (ctx) =>
            this.dessinerCadeau(ctx, w, h, PAPIER_GROS, w / 2, 0));
        this.cleGrignotin = textureCanvas(this, `noel-grignotin-${w}x${h}`, w, h, (ctx) =>
            this.dessinerGrignotin(ctx, w, h));
        this.largeurCadeau = w;
        this.margeCadeaux = marge;
        this.yGrignotin = 74 * k + def.grille.length * (h + ecart) + h / 2 + 6 * k;
        this.grignotins = [];
        this.majDecor();
        this.cadeaux.clear(true, true);
        this.ouvertsNiveau = 0;
        this.boulesPerduesNiveau = 0;
        this.totalNiveau = 0;
        this.vitesse = (290 + 25 * (this.niveau - 1)) * k;
        def.grille.forEach((texteLigne, ligne) => {
            [...texteLigne].forEach((car, col) => {
                if (car === ".") return;
                const x = marge + col * (w + ecart) + w / 2;
                const y = 74 * k + ligne * (h + ecart) + h / 2;
                const couleur = (col + ligne * 2) % PAPIERS.length;
                const gros = car === "G";
                const cadeau = this.cadeaux.create(x, y, gros ? cleGros : cles[couleur]).setDepth(3);
                cadeau.couleur = couleur;
                cadeau.cleDessous = cles[couleur];
                cadeau.solidite = gros ? 2 : 1;
                cadeau.piege = car === "p";
                if (car === "m") {
                    cadeau.grignotin = true;
                    cadeau.solidite = 3;
                    this.grignotins.push(cadeau);
                }
                cadeau.etiquette = this.add.text(x - w / 2 + 8 * k + largeurEtiquette / 2, y,
                    nomCourt(String(this.noms[this.indexNom++ % this.noms.length])), {
                        fontFamily: NOEL_POLICE,
                        fontSize: `${Math.round(11 * k)}px`,
                        color: "#3a1d14",
                        resolution: 2,
                    }).setOrigin(0.5).setDepth(4).setVisible(!gros);
                this.totalNiveau += 1;
                if (cadeau.piege) this.fairegigoter(cadeau);
                this.tweens.add({
                    targets: [cadeau, cadeau.etiquette],
                    y: { from: y - 18 * k, to: y },
                    alpha: { from: 0, to: 1 },
                    duration: 350,
                    delay: 80 + this.totalNiveau * 35,
                    ease: "Back.easeOut",
                });
            });
        });
        this.majHud();
    }
    dessinerGrignotin(ctx, w, h) {
        const k = this.k;
        rectArrondi(ctx, 1, 1, w - 2, h - 2, 4 * k);
        ctx.fillStyle = "#8e1b2c";
        ctx.fill();
        ctx.save();
        ctx.clip();
        ctx.fillStyle = "#a32638";
        const pas = 10 * k;
        for (let y = pas / 2, ligne = 0; y < h; y += pas, ligne++) {
            for (let x = (ligne % 2 ? pas : pas / 2); x < w; x += pas) {
                ctx.beginPath();
                ctx.arc(x, y, 1.6 * k, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        const bx = w * 0.14, bw = w * 0.72, by = h * 0.46, bh = h * 0.42;
        rectArrondi(ctx, bx, by, bw, bh, 5 * k);
        ctx.fillStyle = "#2a0508";
        ctx.fill();
        ctx.fillStyle = "#ff8fa3";
        ctx.beginPath();
        ctx.ellipse(w / 2, by + bh * 0.85, bw * 0.2, bh * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fbf6ea";
        const nb = 7, dent = bw / nb;
        for (let i = 0; i < nb; i++) {
            ctx.beginPath();
            ctx.moveTo(bx + i * dent, by);
            ctx.lineTo(bx + (i + 1) * dent, by);
            ctx.lineTo(bx + (i + 0.5) * dent, by + bh * 0.38);
            ctx.fill();
        }
        for (const i of [1.5, 4.5]) {
            ctx.beginPath();
            ctx.moveTo(bx + (i - 0.5) * dent, by + bh);
            ctx.lineTo(bx + (i + 0.5) * dent, by + bh);
            ctx.lineTo(bx + i * dent, by + bh * 0.62);
            ctx.fill();
        }
        const relief = ctx.createLinearGradient(0, 0, 0, h);
        relief.addColorStop(0, "rgba(255, 255, 255, 0.2)");
        relief.addColorStop(0.5, "rgba(255, 255, 255, 0)");
        relief.addColorStop(1, "rgba(0, 0, 0, 0.25)");
        ctx.fillStyle = relief;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
        const r = h * 0.15, ey = h * 0.24;
        for (const ex of [w * 0.38, w * 0.62]) {
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(ex, ey, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#1b0d0a";
            ctx.beginPath();
            ctx.arc(ex + (ex < w / 2 ? r * 0.25 : -r * 0.25), ey + r * 0.2, r * 0.5, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.strokeStyle = "#1b0d0a";
        ctx.lineWidth = Math.max(2, 2.4 * k);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(w * 0.38 - r * 1.2, ey - r * 1.5);
        ctx.lineTo(w * 0.38 + r * 0.9, ey - r * 0.8);
        ctx.moveTo(w * 0.62 + r * 1.2, ey - r * 1.5);
        ctx.lineTo(w * 0.62 - r * 0.9, ey - r * 0.8);
        ctx.stroke();
        rectArrondi(ctx, 1, 1, w - 2, h - 2, 4 * k);
        ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
        ctx.lineWidth = 1;
        ctx.stroke();
    }
    fairegigoter(cadeau) {
        const k = this.k;
        const evenement = this.time.addEvent({
            delay: Phaser.Math.Between(1300, 2100),
            loop: true,
            callback: () => {
                if (!cadeau.active || !cadeau.body || !cadeau.body.enable) {
                    evenement.remove();
                    return;
                }
                this.tweens.add({
                    targets: [cadeau, cadeau.etiquette],
                    x: `+=${3 * k}`,
                    duration: 45,
                    yoyo: true,
                    repeat: 3,
                });
            },
        });
    }
    dessinerCadeau(ctx, w, h, c, xRuban, largeurEtiquette) {
        const k = this.k;
        rectArrondi(ctx, 1, 1, w - 2, h - 2, 4 * k);
        ctx.fillStyle = c.papier;
        ctx.fill();
        ctx.save();
        ctx.clip();
        ctx.fillStyle = c.motif;
        const pas = 10 * k;
        for (let y = pas / 2, ligne = 0; y < h; y += pas, ligne++) {
            for (let x = (ligne % 2 ? pas : pas / 2); x < w; x += pas) {
                ctx.beginPath();
                ctx.arc(x, y, 1.6 * k, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.fillStyle = c.ruban;
        ctx.fillRect(xRuban - 5 * k, 0, 10 * k, h);
        ctx.fillRect(0, h / 2 - 4 * k, w, 8 * k);
        const relief = ctx.createLinearGradient(0, 0, 0, h);
        relief.addColorStop(0, "rgba(255, 255, 255, 0.22)");
        relief.addColorStop(0.5, "rgba(255, 255, 255, 0)");
        relief.addColorStop(1, "rgba(0, 0, 0, 0.25)");
        ctx.fillStyle = relief;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
        rectArrondi(ctx, 1, 1, w - 2, h - 2, 4 * k);
        ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
        ctx.lineWidth = 1;
        ctx.stroke();
        if (largeurEtiquette > 0) {
            ctx.fillStyle = c.ruban;
            ctx.strokeStyle = "rgba(0, 0, 0, 0.25)";
            for (const s of [-1, 1]) {
                ctx.beginPath();
                ctx.ellipse(xRuban + s * 7 * k, h / 2, 7 * k, 5 * k, s * 0.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            }
            ctx.beginPath();
            ctx.arc(xRuban, h / 2, 3.5 * k, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            const eh = 18 * k;
            rectArrondi(ctx, 8 * k, h / 2 - eh / 2, largeurEtiquette, eh, 3 * k);
            ctx.fillStyle = "#fbf6ea";
            ctx.fill();
            ctx.strokeStyle = "rgba(60, 30, 20, 0.35)";
            ctx.stroke();
        } else {
            ctx.beginPath();
            for (let i = 0; i < 10; i++) {
                const r = i % 2 ? h * 0.18 : h * 0.42;
                const a = -Math.PI / 2 + (i * Math.PI) / 5;
                ctx[i ? "lineTo" : "moveTo"](w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r);
            }
            ctx.closePath();
            ctx.fillStyle = "#ffe08a";
            ctx.fill();
            ctx.strokeStyle = "#b8862a";
            ctx.stroke();
        }
    }
    creerJoueur() {
        const { W, H, k } = this;
        const sw = Math.round(120 * k), sh = Math.round(16 * k);
        const cleSucre = textureCanvas(this, `noel-sucre-${sw}x${sh}`, sw, sh, (ctx, w, h) => {
            rectArrondi(ctx, 1, 1, w - 2, h - 2, (h - 2) / 2);
            ctx.save();
            ctx.clip();
            ctx.fillStyle = "#fbf6ea";
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = "#d32f3c";
            for (let x = -h; x < w + h; x += 16 * k) {
                ctx.beginPath();
                ctx.moveTo(x, h);
                ctx.lineTo(x + 7 * k, h);
                ctx.lineTo(x + 7 * k + h, 0);
                ctx.lineTo(x + h, 0);
                ctx.closePath();
                ctx.fill();
            }
            const relief = ctx.createLinearGradient(0, 0, 0, h);
            relief.addColorStop(0, "rgba(255, 255, 255, 0.55)");
            relief.addColorStop(0.45, "rgba(255, 255, 255, 0)");
            relief.addColorStop(1, "rgba(0, 0, 0, 0.25)");
            ctx.fillStyle = relief;
            ctx.fillRect(0, 0, w, h);
            ctx.restore();
            rectArrondi(ctx, 1, 1, w - 2, h - 2, (h - 2) / 2);
            ctx.strokeStyle = "rgba(90, 10, 20, 0.5)";
            ctx.lineWidth = 1;
            ctx.stroke();
        });
        this.sucre = this.physics.add.image(W / 2, H - 34 * k, cleSucre).setDepth(5);
        this.sucre.setImmovable(true).setCollideWorldBounds(true);
        this.rayon = Math.round(9 * k);
        const r = this.rayon;
        const bw = 2 * r + 6, bh = 2 * r + Math.round(10 * k);
        const cx = bw / 2, cy = bh - r - 2;
        this.cleBoule = textureCanvas(this, `noel-boule-${bw}x${bh}`, bw, bh, (ctx) => {
            ctx.strokeStyle = "#c9a24a";
            ctx.lineWidth = Math.max(1, 1.5 * k);
            ctx.beginPath();
            ctx.arc(cx, cy - r - 4 * k, 2.2 * k, 0, Math.PI * 2);
            ctx.stroke();
            const attache = ctx.createLinearGradient(cx - 3 * k, 0, cx + 3 * k, 0);
            attache.addColorStop(0, "#9c7a2c");
            attache.addColorStop(0.5, "#f4d58a");
            attache.addColorStop(1, "#9c7a2c");
            ctx.fillStyle = attache;
            ctx.fillRect(cx - 3 * k, cy - r - 2.5 * k, 6 * k, 4 * k);
            const verre = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, 1, cx, cy, r);
            verre.addColorStop(0, "#ff9a9a");
            verre.addColorStop(0.45, "#d42a36");
            verre.addColorStop(1, "#6e0d17");
            ctx.fillStyle = verre;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
            ctx.beginPath();
            ctx.ellipse(cx - r * 0.38, cy - r * 0.38, r * 0.28, r * 0.17, -0.7, 0, Math.PI * 2);
            ctx.fill();
        });
        this.decalageBoule = cy - bh / 2;
        this.boule = this.physics.add.image(W / 2, H / 2, this.cleBoule).setDepth(5).setVisible(false);
        this.boule.body.setCircle(r, cx - r, cy - r);
        this.boule.setCollideWorldBounds(true).setBounce(1);
        this.trainee = this.add.particles(0, 0, this.cleEtincelle, {
            follow: this.boule,
            lifespan: 350,
            scale: { start: 0.7, end: 0 },
            alpha: { start: 0.6, end: 0 },
            tint: [0xffd166, 0xffffff],
            blendMode: "ADD",
            frequency: 30,
            emitting: false,
        }).setDepth(4);
        this.physics.world.setBounds(0, 22 * k, W, H);
        this.physics.world.setBoundsCollision(true, true, true, false);
        this.cadeaux = this.physics.add.staticGroup();
        this.bonus = this.physics.add.group();
        this.lutins = this.physics.add.group();
        this.physics.add.collider(this.boule, this.sucre, this.toucherSucre, null, this);
        this.physics.add.collider(this.boule, this.cadeaux, this.toucherCadeau, null, this);
        this.physics.add.overlap(this.sucre, this.bonus, (sucre, bonus) => this.attraperBonus(bonus));
        this.physics.add.overlap(this.boule, this.lutins, (boule, lutin) => this.toucherLutin(lutin));
    }

    creerHud() {
        const { W, H, k } = this;
        this.style = (taille, couleur = "#f6efe0") => ({
            fontFamily: NOEL_POLICE,
            fontSize: `${Math.round(taille * k)}px`,
            color: couleur,
            resolution: 2,
            shadow: { offsetX: 0, offsetY: 2 * k, color: "#000000", blur: 4 * k, fill: true },
        });
        const style = this.style;

        this.texteNiveau = this.add.text(18 * k, 40 * k, "", style(15)).setOrigin(0, 0.5).setDepth(6);
        this.texteCadeaux = this.add.text(W / 2, 40 * k, "", style(16)).setOrigin(0.5).setDepth(6);
        this.texteChrono = this.add.text(W * 0.69, 40 * k, "", style(15)).setOrigin(0.5).setDepth(6);
        this.majChrono();
        this.iconesVies = [];
        this.majVies();
        this.titre = this.add.text(W / 2, H * 0.66, "", style(30, "#f4c95d")).setOrigin(0.5).setDepth(6);
        this.consigne = this.add.text(W / 2, H * 0.75, "", style(16)).setOrigin(0.5).setDepth(6);
        this.tweens.add({
            targets: this.consigne, alpha: { from: 1, to: 0.35 },
            duration: 800, yoyo: true, repeat: -1, ease: "Sine.easeInOut",
        });
    }
    majHud(pulse = false) {
        const def = NIVEAUX[this.niveau - 1];
        this.texteNiveau.setText(`Niveau ${this.niveau} / ${NIVEAUX.length} · ${def.nom}`);
        this.texteCadeaux.setText(`Cadeaux : ${this.ouvertsNiveau} / ${this.totalNiveau}`);
        if (pulse) {
            this.tweens.add({ targets: this.texteCadeaux, scale: { from: 1.15, to: 1 }, duration: 180 });
        }
    }
    majChrono() {
        const texte = `Temps ${formaterTemps(this.chrono)}`;
        if (this.texteChrono.text !== texte) this.texteChrono.setText(texte);
    }
    majVies() {
        const { W, k } = this;
        this.iconesVies.forEach((icone) => icone.destroy());
        this.iconesVies = [];
        for (let i = 0; i < this.vies; i++) {
            this.iconesVies.push(this.add.image(W - (94 + i * 24) * k, 40 * k, this.cleBoule)
                .setScale(0.85).setDepth(6));
        }
    }

    creerCommandes() {
        this.touches = this.input.keyboard.createCursorKeys();
        this.touchesQD = this.input.keyboard.addKeys("Q,D");
        this.cibleX = null;
        this.input.on("pointermove", (p) => {
            this.cibleX = p.x;
            if (this.reglage && p.isDown) this.reglage.appliquer(p);
        });
        this.input.on("pointerup", () => {
            if (!this.reglage) return;
            if (this.reglage.fin) this.reglage.fin();
            this.reglage = null;
        });
        this.input.on("pointerdown", (p) => {
            this.cibleX = p.x;
            this.actionPrincipale(false);
        });
        this.input.keyboard.on("keydown-SPACE", () => this.actionPrincipale(true));
        this.input.keyboard.on("keydown-ENTER", () => this.actionPrincipale(true));
        this.creerBoutonSon();
        this.creerBoutonPause();
        this.input.keyboard.on("keydown-ESC", () => this.toucheEchap(true));
        this.input.keyboard.on("keydown-P", () => this.toucheEchap(false));
        const surBlur = () => this.mettrePause();
        this.game.events.on("blur", surBlur);
        this.events.once("shutdown", () => {
            this.game.events.off("blur", surBlur);
            this.input.setDefaultCursor("default");
        });
        this.majCurseur();
    }
    majCurseur() {
        const libre = this.enPause || this.panneau || ["menu", "fini", "nom"].includes(this.etat);
        this.input.setDefaultCursor(libre ? "default" : "none");
    }
    creerIconeRonde(cle, dessinerDedans) {
        const { k } = this;
        const t = Math.round(30 * k);
        return textureCanvas(this, `${cle}-${t}`, t, t, (ctx) => {
            ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
            ctx.beginPath();
            ctx.arc(t / 2, t / 2, t / 2 - 1, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "rgba(244, 201, 93, 0.7)";
            ctx.lineWidth = Math.max(1, 1.5 * k);
            ctx.stroke();
            dessinerDedans(ctx, t);
        });
    }
    creerBoutonPause() {
        const { W, k } = this;
        const cle = this.creerIconeRonde("noel-pause", (ctx, t) => {
            ctx.fillStyle = "#f6efe0";
            ctx.fillRect(t * 0.34, t * 0.3, t * 0.11, t * 0.4);
            ctx.fillRect(t * 0.55, t * 0.3, t * 0.11, t * 0.4);
        });
        this.boutonPause = this.add.image(W - 58 * k, 40 * k, cle)
            .setDepth(6).setInteractive({ useHandCursor: true });
        this.boutonPause.on("pointerdown", (pointeur, x, y, evenement) => {
            evenement.stopPropagation();
            this.mettrePause();
        });
    }
    creerBoutonSon() {
        const { W, k } = this;
        const dessiner = (coupe) => (ctx, t) => {
            ctx.fillStyle = "#f6efe0";
            ctx.fillRect(t * 0.22, t * 0.4, t * 0.12, t * 0.2);
            ctx.beginPath();
            ctx.moveTo(t * 0.34, t * 0.4);
            ctx.lineTo(t * 0.5, t * 0.26);
            ctx.lineTo(t * 0.5, t * 0.74);
            ctx.lineTo(t * 0.34, t * 0.6);
            ctx.fill();
            ctx.lineCap = "round";
            ctx.lineWidth = Math.max(1.5, 2 * k);
            if (coupe) {
                ctx.strokeStyle = "#ff6b6b";
                ctx.beginPath();
                ctx.moveTo(t * 0.6, t * 0.38);
                ctx.lineTo(t * 0.78, t * 0.62);
                ctx.moveTo(t * 0.78, t * 0.38);
                ctx.lineTo(t * 0.6, t * 0.62);
                ctx.stroke();
            } else {
                ctx.strokeStyle = "#f6efe0";
                for (const r of [0.12, 0.22]) {
                    ctx.beginPath();
                    ctx.arc(t * 0.5, t / 2, t * r, -0.9, 0.9);
                    ctx.stroke();
                }
            }
        };
        this.clesSon = {
            on: this.creerIconeRonde("noel-son-on", dessiner(false)),
            off: this.creerIconeRonde("noel-son-off", dessiner(true)),
        };
        this.boutonSon = this.add.image(W - 22 * k, 40 * k, this.sons.actif ? this.clesSon.on : this.clesSon.off)
            .setDepth(6).setInteractive({ useHandCursor: true });
        this.boutonSon.on("pointerdown", (pointeur, x, y, evenement) => {
            evenement.stopPropagation();
            this.basculerSon();
        });
        this.input.keyboard.on("keydown-M", () => {
            if (this.etat !== "nom") this.basculerSon();
        });
    }
    basculerSon() {
        this.sons.basculer();
        this.boutonSon.setTexture(this.sons.actif ? this.clesSon.on : this.clesSon.off);
        if (this.musique) this.musique.setMute(!this.sons.actif);
        if (this.boutonSonPanneau) this.boutonSonPanneau.texte.setText(this.texteSon());
        this.sons.grelot();
    }
    texteSon() {
        return this.sons.actif ? "Son coupé : non" : "Son coupé : oui";
    }
    volumeMusique() {
        return this.volumes.musique * (this.enPause ? ATTENUATION_PAUSE : 1);
    }
    reglerVolume(type, valeur) {
        this.volumes[type] = valeur;
        ecrireStockage(CLE_VOLUMES, this.volumes);
        if (type === "musique" && this.musique) this.musique.setVolume(this.volumeMusique());
        if (type === "effets") this.sons.reglerVolume(valeur);
        if (!this.sons.actif && valeur > 0) this.basculerSon();
    }
    creerReglette(p, y, libelle, valeur, changer, fin = null) {
        const { W, k, style } = this;
        const x0 = W / 2 - 60 * k, largeur = 160 * k;
        p.ajouter(this.add.text(W / 2 - 175 * k, y, libelle, style(17)).setOrigin(0, 0.5));
        const g = p.ajouter(this.add.graphics());
        const bouton = p.ajouter(this.add.image(x0, y, this.cleBoule).setScale(1.25));
        const pourcent = p.ajouter(this.add.text(x0 + largeur + 18 * k, y, "", style(16)).setOrigin(0, 0.5));
        const dessiner = (v) => {
            g.clear();
            g.fillStyle(0x000000, 0.4);
            g.fillRoundedRect(x0, y - 5 * k, largeur, 10 * k, 5 * k);
            g.fillStyle(0xf4c95d, 1);
            g.fillRoundedRect(x0, y - 5 * k, Math.max(10 * k, largeur * v), 10 * k, 5 * k);
            bouton.x = x0 + largeur * v;
            pourcent.setText(`${Math.round(v * 100)} %`);
        };
        dessiner(valeur);
        const zone = p.ajouter(this.add.zone(x0 + largeur / 2, y, largeur + 36 * k, 36 * k)
            .setInteractive({ useHandCursor: true }));
        const appliquer = (pointeur) => {
            const v = Math.round(Phaser.Math.Clamp((pointeur.x - x0) / largeur, 0, 1) * 20) / 20;
            dessiner(v);
            changer(v);
        };
        zone.on("pointerdown", (pointeur, lx, ly, evenement) => {
            evenement.stopPropagation();
            this.reglage = { appliquer, fin };
            appliquer(pointeur);
        });
    }
    ouvrirReglagesSon(ensuite = null) {
        const { W, k } = this;
        const p = this.ouvrirPanneau(430, 300);
        const retour = () => {
            this.reglage = null;
            this.boutonSonPanneau = null;
            p.fermer();
            if (ensuite) ensuite();
        };
        p.principal = p.echap = retour;
        p.ajouter(this.add.text(W / 2, p.y + 38 * k, "Le son", this.style(30, "#f4c95d")).setOrigin(0.5));
        this.creerReglette(p, p.y + 95 * k, "Musique", this.volumes.musique,
            (v) => this.reglerVolume("musique", v));
        this.creerReglette(p, p.y + 145 * k, "Bruitages", this.volumes.effets,
            (v) => this.reglerVolume("effets", v), () => this.sons.grelot());
        this.boutonSonPanneau = p.ajouter(this.creerBouton(W / 2, p.y + 200 * k, this.texteSon(),
            () => this.basculerSon(), { largeur: 220 }));
        p.ajouter(this.creerBouton(W / 2, p.y + p.h - 38 * k, "Retour", retour, { largeur: 170, principal: true }));
    }
    actionPrincipale(clavier) {
        if (this.etat === "nom") {
            if (this.saisie) this.saisie.focus();
            return;
        }
        if (this.panneau) {
            if (clavier && this.panneau.principal) this.panneau.principal();
            return;
        }
        if (this.etat === "menu") {
            if (clavier) this.commencer();
            return;
        }
        if (this.etat === "histoire") this.avancerHistoire();
        else if (this.etat === "attente") this.lancer();
    }
    toucheEchap(echap) {
        if (this.etat === "nom") return;
        if (this.panneau) {
            if (this.panneau.echap) this.panneau.echap();
            return;
        }
        if (["histoire", "attente", "jeu"].includes(this.etat)) {
            this.mettrePause();
            return;
        }
        if (echap && this.retour && ["menu", "fini"].includes(this.etat)) this.revenir();
    }
    creerBulle(profondeur) {
        const { W, H, k } = this;
        const bx = W * 0.28, by = H * 0.5, bw = W * 0.64, bh = 120 * k;
        const cou = 29.5 / 48;
        const corps = this.add.image(0, 0, this.cleCorpsPortrait);
        const yCou = (cou - 0.5) * corps.height;
        const portrait = this.add.image(0, yCou, this.clesPortrait.normal).setOrigin(0.5, cou);
        portrait.yRepos = yCou;
        const groupe = this.add.container(W * 0.15, H * 0.66, [corps, portrait]).setDepth(profondeur);
        this.portrait = portrait;
        this.parle = false;
        portrait.bouche = "normal";
        const clignement = this.time.addEvent({
            delay: 2600, loop: true,
            callback: () => {
                if (!portrait.active) { clignement.remove(); return; }
                portrait.setTexture(this.clesPortrait.yeux);
                this.time.delayedCall(130, () => {
                    if (portrait.active) portrait.setTexture(this.clesPortrait[portrait.bouche]);
                });
            },
        });
        this.tweens.add({ targets: groupe, x: { from: W * 0.15 - 50 * k, to: W * 0.15 }, alpha: { from: 0, to: 1 }, duration: 300 });
        const g = this.add.graphics().setDepth(profondeur);
        g.fillStyle(0xfbf6ea, 1);
        g.fillRoundedRect(bx, by, bw, bh, 16 * k);
        g.fillTriangle(bx + 2 * k, by + bh * 0.5, bx - 24 * k, by + bh * 0.72, bx + 2 * k, by + bh * 0.78);
        g.lineStyle(3 * k, 0xc9a24a, 1);
        g.strokeRoundedRect(bx, by, bw, bh, 16 * k);
        g.lineBetween(bx, by + bh * 0.5, bx - 24 * k, by + bh * 0.72);
        g.lineBetween(bx - 24 * k, by + bh * 0.72, bx, by + bh * 0.78);
        g.fillStyle(0xfbf6ea, 1);
        g.fillRect(bx - 2 * k, by + bh * 0.5 + 2 * k, 5 * k, bh * 0.28 - 4 * k);

        const nom = this.add.text(bx + 20 * k, by + 12 * k, "Pirouette", {
            fontFamily: NOEL_POLICE, fontSize: `${Math.round(15 * k)}px`,
            color: "#b3202c", fontStyle: "bold", resolution: 2,
        }).setDepth(profondeur);
        const texte = this.add.text(bx + 20 * k, by + 36 * k, "", {
            fontFamily: NOEL_POLICE, fontSize: `${Math.round(19 * k)}px`, color: "#3a1d14",
            wordWrap: { width: bw - 40 * k }, lineSpacing: 4 * k, resolution: 2,
        }).setDepth(profondeur);
        return { objets: [groupe, g, nom, texte], texte, bx, by, bw, bh };
    }
    raconter(lignes, ensuite) {
        this.etat = "histoire";
        this.titre.setVisible(false);
        this.consigne.setVisible(false);
        const { W, H, k } = this;
        const voile = this.add.rectangle(0, 0, W, H, 0x0b0408, 0.5).setOrigin(0).setDepth(20);
        const bulle = this.creerBulle(21);
        const suite = this.add.text(bulle.bx + bulle.bw - 18 * k, bulle.by + bulle.bh - 10 * k, "clique ▶", {
            fontFamily: NOEL_POLICE, fontSize: `${Math.round(13 * k)}px`, color: "#8a5a3c", resolution: 2,
        }).setOrigin(1, 1).setDepth(21);
        this.tweens.add({ targets: suite, alpha: { from: 1, to: 0.3 }, duration: 600, yoyo: true, repeat: -1 });
        this.dialogue = {
            lignes, index: 0, ensuite,
            texte: bulle.texte,
            objets: [voile, suite, ...bulle.objets],
        };
        this.afficherLigne();
    }
    afficherLigne() {
        const d = this.dialogue;
        const ligne = d.texte.getWrappedText(d.lignes[d.index]).join("\n");
        d.ligne = ligne;
        d.complet = false;
        d.texte.setText("");
        if (d.machine) d.machine.remove();
        let n = 0;
        d.machine = this.time.addEvent({
            delay: 28,
            repeat: ligne.length - 1,
            callback: () => {
                n += 1;
                d.texte.setText(ligne.slice(0, n));
                if (n % 2 === 0 && ligne[n - 1].trim()) this.sons.blip();
                this.parler(true);
                this.bougerBouche(n % 6 < 3 ? "normal" : "bouche");
                if (n >= ligne.length) {
                    d.complet = true;
                    this.bougerBouche("normal");
                    this.parler(false);
                }
            },
        });
    }
    parler(oui) {
        const tete = this.portrait;
        if (!tete || !tete.active || this.parle === oui) return;
        this.parle = oui;
        if (this.tweenTete) this.tweenTete.stop();
        this.tweenTete = oui
            ? this.tweens.add({
                targets: tete,
                angle: { from: -5, to: 5 },
                y: { from: tete.yRepos, to: tete.yRepos - 3 * this.k },
                duration: 260, yoyo: true, repeat: -1, ease: "Sine.easeInOut",
            })
            : this.tweens.add({ targets: tete, angle: 0, y: tete.yRepos, duration: 200, ease: "Sine.easeOut" });
    }
    bougerBouche(etat) {
        const p = this.portrait;
        if (!p || !p.active || p.bouche === etat) return;
        p.bouche = etat;
        if (p.texture.key !== this.clesPortrait.yeux) p.setTexture(this.clesPortrait[etat]);
    }
    avancerHistoire() {
        const d = this.dialogue;
        if (!d) return;
        if (!d.complet) {
            d.machine.remove();
            d.texte.setText(d.ligne);
            this.bougerBouche("normal");
            this.parler(false);
            d.complet = true;
            return;
        }
        d.index += 1;
        if (d.index < d.lignes.length) {
            this.afficherLigne();
            return;
        }
        d.machine.remove();
        d.objets.forEach((o) => o.destroy());
        this.dialogue = null;
        d.ensuite();
    }
    vitesseActuelle() {
        return this.vitesse * (this.ralenti ? 0.65 : 1);
    }
    preparerBoule(debut) {
        this.etat = "attente";
        this.boule.body.enable = false;
        this.boule.setVisible(true).setRotation(0);
        this.trainee.stop();
        const def = NIVEAUX[this.niveau - 1];
        this.titre.setText(`Niveau ${this.niveau} · ${def.nom}`).setVisible(debut);
        const reste = this.vies > 1 ? `Encore ${this.vies} boules` : "Dernière boule";
        this.consigne.setText(debut
            ? "Clique pour lancer la boule"
            : `${reste} · clique pour relancer`).setVisible(true);
    }
    lancer() {
        this.etat = "jeu";
        this.titre.setVisible(false);
        this.consigne.setVisible(false);
        this.boule.body.enable = true;
        this.boule.body.reset(this.boule.x, this.boule.y);
        const angle = Phaser.Math.DegToRad(Phaser.Math.Between(-115, -65));
        const v = this.vitesseActuelle();
        this.boule.body.setVelocity(Math.cos(angle) * v, Math.sin(angle) * v);
        this.trainee.start();
        this.sons.lancer();
    }
    toucherSucre(boule, sucre) {
        const decalage = Phaser.Math.Clamp((boule.x - sucre.x) / (sucre.displayWidth / 2), -1, 1);
        const angle = Phaser.Math.DegToRad(-90 + decalage * 60);
        const v = this.vitesseActuelle();
        boule.body.setVelocity(Math.cos(angle) * v, Math.sin(angle) * v);
        this.eclat(boule.x, sucre.y - sucre.displayHeight / 2, this.cleEtincelle,
            [0xffffff, 0xf4c95d], 6, 0.6);
        this.sons.grelot();
    }

    toucherCadeau(boule, cadeau) {
        if (cadeau.grignotin) {
            this.toucherGrignotin(cadeau);
            return;
        }
        if (cadeau.solidite > 1) {
            cadeau.solidite -= 1;
            cadeau.setTexture(cadeau.cleDessous);
            cadeau.etiquette.setVisible(true);
            this.eclat(cadeau.x, cadeau.y, this.cleConfetti, [0x5b2a86, 0xf4c95d, 0xffe08a], 14, 0.8);
            this.sons.emballage();
            this.tweens.add({ targets: cadeau, angle: { from: -6, to: 6 }, duration: 60, yoyo: true, repeat: 2,
                onComplete: () => cadeau.setAngle(0) });
            return;
        }
        this.ouvrirCadeau(cadeau, false);
    }
    ouvrirCadeau(cadeau, bonusSur) {
        cadeau.disableBody(false, false);
        this.ouverts += 1;
        this.ouvertsNiveau += 1;
        this.vitesse += 3 * this.k;
        this.majHud(true);
        this.tweens.killTweensOf([cadeau, cadeau.etiquette]);
        if (cadeau.piege) {
            this.eclat(cadeau.x, cadeau.y, this.cleEtincelle, [0x55555f, 0x8a8a94, 0x2a2a2e], 26, 0.7);
            this.annonce(cadeau.x, cadeau.y, "Pouf !", "#b8b8c4");
            this.sons.pouf();
            this.lacherBonus(cadeau.x, cadeau.y, "charbon");
        } else {
            const c = PAPIERS[cadeau.couleur];
            this.eclat(cadeau.x, cadeau.y, this.cleConfetti,
                [couleurHex(c.papier), couleurHex(c.ruban), 0xffffff], 22, 1);
            this.sons.cadeau(this.ouvertsNiveau);
            if (bonusSur || Math.random() < CHANCE_BONUS) this.lacherBonus(cadeau.x, cadeau.y);
        }
        this.tweens.add({
            targets: [cadeau, cadeau.etiquette],
            y: this.H + 40 * this.k,
            scale: 0.5,
            alpha: 0.2,
            angle: Phaser.Math.Between(-30, 30),
            duration: 550,
            ease: "Quad.easeIn",
            onComplete: () => {
                cadeau.etiquette.destroy();
                cadeau.destroy();
            },
        });
        if (this.ouvertsNiveau === this.totalNiveau) this.finirNiveau();
    }
    toucherGrignotin(m) {
        const k = this.k;
        m.solidite -= 1;
        if (!m.reveille) {
            m.reveille = true;
            m.sens = Math.random() < 0.5 ? 1 : -1;
            m.vitesseMarche = 70 * k;
            this.tweens.killTweensOf([m, m.etiquette]);
            m.etiquette.setVisible(false);
            m.setTexture(this.cleGrignotin).setDepth(5);
            this.annonce(m.x, m.y - 10 * k, "Grrr !", "#ff6b6b");
            this.sons.grrr();
            this.eclat(m.x, m.y, this.cleEtincelle, [0x8e1b2c, 0xff6b6b, 0xffffff], 14, 0.8);
            this.cameras.main.shake(120, 0.004);
            this.tweens.add({
                targets: m, y: this.yGrignotin, duration: 550, ease: "Bounce.easeOut",
                onUpdate: () => m.refreshBody(),
            });
            this.tweens.add({ targets: m, scaleY: { from: 1, to: 0.85 }, duration: 220, yoyo: true, repeat: -1 });
            m.crachat = this.time.addEvent({
                delay: 3200, loop: true, callback: () => this.cracherCharbon(m),
            });
            return;
        }
        if (m.solidite > 0) {
            this.annonce(m.x, m.y - 10 * k, "Aïe !", "#ffd166");
            this.sons.aie();
            m.setTintFill(0xffffff);
            this.time.delayedCall(90, () => { if (m.active) m.clearTint(); });
            m.vitesseMarche *= 1.3;
            return;
        }
        m.crachat.remove();
        this.tweens.killTweensOf(m);
        m.setScale(1).setTexture(m.cleDessous);
        this.annonce(m.x, m.y - 10 * k, "Il est calmé !", "#5ee08a");
        this.sons.calme();
        this.ouvrirCadeau(m, true);
    }
    cracherCharbon(m) {
        if (this.etat !== "jeu" || !m.active || !m.body.enable) return;
        this.lacherBonus(m.x, m.y + m.displayHeight / 2, "charbon");
        this.annonce(m.x, m.y - 6 * this.k, "Ptou !", "#b8b8c4");
        this.sons.ptou();
    }
    finirNiveau() {
        this.etoiles.push(3 - Math.min(2, this.boulesPerduesNiveau));
        if (this.niveau >= NIVEAUX.length) {
            this.terminer(true);
            return;
        }
        this.etat = "transition";
        this.boule.body.enable = false;
        this.boule.setVisible(false);
        this.trainee.stop();
        this.nettoyerEffets();
        const { W, H } = this;
        const bravo = this.add.text(W / 2, H * 0.45, "Bravo !", this.style(44, "#f4c95d")).setOrigin(0.5).setDepth(12);
        const detail = this.add.text(W / 2, H * 0.56, `Niveau ${this.niveau} réussi`, this.style(18)).setOrigin(0.5).setDepth(12);
        [bravo, detail].forEach((t, i) => this.tweens.add({
            targets: t, alpha: { from: 0, to: 1 }, scale: { from: 0.6, to: 1 },
            duration: 400, delay: i * 120, ease: "Back.easeOut",
        }));
        this.eclat(W / 2, H * 0.45, this.cleConfetti,
            PAPIERS.map((p) => couleurHex(p.papier)), 40, 1.6);
        this.sons.niveau();
        const etoiles = this.afficherEtoiles(W / 2, H * 0.67, [this.etoiles[this.etoiles.length - 1]],
            44 * this.k, 12, 600);
        this.time.delayedCall(2700, () => {
            bravo.destroy();
            detail.destroy();
            etoiles.forEach((o) => o.destroy());
            this.niveau += 1;
            this.construireNiveau();
            const lignes = NIVEAUX[this.niveau - 1].histoire;
            if (this.histoire && lignes) this.raconter(lignes, () => this.preparerBoule(true));
            else this.preparerBoule(true);
        });
    }
    afficherEtoiles(x, y, groupes, taille, profondeur, delai) {
        const objets = [];
        const pas = taille * 1.1, ecartGroupe = taille * 0.9;
        const places = [];
        let px = 0;
        groupes.forEach((nombre) => {
            for (let i = 0; i < 3; i++) {
                places.push({ x: px, rang: i, pleine: nombre !== null && nombre !== undefined && i < nombre });
                px += pas;
            }
            px += ecartGroupe;
        });
        const debut = x - (px - pas - ecartGroupe) / 2;
        let ordre = 0;
        places.forEach((place) => {
            const vide = this.add.image(debut + place.x, y, this.cleEtoileVide)
                .setDisplaySize(taille, taille).setDepth(profondeur);
            objets.push(vide);
            if (!place.pleine) return;
            const pleine = this.add.image(debut + place.x, y, this.cleEtoilePleine)
                .setDepth(profondeur).setAlpha(0);
            const echelle = taille / pleine.width;
            pleine.setScale(echelle * 1.8);
            this.tweens.add({
                targets: pleine, alpha: 1, scale: echelle,
                duration: 320, delay: delai + ordre * 280, ease: "Back.easeOut",
                onStart: () => this.sons.etoile(place.rang),
            });
            ordre += 1;
            objets.push(pleine);
        });
        return objets;
    }
    perdreBoule() {
        this.vies -= 1;
        this.trainee.stop();
        this.eclat(this.boule.x, this.H - 6, this.cleConfetti, [0xd42a36, 0xff9a9a, 0xf4d58a], 16, 0.8);
        this.cameras.main.shake(180, 0.006);
        this.majVies();
        this.boulesPerduesNiveau += 1;
        this.sons.perdre();
        if (this.vies <= 0) this.terminer(false);
        else this.preparerBoule(false);
    }
    lacherBonus(x, y, type = Phaser.Utils.Array.GetRandom(TIRAGE_BONUS)) {
        const b = this.bonus.create(x, y, this.clesBonus[type]).setDepth(5);
        b.type = type;
        b.setVelocityY((type === "charbon" ? 170 : 140) * this.k);
        this.tweens.add({ targets: b, angle: { from: -15, to: 15 }, duration: 400, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }
    attraperBonus(b) {
        const type = b.type;
        this.eclat(b.x, b.y, this.cleEtincelle, [couleurHex(BONUS[type].couleur), 0xffffff], 12, 0.8);
        b.destroy();
        this.annonce(this.sucre.x, this.sucre.y - 40 * this.k, BONUS[type].annonce, BONUS[type].couleur);
        if (type === "charbon") this.sons.charbon();
        else this.sons.bonus();
        if (type === "etoile") {
            this.changerTailleSucre(1.5, 10000);
        } else if (type === "charbon") {
            this.changerTailleSucre(0.65, 8000);
            this.cameras.main.shake(150, 0.004);
        } else if (type === "flocon") {
            this.ralenti = true;
            this.boule.setTint(0x9fd8ff);
            if (this.minuteurFlocon) this.minuteurFlocon.remove();
            this.minuteurFlocon = this.time.delayedCall(8000, () => {
                this.ralenti = false;
                this.boule.clearTint();
            });
        } else if (type === "coeur") {
            this.vies = Math.min(this.vies + 1, VIES_MAX);
            this.majVies();
            const icone = this.iconesVies[this.vies - 1];
            if (icone) this.tweens.add({ targets: icone, scale: { from: 1.6, to: 0.85 }, duration: 300 });
        }
    }
    changerTailleSucre(echelle, duree) {
        this.tweens.killTweensOf(this.sucre);
        this.tweens.add({ targets: this.sucre, scaleX: echelle, duration: 200, ease: "Back.easeOut" });
        if (this.minuteurTaille) this.minuteurTaille.remove();
        this.minuteurTaille = this.time.delayedCall(duree, () =>
            this.tweens.add({ targets: this.sucre, scaleX: 1, duration: 300 }));
    }
    nettoyerEffets() {
        this.bonus.clear(true, true);
        this.lutins.clear(true, true);
        if (this.minuteurTaille) this.minuteurTaille.remove();
        if (this.minuteurFlocon) this.minuteurFlocon.remove();
        this.tweens.killTweensOf(this.sucre);
        this.sucre.setScale(1);
        this.ralenti = false;
        this.boule.clearTint();
    }

    programmerLutin() {
        this.time.delayedCall(Phaser.Math.Between(6000, 11000), () => {
            if (this.etat === "jeu" && this.lutins.countActive() === 0) this.lancerLutin();
            if (this.etat !== "fini") this.programmerLutin();
        });
    }
    lancerLutin() {
        const { W, H, k } = this;
        const sens = Math.random() < 0.5 ? 1 : -1;
        const y = H * 0.66;
        const lutin = this.lutins.create(sens > 0 ? -30 * k : W + 30 * k, y, this.cleLutin).setDepth(5);
        lutin.setFlipX(sens < 0);
        lutin.setVelocityX(sens * 85 * k);
        lutin.touche = false;
        this.tweens.add({ targets: lutin, y: { from: y, to: y - 6 * k }, duration: 170, yoyo: true, repeat: -1, ease: "Sine.easeOut" });
        this.tweens.add({ targets: lutin, angle: { from: -7, to: 7 }, duration: 340, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }
    toucherLutin(lutin) {
        if (lutin.touche) return;
        lutin.touche = true;
        this.annonce(lutin.x, lutin.y - 40 * this.k, "Hihi ! Un bonus pour toi !", "#5ee08a");
        this.sons.hihi();
        this.lacherBonus(lutin.x, lutin.y);
        this.tweens.killTweensOf(lutin);
        this.tweens.add({ targets: lutin, y: lutin.y - 35 * this.k, duration: 220, yoyo: true, ease: "Quad.easeOut" });
        lutin.setVelocityX(lutin.body.velocity.x * 2.5);
    }

    annonce(x, y, texte, couleur) {
        const t = this.add.text(Phaser.Math.Clamp(x, 120 * this.k, this.W - 120 * this.k), y, texte,
            this.style(18, couleur)).setOrigin(0.5).setDepth(8);
        this.tweens.add({
            targets: t, y: y - 40 * this.k, alpha: { from: 1, to: 0 }, scale: { from: 0.8, to: 1.1 },
            duration: 1300, ease: "Quad.easeOut", onComplete: () => t.destroy(),
        });
    }

    eclat(x, y, cle, teintes, nombre, force) {
        const k = this.k;
        const e = this.add.particles(x, y, cle, {
            speed: { min: 90 * k * force, max: 240 * k * force },
            angle: { min: 0, max: 360 },
            gravityY: 500 * k,
            lifespan: { min: 600, max: 1000 },
            rotate: { min: 0, max: 360 },
            scale: { start: 1, end: 0.4 },
            alpha: { start: 1, end: 0 },
            tint: teintes,
            emitting: false,
        }).setDepth(7);
        e.explode(nombre);
        this.time.delayedCall(1200, () => e.destroy());
    }
    terminer(gagne) {
        if (this.etat === "fini") return;
        this.etat = "fini";
        this.gagne = gagne;
        this.physics.pause();
        this.trainee.stop();
        this.nettoyerEffets();
        this.input.setDefaultCursor("default");
        const { W, H, k, style } = this;

        const voile = this.add.rectangle(0, 0, W, H, 0x0b0408, 0).setOrigin(0).setDepth(10);
        this.tweens.add({ targets: voile, fillAlpha: 0.6, duration: 400 });
        if (gagne) {
            const pluie = this.add.particles(0, -10, this.cleConfetti, {
                x: { min: 0, max: W },
                speedY: { min: 90 * k, max: 170 * k },
                speedX: { min: -40 * k, max: 40 * k },
                rotate: { start: 0, end: 360 },
                lifespan: 4500,
                tint: PAPIERS.map((p) => couleurHex(p.papier)).concat(0xffffff),
                frequency: 25,
            }).setDepth(11);
            this.time.delayedCall(2500, () => pluie.stop());
        }
        const pluriel = this.ouverts > 1 ? "x" : "";
        const detail = `${this.ouverts} cadeau${pluriel} sous le sapin`
            + (gagne ? ` en ${formaterTemps(this.chrono)}` : "");
        const textes = [
            this.add.text(W / 2, H * 0.22, gagne ? "Joyeux Noël !" : "Plus de boules !",
                style(44, gagne ? "#f4c95d" : "#ff8a8a")),
            this.add.text(W / 2, H * 0.33, detail, style(18)),
        ];
        textes.forEach((t, i) => {
            t.setOrigin(0.5).setDepth(12).setAlpha(0);
            this.tweens.add({
                targets: t, alpha: 1, scale: { from: 0.85, to: 1 },
                duration: 350, delay: 150 + i * 120, ease: "Back.easeOut",
            });
        });
        this.afficherEtoiles(W / 2, H * 0.42, NIVEAUX.map((_, i) => this.etoiles[i] ?? null),
            22 * k, 12, 700);
        if (gagne) this.sons.victoire();
        const bulle = this.creerBulle(12);
        bulle.texte.setText(gagne ? HISTOIRE_GAGNE : HISTOIRE_PERDU);
        const choix = [
            ["Rejouer", () => this.rejouer()],
            ["Classement", () => this.montrerClassement()],
            this.retour ? ["Remonter", () => this.revenir()] : ["Menu", () => this.allerMenu()],
        ];
        choix.forEach(([texte, action], i) => {
            const bouton = this.creerBouton(W / 2 + (i - 1) * 200 * k, H * 0.9, texte, action,
                { largeur: 180, profondeur: 12, principal: i === 0 });
            bouton.setAlpha(0);
            this.tweens.add({ targets: bouton, alpha: 1, duration: 300, delay: 900 + i * 100 });
        });
        if (gagne && rangDansClassement(this.chrono) >= 0) {
            this.time.delayedCall(1800, () => this.demanderNom());
        }
    }
    revenir() {
        const resultat = {
            gagne: this.gagne, cadeaux: this.ouverts, total: TOTAL_CADEAUX, niveau: this.niveau,
            etoiles: this.etoiles.reduce((a, b) => a + b, 0),
            etoilesParNiveau: [...this.etoiles],
            temps: Math.round(this.chrono),
        };
        this.events.emit("mini-jeu-fini", resultat);
        if (this.retour) {
            this.arreterMusique();
            this.scene.resume(this.retour, resultat);
            this.scene.stop();
        } else {
            this.allerMenu();
        }
    }
    rejouer() {
        this.scene.restart({ ...this.donnees, introVue: true, menu: false });
    }
    allerMenu() {
        this.scene.restart({ ...this.donnees, introVue: true, menu: true });
    }
    creerBouton(x, y, texte, action, { largeur = 190, principal = false, profondeur = 42 } = {}) {
        const { k } = this;
        const w = largeur * k, h = (principal ? 48 : 40) * k;
        const g = this.add.graphics();
        const dessiner = (survol) => {
            g.clear();
            g.fillStyle(0x000000, 0.3);
            g.fillRoundedRect(-w / 2, -h / 2 + 4 * k, w, h, h / 2);
            const couleur = principal ? (survol ? 0xe0444f : 0xc62f3a) : (survol ? 0x2a9160 : 0x1f7a4d);
            g.fillStyle(couleur, 1);
            g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
            g.fillStyle(0xffffff, 0.15);
            g.fillRoundedRect(-w / 2 + 6 * k, -h / 2 + 3 * k, w - 12 * k, h * 0.38, h * 0.19);
            g.lineStyle(2.5 * k, 0xf4c95d, 1);
            g.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
        };
        dessiner(false);
        const t = this.add.text(0, 0, texte, this.style(principal ? 21 : 17)).setOrigin(0.5);
        const bouton = this.add.container(x, y, [g, t]).setDepth(profondeur).setSize(w, h)
            .setInteractive({ useHandCursor: true });
        bouton.on("pointerover", () => { dessiner(true); bouton.setScale(1.05); });
        bouton.on("pointerout", () => { dessiner(false); bouton.setScale(1); });
        bouton.on("pointerdown", (pointeur, lx, ly, evenement) => {
            evenement.stopPropagation();
            this.sons.grelot();
            action();
        });
        bouton.texte = t;
        return bouton;
    }
    ouvrirPanneau(largeur, hauteur, { principal = null, echap = null } = {}) {
        const { W, H, k } = this;
        const w = largeur * k, h = hauteur * k;
        const x = (W - w) / 2, y = (H - h) / 2;
        const objets = [];
        const voile = this.add.rectangle(0, 0, W, H, 0x0b0408, 0.6).setOrigin(0).setDepth(40).setInteractive();
        const g = this.add.graphics().setDepth(41);
        g.fillStyle(0x000000, 0.35);
        g.fillRoundedRect(x, y + 6 * k, w, h, 18 * k);
        g.fillStyle(0x3a1220, 0.97);
        g.fillRoundedRect(x, y, w, h, 18 * k);
        g.lineStyle(3 * k, 0xc9a24a, 1);
        g.strokeRoundedRect(x, y, w, h, 18 * k);
        for (let i = 0; i < 9; i++) {
            g.fillStyle(COULEURS_AMPOULES[i % COULEURS_AMPOULES.length], 1);
            g.fillCircle(x + w * (0.1 + i * 0.1), y, 5 * k);
        }
        objets.push(voile, g);
        const panneau = {
            x, y, w, h, principal, echap,
            ajouter: (o) => { o.setDepth(42); objets.push(o); return o; },
            fermer: () => {
                objets.forEach((o) => o.destroy());
                if (this.panneau === panneau) this.panneau = null;
                this.majCurseur();
            },
        };
        this.panneau = panneau;
        this.majCurseur();
        return panneau;
    }
    afficherMenu() {
        const { W, H, k, style } = this;
        this.etat = "menu";
        this.majCurseur();
        const objets = [];
        objets.push(this.add.rectangle(0, 0, W, H, 0x0b0408, 0.86).setOrigin(0).setDepth(30));
        const titre = this.add.text(W / 2, H * 0.17, "Casse-cadeaux", style(50, "#f4c95d")).setOrigin(0.5).setDepth(31);
        const sousTitre = this.add.text(W / 2, H * 0.28, "de Noël", style(28)).setOrigin(0.5).setDepth(31);
        this.tweens.add({ targets: titre, scale: { from: 1, to: 1.04 }, duration: 1100, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
        objets.push(titre, sousTitre);
        const lutin = this.add.image(W * 0.18, H * 0.62, this.cleLutin).setScale(2.2).setDepth(31);
        this.tweens.add({ targets: lutin, y: lutin.y - 10 * k, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
        this.tweens.add({ targets: lutin, angle: { from: -6, to: 6 }, duration: 1000, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
        objets.push(lutin);
        const choix = [
            ["Jouer", () => this.commencer(), true],
            ["Classement", () => this.montrerClassement(), false],
            ["Son", () => this.ouvrirReglagesSon(), false],
        ];
        if (this.retour) choix.push(["Remonter", () => this.revenir(), false]);
        choix.forEach(([texte, action, principal], i) => {
            const bouton = this.creerBouton(W / 2, H * (0.45 + i * 0.12), texte, action,
                { largeur: principal ? 220 : 200, principal, profondeur: 31 });
            objets.push(bouton);
        });
        const meilleur = lireClassement()[0];
        if (meilleur) {
            objets.push(this.add.text(W / 2, H * 0.93,
                `Meilleur temps : ${formaterTemps(meilleur.temps)} par ${meilleur.nom}`,
                style(15, "#e9dfc8")).setOrigin(0.5).setDepth(31));
        }
        this.menuObjets = objets;
    }
    mettrePause() {
        if (this.enPause || this.panneau || !["histoire", "attente", "jeu"].includes(this.etat)) return;
        this.enPause = true;
        this.physics.pause();
        this.time.paused = true;
        this.tweens.pauseAll();
        if (this.musique) this.musique.setVolume(this.volumeMusique());
        this.afficherPanneauPause();
    }
    afficherPanneauPause() {
        const p = this.ouvrirPanneau(300, 290, { principal: () => this.reprendre(), echap: () => this.reprendre() });
        const { W, k } = this;
        p.ajouter(this.add.text(W / 2, p.y + 38 * k, "Pause", this.style(32, "#f4c95d")).setOrigin(0.5));
        const choix = [
            ["Reprendre", () => this.reprendre(), true],
            ["Recommencer", () => this.rejouer(), false],
            ["Son", () => {
                p.fermer();
                this.ouvrirReglagesSon(() => this.afficherPanneauPause());
            }, false],
            this.retour ? ["Remonter", () => this.revenir(), false] : ["Menu", () => this.allerMenu(), false],
        ];
        choix.forEach(([texte, action, principal], i) => {
            p.ajouter(this.creerBouton(W / 2, p.y + (95 + i * 52) * k, texte, action,
                { largeur: 210, principal }));
        });
    }
    reprendre() {
        if (!this.enPause) return;
        this.enPause = false;
        if (this.panneau) this.panneau.fermer();
        this.physics.resume();
        this.time.paused = false;
        this.tweens.resumeAll();
        if (this.musique) this.musique.setVolume(this.volumeMusique());
        this.majCurseur();
    }
    montrerClassement(surligne = -1) {
        const { W, k, style } = this;
        const p = this.ouvrirPanneau(400, 330);
        p.principal = p.echap = () => p.fermer();
        p.ajouter(this.add.text(W / 2, p.y + 36 * k, "Classement", style(30, "#f4c95d")).setOrigin(0.5));
        p.ajouter(this.add.text(W / 2, p.y + 66 * k, "Les plus rapides à sauver Noël", style(14, "#e9dfc8")).setOrigin(0.5));
        const liste = lireClassement();
        if (!liste.length) {
            p.ajouter(this.add.text(W / 2, p.y + 160 * k, "Personne pour l'instant.\nÀ toi de jouer !",
                { ...style(17), align: "center" }).setOrigin(0.5));
        }
        const couleursRang = ["#f4c95d", "#d9d9e6", "#e0a070"];
        liste.forEach((e, i) => {
            const y = p.y + (100 + i * 34) * k;
            const couleur = i === surligne ? "#5ee08a" : "#f6efe0";
            if (i === surligne) {
                const fond = this.add.graphics();
                fond.fillStyle(0x5ee08a, 0.15);
                fond.fillRoundedRect(p.x + 18 * k, y - 15 * k, p.w - 36 * k, 30 * k, 10 * k);
                p.ajouter(fond);
            }
            p.ajouter(this.add.text(p.x + 36 * k, y, `${i + 1}.`, style(18, couleursRang[i] || couleur)).setOrigin(0, 0.5));
            p.ajouter(this.add.text(p.x + 70 * k, y, e.nom, style(18, couleur)).setOrigin(0, 0.5));
            p.ajouter(this.add.text(p.x + p.w - 118 * k, y, formaterTemps(e.temps), style(18, couleur)).setOrigin(1, 0.5));
            p.ajouter(this.add.image(p.x + p.w - 88 * k, y, this.cleEtoilePleine).setDisplaySize(18 * k, 18 * k));
            p.ajouter(this.add.text(p.x + p.w - 74 * k, y, `${e.etoiles ?? 0}`, style(16, couleur)).setOrigin(0, 0.5));
        });
        p.ajouter(this.creerBouton(W / 2, p.y + p.h - 34 * k, "Retour", () => p.fermer(), { largeur: 170 }));
    }
    demanderNom() {
        if (this.etat !== "fini") return;
        if (this.panneau) {
            this.time.delayedCall(400, () => this.demanderNom());
            return;
        }
        const rang = rangDansClassement(this.chrono);
        if (rang < 0) return;
        this.etat = "nom";
        const { W, k, style } = this;
        const p = this.ouvrirPanneau(400, 250);
        p.ajouter(this.add.text(W / 2, p.y + 38 * k, "Nouveau record !", style(30, "#f4c95d")).setOrigin(0.5));
        const place = rang === 0 ? "1er" : `${rang + 1}e`;
        p.ajouter(this.add.text(W / 2, p.y + 78 * k, `Tu es ${place} du classement. Écris ton prénom :`,
            style(15)).setOrigin(0.5));
        const champ = this.add.graphics()
            .setInteractive(new Phaser.Geom.Rectangle(W / 2 - 130 * k, p.y + 100 * k, 260 * k, 44 * k),
                Phaser.Geom.Rectangle.Contains);
        champ.on("pointerdown", (pointeur, x, y, evenement) => {
            evenement.stopPropagation();
            if (this.saisie) this.saisie.focus();
        });
        champ.fillStyle(0xfbf6ea, 1);
        champ.fillRoundedRect(W / 2 - 130 * k, p.y + 100 * k, 260 * k, 44 * k, 10 * k);
        champ.lineStyle(2.5 * k, 0xc9a24a, 1);
        champ.strokeRoundedRect(W / 2 - 130 * k, p.y + 100 * k, 260 * k, 44 * k, 10 * k);
        p.ajouter(champ);
        const texte = p.ajouter(this.add.text(W / 2, p.y + 122 * k, "", {
            fontFamily: NOEL_POLICE, fontSize: `${Math.round(22 * k)}px`, color: "#2a1712", resolution: 2,
        }).setOrigin(0.5));
        const curseur = p.ajouter(this.add.rectangle(W / 2, p.y + 122 * k, 2 * k, 24 * k, 0x2a1712));
        this.tweens.add({ targets: curseur, alpha: { from: 1, to: 0 }, duration: 450, yoyo: true, repeat: -1 });
        const html = document.createElement("input");
        html.type = "text";
        html.maxLength = 12;
        html.autocomplete = "off";
        html.setAttribute("aria-label", "Ton prénom");
        html.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px;border:0;padding:0";
        html.value = String(lireStockage(CLE_DERNIER_NOM, "")).slice(0, 12);
        document.body.appendChild(html);
        this.input.keyboard.disableGlobalCapture();
        this.saisie = {
            nom: html.value,
            html,
            afficher: () => {
                texte.setText(this.saisie.nom);
                curseur.x = W / 2 + texte.width / 2 + 3 * k;
            },
            focus: () => html.focus(),
            retirer: () => {
                html.remove();
                this.input.keyboard.enableGlobalCapture();
            },
        };
        html.addEventListener("input", () => {
            const propre = html.value.replace(/[^\p{L}\p{N} '-]/gu, "").slice(0, 12);
            if (propre !== html.value) html.value = propre;
            this.saisie.nom = propre;
            this.saisie.afficher();
        });
        html.addEventListener("keydown", (e) => {
            e.stopPropagation();
            if (e.key === "Enter") {
                e.preventDefault();
                this.validerNom(p);
            }
        });
        this.events.once("shutdown", () => html.remove());
        this.saisie.afficher();
        this.saisie.focus();
        p.ajouter(this.creerBouton(W / 2, p.y + p.h - 40 * k, "OK", () => this.validerNom(p),
            { largeur: 150, principal: true }));
    }
    validerNom(p) {
        if (this.etat !== "nom") return;
        const tape = this.saisie.nom.trim();
        const nom = tape || "Lutin";
        if (tape) ecrireStockage(CLE_DERNIER_NOM, tape);
        this.saisie.retirer();
        const rang = ajouterAuClassement({
            nom, temps: Math.round(this.chrono),
            etoiles: this.etoiles.reduce((a, b) => a + b, 0),
        });
        this.saisie = null;
        this.etat = "fini";
        p.fermer();
        this.montrerClassement(rang);
    }
    preparerMusique() {
        this.musique = null;
        if (!this.fichierMusique || CasseNoelScene.musiqueIntrouvable) return;
        const cle = "noel-musique";
        if (this.cache.audio.exists(cle)) {
            this.jouerMusique(cle);
            return;
        }
        this.load.audio(cle, this.fichierMusique);
        this.load.once(`filecomplete-audio-${cle}`, () => this.jouerMusique(cle));
        this.load.once("loaderror", (fichier) => {
            if (fichier.key === cle) CasseNoelScene.musiqueIntrouvable = true;
        });
        this.load.start();
    }
    jouerMusique(cle) {
        const statut = this.sys.settings.status;
        if (statut === Phaser.Scenes.SHUTDOWN || statut === Phaser.Scenes.DESTROYED) return;
        this.musique = this.sound.get(cle) || this.sound.add(cle, { loop: true, volume: this.volumeMusique() });
        this.musique.setMute(!this.sons.actif);
        this.musique.setVolume(this.volumeMusique());
        if (this.musique.isPlaying) return;
        if (this.sound.locked) this.sound.once("unlocked", () => this.musique && this.musique.play());
        else this.musique.play();
    }
    arreterMusique() {
        if (!this.musique) return;
        this.musique.stop();
        this.musique.destroy();
        this.musique = null;
    }
    update(temps, delta) {
        if (this.enPause || ["menu", "fini", "nom"].includes(this.etat)) return;
        if (this.etat === "attente" || this.etat === "jeu") {
            this.chrono += delta;
            this.majChrono();
        }
        const { k } = this;
        const gauche = this.touches.left.isDown || this.touchesQD.Q.isDown;
        const droite = this.touches.right.isDown || this.touchesQD.D.isDown;
        if (gauche || droite) {
            this.cibleX = null;
            this.sucre.setVelocityX((droite ? 1 : -1) * 600 * k);
        } else {
            this.sucre.setVelocityX(0);
            if (this.cibleX !== null) {
                const demi = this.sucre.displayWidth / 2;
                this.sucre.x = Phaser.Math.Clamp(this.cibleX, demi, this.W - demi);
            }
        }
        this.bonus.getChildren().slice().forEach((b) => { if (b.y > this.H + 30 * k) b.destroy(); });
        this.lutins.getChildren().slice().forEach((l) => {
            if (l.x < -80 * k || l.x > this.W + 80 * k) l.destroy();
        });
        if (this.etat === "attente") {
            const yCentre = this.sucre.y - this.sucre.displayHeight / 2 - this.rayon - 1;
            this.boule.setPosition(this.sucre.x, yCentre - this.decalageBoule);
            return;
        }
        if (this.etat !== "jeu") return;
        const demi = this.largeurCadeau / 2 + this.margeCadeaux;
        this.grignotins.forEach((m) => {
            if (!m.active || !m.reveille || !m.body.enable) return;
            m.x += m.sens * m.vitesseMarche * (delta / 1000);
            if (m.x < demi) { m.x = demi; m.sens = 1; }
            if (m.x > this.W - demi) { m.x = this.W - demi; m.sens = -1; }
            m.setFlipX(m.sens < 0);
            m.refreshBody();
        });

        const vitesse = this.vitesseActuelle();
        const v = this.boule.body.velocity;
        let vx = v.x, vy = v.y;
        const minVy = vitesse * 0.3;
        if (Math.abs(vy) < minVy) vy = (vy < 0 ? -1 : 1) * minVy;
        const n = Math.hypot(vx, vy) || 1;
        this.boule.body.setVelocity((vx / n) * vitesse, (vy / n) * vitesse);
        this.boule.setRotation(Phaser.Math.Clamp(vx / vitesse, -1, 1) * 0.35);
        if (this.boule.y > this.H + 30 * k) this.perdreBoule();
    }
}
