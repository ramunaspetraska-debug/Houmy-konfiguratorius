// ============================================================================
// Pagalvėlių brėžinukai ir vieta modulyje (V1.89–V1.90). Paleidimas:  node --test testai/pagalves.test.js
// PAGALVIU_VIETA (meniu-breziniai.js) rodo į konkretų modulio piešinio elementą pagal eilę. Pakeitus modulio piešinį duomenys.js,
// elementas gali pasislinkti — tada nuspalvintų ne pagalvėlę. Čia saugomos tų elementų geometrijos žymės.
// Pakeitus piešinį sąmoningai: patikrinkite burbulą ekrane ir įrašykite naują žymę (testas ją parodo).
// ============================================================================
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { createHash } = require("node:crypto");

const SAKNIS = path.join(__dirname, "..");
const skaityti = (f) => fs.readFileSync(path.join(SAKNIS, f), "utf8");
const kontekstas = { localStorage: { getItem: () => null, setItem: () => {} }, console, document: { addEventListener() {}, querySelectorAll: () => [], getElementById: () => null }, window: { addEventListener() {} } };
vm.createContext(kontekstas);
const meniu = skaityti("meniu-breziniai.js");
const lentele = /const PAGALVIU_VIETA = \{[\s\S]*?\n\};/.exec(meniu.replace(/\r\n/g, "\n"))[0];
vm.runInContext(skaityti("duomenys.js") + "\n" + lentele + "\n;globalThis.__t = { rawModels, rawPagalves, PAGALVIU_VIETA };", kontekstas);
const { rawModels, rawPagalves, PAGALVIU_VIETA } = kontekstas.__t;

const ZYMES = {
    "cloud:pag_lumbar": "9d1e21f603",
    "stone:pag_lumbar": "8ce7955995",
    "dizy:pag_front90": "36fb9e5f6a",
    "dizy:pag_fronten": "63039dbaa1",
    "dizy:pag_back110": "0724e26fe7",
    "dizy:pag_back86": "68bd86cbfb",
    "dizy:pag_back985": "b4bb5a86a5",
    "dream:pag_largeback": "827233a7ee",
    "dream:pag_smallback": "40e93546ba",
    "dream:pag_front": "967733163e",
    "hola:pag_ch3": "3c0dd52a4b",
    "hola:pag_es3": "acfa6b47bc",
    "hola:pag_es4": "0649288ec4",
    "mint:pag_es15l": "8001a7f616",
    "mint:pag_es15p": "358117da8d",
    "mint:pag_s4": "8001a7f616",
};

test("kiekvienos pagalvėlės vieta rodo į tą patį modulio elementą", () => {
    assert.deepEqual(Object.keys(PAGALVIU_VIETA).sort(), Object.keys(ZYMES).sort());
    for (const [raktas, [modulis, nr]] of Object.entries(PAGALVIU_VIETA)) {
        const [kolekcija, id] = raktas.split(":");
        assert.ok(rawPagalves[kolekcija].some((p) => p.id === id), "nėra pagalvėlės " + raktas);
        const m = rawModels[kolekcija].find((x) => x.id === modulis);
        assert.ok(m, "nėra modulio " + kolekcija + " " + modulis);
        const el = [...m.svg.matchAll(/<(?:path|rect|line|circle|ellipse|polygon|polyline)\b[^>]*>/g)][nr];
        assert.ok(el, raktas + ": modulyje nėra elemento " + nr);
        assert.equal(createHash("sha256").update(el[0]).digest("hex").slice(0, 10), ZYMES[raktas], raktas + ": modulio piešinys pasikeitė");
    }
});

test("pagalvėlės be vietos — tik LAZY ir voleliai", () => {
    const be = Object.entries(rawPagalves).flatMap(([k, s]) => s.map((p) => k + ":" + p.id)).filter((r) => !PAGALVIU_VIETA[r]);
    assert.deepEqual(be.filter((r) => !r.startsWith("lazy:") && !r.endsWith("roller")), []);
});
