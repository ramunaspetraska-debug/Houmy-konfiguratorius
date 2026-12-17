// ============================================================================
// Kliento baldo peržiūra pagal nuorodą (V2.08, 3d.html, 3d-puslapis.js). Paleidimas:  node --test testai/puslapis3d.test.js
// Nuorodą sudaro CRM (lib/perziura-3d.js). Svarbiausia: nepilna, pakeista ar sugadinta nuoroda NIEKADA neparodo kito ar nepilno baldo.
// ============================================================================
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const SAKNIS = path.join(__dirname, "..");
const skaityti = (f) => fs.readFileSync(path.join(SAKNIS, f), "utf8").replace(/\r\n/g, "\n");
const puslapis = skaityti("3d-puslapis.js");
const kontekstas = { localStorage: { getItem: () => null, setItem: () => {} }, console, document: {}, window: {}, URLSearchParams, atob };
vm.createContext(kontekstas);
vm.runInContext(skaityti("duomenys.js") + "\n" + puslapis.slice(0, puslapis.indexOf("\n(function () {")) + "\n;globalThis.__t = { rawModels, MODELIAI_3D, skaitytiNuoroda, breziniai2D, kontrole };", kontekstas);
const { rawModels, MODELIAI_3D, skaitytiNuoroda, breziniai2D, kontrole } = kontekstas.__t;

const btoa_ = (t) => Buffer.from(t, "latin1").toString("base64");
const nuoroda = (t, m, k) => `?s=${encodeURIComponent(btoa_(t))}&m=${m}&k=${k || kontrole(btoa_(t), m)}`;
const DIZY = "dizy:es15l,0,0,0,0,0!es15,115,0,0,0,0!ensp,206,0,0,0,0!kojos_juodos";

test("gera nuoroda: pavadinimas iš kolekcijos, matmenys, moduliai ir kojelės", () => {
    const d = skaitytiNuoroda(nuoroda(DIZY, "342x120"));
    assert.deepEqual([d.pavadinimas, d.matmenys.plotis, d.matmenys.gylis, d.moduliai.length, d.kojeles], ["Modulinė sofa DIZY", 342, 120, 3, "juodos"]);
    assert.equal(skaitytiNuoroda(nuoroda("dizy:pf1,0,0,0,0,0", "91x110")).pavadinimas, "Pufas DIZY");
    const b = breziniai2D(d, 1000, 600);
    for (const t of ["ES1,5 L", "ENS P", "342 cm", "120 cm"]) assert.ok(b.includes(`>${t}<`), t);
});
test("pasuktas ir išskleistas modulis: suskleisto matmenys, atlošas lieka vietoje", () => {
    // ESF1,5 A L: suskleistas 124 × 110, išskleistas 124 × 152
    let d = skaitytiNuoroda(nuoroda("core:esf15_a_l,0,0,0,1,0", "124x110"));
    assert.ok(d.moduliai[0].isskleistas); assert.deepEqual([d.moduliai[0].cx, d.moduliai[0].cy], [62, 55]);
    // Pasuktas 90°: plane (−14, 14) – (138, 138); atlošas dešinėje
    d = skaitytiNuoroda(nuoroda("core:esf15_a_l,0,0,90,1,0", "110x124"));
    assert.deepEqual([Math.round(d.baldas.x2), Math.round(d.baldas.w), Math.round(d.baldas.h)], [138, 110, 124]);
});
test("nukirpta, pakeista ar svetima nuoroda negalioja", () => {
    const visa = nuoroda(DIZY, "342x120");
    for (let i = 0; i < visa.length; i++) assert.equal(skaitytiNuoroda(visa.slice(0, i)), null, `nukirpta ties ${i}`);
    // Pakeista, bet bendri matmenys tie patys: kitos kojelės, kitas tokio pat pločio modulis, pašalintas vidurinis (būtų tarpas)
    const suma = kontrole(btoa_(DIZY), "342x120");
    for (const t of [DIZY.replace("juodos", "sviesios"), DIZY.replace("es15,115", "pf1,115"), DIZY.replace("es15,115,0,0,0,0!", "")]) {
        assert.notEqual(t, DIZY); assert.equal(skaitytiNuoroda(nuoroda(t, "342x120", suma)), null, t);
    }
    for (const x of ["", "?s=abc&m=342x120", `?s=${encodeURIComponent(btoa_(DIZY))}&m=342x120`, nuoroda(DIZY, "342x302"), nuoroda(DIZY, "0x120"), nuoroda(DIZY + "!nera,0,0,0,0,0", "342x120"), nuoroda(DIZY + "!<img src=x>", "342x120"),
        nuoroda("constructor:a,0,0,0,0,0", "10x10"), nuoroda("dizy:es15,0,0,0,0", "91x110"), nuoroda("dizy:kojos_juodos", "91x110")]) assert.equal(skaitytiNuoroda(x), null, x);
});
// V2.09: BALMY 3D modelių dar neturi — CRM jai nuorodos nekuria (lib/moduliu-kodai.js BE_3D sudaromas iš MODELIAI_3D), o puslapis tokios neatveria.
// Atsiradus BALMY modeliams, šią išimtį reikia pašalinti (tada bandymas primins).
test("kiekvienas modulis turi 3D modelį ir rodomas vienas; be modelių — tik visa BALMY kolekcija", () => {
    for (const [c, sar] of Object.entries(rawModels)) for (const m of sar) {
        if (c === "balmy") { // ir rankomis sudaryta nuoroda su BALMY moduliu neatveriama
            assert.ok(!MODELIAI_3D[c], "BALMY jau turi 3D — pašalinkite išimtį");
            assert.equal(skaitytiNuoroda(nuoroda(`${c}:${m.id},0,0,0,0,0`, `${Math.round(m.w)}x${Math.round(m.h)}`)), null, `${c} ${m.id}`);
            continue;
        }
        assert.ok(MODELIAI_3D[c]?.[m.id], `${c} ${m.id} — nėra 3D modelio`);
        const d = skaitytiNuoroda(nuoroda(`${c}:${m.id},0,0,0,0,0`, `${Math.round(m.w)}x${Math.round(m.h)}`));
        assert.ok(d && d.moduliai.length === 1, `${c} ${m.id}`);
    }
});
test("kontrolinė suma — tokia pati kaip CRM (lib/perziura-3d.js)", () => {
    assert.equal(kontrole("ZGl6eTplczE1LDAsMCwwLDAsMA==", "91x110"), "o93fw8");
});
test("puslapyje nėra kliento duomenų, kainų ir laisvo teksto iš nuorodos; indeksuoti neleidžiama", () => {
    const html = skaityti("3d.html");
    assert.match(html, /<meta name="robots" content="noindex/); assert.match(html, /<meta name="referrer" content="no-referrer">/);
    assert.ok(!/firebase|googleapis|analytics/i.test(html + puslapis), "jokių išorinių tarnybų");
    assert.deepEqual([...puslapis.matchAll(/p\.get\('(\w+)'\)/g)].map((m) => m[1]).sort(), ["k", "m", "s"]);
});
