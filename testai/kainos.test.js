// ============================================================================
// Automatinė katalogo ir kainų patikra. Paleidimas (iš projekto aplanko):
//     node --test testai/kainos.test.js
// Tikrina kodo katalogą (duomenys.js) ir — jei pasiekiamas internetas —
// DABARTINES debesies kainas: ar nėra klaidų, dėl kurių klientas pamatytų
// neteisingą kainą. Nieko nekeičia.
// ============================================================================
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

// duomenys.js įkeliamas kaip naršyklėje (localStorage — tuščias pakaitalas)
const kontekstas = { localStorage: { getItem: () => null, setItem: () => {} }, console };
vm.createContext(kontekstas);
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "duomenys.js"), "utf8") +
    "\n;globalThis.__rawModels = rawModels; globalThis.__rawPagalves = rawPagalves;", kontekstas);
const rawModels = kontekstas.__rawModels;
const rawPagalves = kontekstas.__rawPagalves; // V1.79: atskiros pagalvėlės (ne moduliai)

// Ta pati taisyklė kaip funkcijos.js getModulePrice
function kaina(kainos, kolekcija, modulis, grupe) {
    const raktas = kolekcija + "_" + modulis.id;
    const grupesRaktas = grupe === 1 ? raktas : raktas + "_gr" + grupe;
    if (kainos[grupesRaktas] !== undefined) return kainos[grupesRaktas];
    const bazine = kainos[raktas] !== undefined ? kainos[raktas] : modulis.price;
    const priedas = modulis.prices && grupe > 1 ? (modulis.prices["gr" + grupe] || 0) : 0;
    return bazine + priedas;
}

function patikrintiKainas(kainos, saltinis) {
    const klaidos = [];
    for (const [kolekcija, moduliai] of [...Object.entries(rawModels), ...Object.entries(rawPagalves)]) {
        for (const m of moduliai) {
            let ankstesne = -Infinity;
            for (let g = 1; g <= 5; g++) {
                const k = kaina(kainos, kolekcija, m, g);
                if (typeof k !== "number" || !Number.isFinite(k) || k <= 0) klaidos.push(`${kolekcija}/${m.id} gr${g}: netinkama kaina ${k}`);
                else if (k > 20000) klaidos.push(`${kolekcija}/${m.id} gr${g}: įtartinai didelė kaina ${k}`);
                if (k < ankstesne) klaidos.push(`${kolekcija}/${m.id}: gr${g} (${k}) pigesnė už gr${g - 1} (${ankstesne})`);
                ankstesne = k;
            }
        }
    }
    assert.deepStrictEqual(klaidos, [], saltinis + " kainų klaidos:\n" + klaidos.join("\n"));
}

test("katalogas: be pasikartojančių ID ir su skaitiniais matmenimis", () => {
    const klaidos = [];
    for (const [kolekcija, moduliai] of Object.entries(rawModels)) {
        const matyti = new Set();
        for (const m of moduliai) {
            if (matyti.has(m.id)) klaidos.push(`${kolekcija}: pasikartoja ${m.id}`);
            matyti.add(m.id);
            for (const laukas of ["w", "h", "price"]) {
                if (typeof m[laukas] !== "number" || !Number.isFinite(m[laukas])) klaidos.push(`${kolekcija}/${m.id}: ${laukas} = ${m[laukas]}`);
            }
            if (m.expandable && (m.expW < m.w || m.expH < m.h)) klaidos.push(`${kolekcija}/${m.id}: išskleistas mažesnis už suskleistą`);
        }
    }
    assert.deepStrictEqual(klaidos, [], klaidos.join("\n"));
});

test("katalogas: kairės ir dešinės (L/P) poros vienodos kainos ir dydžio", () => {
    const klaidos = [];
    for (const [kolekcija, moduliai] of Object.entries(rawModels)) {
        const pagalId = Object.fromEntries(moduliai.map(m => [m.id, m]));
        for (const m of moduliai) {
            if (!/_?l$/.test(m.id)) continue;
            const pora = pagalId[m.id.replace(/l$/, "p")];
            if (!pora || pora === m) continue;
            if (m.price !== pora.price || JSON.stringify(m.prices) !== JSON.stringify(pora.prices) || m.w !== pora.w || m.h !== pora.h) {
                klaidos.push(`${kolekcija}: ${m.id} ≠ ${pora.id}`);
            }
        }
    }
    assert.deepStrictEqual(klaidos, [], klaidos.join("\n"));
});

test("pagalvėlės: žinoma kolekcija, ID nesutampa su moduliais, pavadinimai tinka pasiūlymams", () => {
    const klaidos = [];
    for (const [kolekcija, pagalves] of Object.entries(rawPagalves)) {
        if (!rawModels[kolekcija]) { klaidos.push(`${kolekcija}: tokios kolekcijos nėra`); continue; }
        const moduliuId = new Set(rawModels[kolekcija].map(m => m.id));
        const matyti = new Set();
        for (const p of pagalves) {
            if (moduliuId.has(p.id)) klaidos.push(`${kolekcija}/${p.id}: toks ID jau yra moduliuose`);
            if (matyti.has(p.id)) klaidos.push(`${kolekcija}: pasikartoja ${p.id}`);
            matyti.add(p.id);
            if (!/^[a-z0-9_]{1,30}$/.test(p.id)) klaidos.push(`${kolekcija}/${p.id}: netinkamas ID`);
            if (typeof p.price !== "number" || !Number.isFinite(p.price)) klaidos.push(`${kolekcija}/${p.id}: price = ${p.price}`);
            // Firebase taisyklės: modulio „n" < 60 simbolių, kainų eilutės „name" < 100 (su kolekcijos pavadinimu), be < >
            for (const laukas of ["name", "trumpas", "gamykla"]) {
                const v = p[laukas];
                if (typeof v !== "string" || !v.trim() || v.length > 50 || /[<>]/.test(v)) klaidos.push(`${kolekcija}/${p.id}: ${laukas} = ${v}`);
            }
            // V1.80: brėžinukas (meniu ir eilė po baldu) — tik su tikrais matmenimis (cm) ir piešiniu
            if (p.svg !== undefined || p.w !== undefined || p.h !== undefined) {
                if (!(p.w > 0 && p.w <= 300 && p.h > 0 && p.h <= 300)) klaidos.push(`${kolekcija}/${p.id}: matmenys ${p.w}x${p.h}`);
                if (typeof p.svg !== "string" || !/^<(rect|path|line)/.test(p.svg.trim())) klaidos.push(`${kolekcija}/${p.id}: nėra piešinio`);
                // V1.82: visas piešinys (bw × bh, cm) — priekinis vaizdas (w × h nuo bx, by) jame telpa,
                // o piešinio taškai neišeina už jo (kitaip meniu ir eilėje po baldu persidengtų su kaimynais)
                const bw = p.bw ?? p.w, bh = p.bh ?? p.h, bx = p.bx ?? 0, by = p.by ?? 0;
                if (!(bw > 0 && bw <= 300 && bh > 0 && bh <= 300)) klaidos.push(`${kolekcija}/${p.id}: piešinys ${bw}x${bh}`);
                if (!(bx >= 0 && by >= 0 && bx + p.w <= bw + 0.5 && by + p.h <= bh + 0.5)) klaidos.push(`${kolekcija}/${p.id}: priekis netelpa į piešinį`);
                for (const [, x, y] of String(p.svg + (p.vaizdai || "")).matchAll(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g)) {
                    if (+x < -2 || +y < -2 || +x > bw + 2 || +y > bh + 2) { klaidos.push(`${kolekcija}/${p.id}: taškas ${x},${y} už piešinio ${bw}x${bh}`); break; }
                }
                // V1.83: svg — tik priekinis vaizdas (pagalvėlių eilė brėžinyje rodo tik jį): jo taškai — priekio plote
                // (kaip funkcijos.js pagalvesPriekis), kiti vaizdai — atskirai (vaizdai)
                if (p.vaizdai !== undefined) {
                    if (typeof p.vaizdai !== "string" || !/^<(rect|path|line)/.test(p.vaizdai.trim())) klaidos.push(`${kolekcija}/${p.id}: tušti vaizdai`);
                    const pw = p.pw ?? bx + p.w, ph = by + p.h;
                    if (!(pw >= bx + p.w && pw <= bw)) klaidos.push(`${kolekcija}/${p.id}: priekio plotis ${pw}`);
                    for (const [, x, y] of p.svg.matchAll(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g)) {
                        if (+x < -2 || +y < -2 || +x > pw + 2 || +y > ph + 2) { klaidos.push(`${kolekcija}/${p.id}: priekio taškas ${x},${y} už ${pw}x${ph}`); break; }
                    }
                }
            }
        }
    }
    // V1.82: LAZY brėžinukai — pagal IWC (priekis + storis, P4 — ir šonas), todėl piešinys didesnis už matmenis
    assert.deepStrictEqual(Array.from(rawPagalves.lazy, p => p.bh > p.h), [true, true, true, true, true]);
    assert.ok(rawPagalves.lazy.find(p => p.id === "p4").bw > 85 + 40, "P4 — su šono vaizdu");
    // V1.83: P1–P4 — priekis atskirai nuo kitų vaizdų; volelis — vienas vaizdas
    assert.deepStrictEqual(Array.from(rawPagalves.lazy, p => !!p.vaizdai), [true, true, true, true, false]);
    // V1.80: LAZY pagalvėlės — visos su brėžinuku (kaip iki V1.79)
    assert.deepStrictEqual(Array.from(rawPagalves.lazy, p => !!p.svg), [true, true, true, true, true]);
    // LAZY pagalvėlių ID tokie patys kaip iki V1.79 (seni išdėstymai ir kainų raktai lazy_p1 ...)
    assert.deepStrictEqual(Array.from(rawPagalves.lazy, p => p.id), ["p1", "p2", "p3", "p4", "walek"]);
    assert.deepStrictEqual(klaidos, [], klaidos.join("\n"));
});

test("kodo kainos (be debesies): tinkamos ir nemažėja nuo I iki V grupės", () => {
    patikrintiKainas({}, "Kodo");
});

test("DABARTINĖS debesies kainos: tinkamos ir nemažėja nuo I iki V grupės", async (t) => {
    let kainos;
    try {
        const r = await fetch("https://houmy-konfiguratorius-eu.europe-west1.firebasedatabase.app/houmy_settings/customPrices.json", { signal: AbortSignal.timeout(15000) });
        kainos = await r.json();
    } catch (e) {
        t.skip("debesis nepasiekiamas: " + e.message);
        return;
    }
    // Debesies raktai turi atitikti esamus modulius
    const be = Object.keys(kainos || {}).filter(k => {
        const m = k.match(/^([a-z0-9]+)_(.+?)(_gr[2-5])?$/);
        return !m || !rawModels[m[1]] || ![...rawModels[m[1]], ...(rawPagalves[m[1]] || [])].some(x => x.id === m[2]);
    });
    assert.deepStrictEqual(be, [], "Debesies kainos be modulio: " + be.join(", "));
    patikrintiKainas(kainos || {}, "Debesies");
});

test("PILLOVE: gamintojo išdėstymų plotis ir gylis kaip brėžinyje (PILLOVE.pdf p.4)", () => {
    const pagalId = Object.fromEntries(rawModels.pillove.map(m => [m.id, m]));
    // [moduliai iš kairės į dešinę, plotis cm, didžiausias gylis cm]
    const isdestymai = [
        [["al", "es15", "ch15", "ap"], 236, 157], [["al", "es15", "ch15", "bp"], 236, 157],
        [["al", "es1", "ch1", "ap"], 216, 157],   [["al", "es1", "es1", "ch1", "bp"], 298, 157],
        [["al", "es15", "es15", "ap"], 236, 102], [["al", "es15", "es15", "es15", "ap"], 328, 102],
        [["al", "es1", "es1", "ap"], 216, 102],   [["al", "es1", "es1", "es1", "ap"], 298, 102],
        [["al", "es15", "pf4", "ch15", "bp"], 328, 157], [["al", "es1", "pf3", "ch1", "bp"], 298, 157],
    ];
    const klaidos = [];
    for (const [ids, plotis, gylis] of isdestymai) {
        const mod = ids.map(id => pagalId[id]);
        const p = mod.reduce((s, m) => s + m.w, 0), g = Math.max(...mod.map(m => m.h));
        if (p !== plotis || g !== gylis) klaidos.push(`${ids.join(" + ")}: ${p}x${g}, turi būti ${plotis}x${gylis}`);
    }
    // Svetainėje parduodama sudėtis A L + ES1,5 + ES1,5 + A P = 1825 € (± apvalinimas)
    const suma = ["al", "es15", "es15", "ap"].reduce((s, id) => s + pagalId[id].price, 0);
    if (Math.abs(suma - 1825) > 4) klaidos.push(`A L + 2×ES1,5 + A P = ${suma} €, svetainėje 1825 €`);
    assert.deepStrictEqual(klaidos, [], klaidos.join("\n"));
});

test("DOVE: parduodamų komplektų kainos iš modulių (kainininkas, I grupė)", () => {
    const pagalId = Object.fromEntries(rawModels.dove.map(m => [m.id, m]));
    const klaidos = [];
    // [moduliai, kaina €] — houmy.lt prekių sudėtys
    for (const [ids, kaina] of [[["es15l", "es15p"], 2014], [["es15", "es15"], 1664], [["es15l", "es15", "es15p"], 2846], [["es15", "es15", "es15"], 2496],
        [["es15l", "es15", "ensp"], 3228], [["es15", "es15", "ensp"], 3053], [["es15l", "es15", "ensp", "pf15"], 3714], [["es15", "es15", "ensp", "pf15"], 3539]]) {
        const suma = ids.reduce((s, id) => s + pagalId[id].price, 0);
        if (suma !== kaina) klaidos.push(`${ids.join(" + ")}: ${suma} €, turi būti ${kaina} €`);
    }
    // Porankio priedas vienodas: ES1,5 ir CH1,5
    if (pagalId.es15l.price - pagalId.es15.price !== pagalId.ch15l.price - pagalId.ch15.price) klaidos.push("porankio priedas skiriasi");
    assert.deepStrictEqual(klaidos, [], klaidos.join("\n"));
});

test("DESO: gamintojo U forma 452/462 cm ir kainos su keturiomis Wersal audinių grupėmis", () => {
    const pagalId = Object.fromEntries(rawModels.deso.map(m => [m.id, m]));
    const klaidos = [];
    // OTM + 3×1BB + C (CANDELO ELEMENTS.pdf: A=452; B gamintojas rašo 460, modulių suma 462)
    for (const [v, plotis] of [["a", 452], ["b", 462]]) {
        const p = pagalId["otm_l_" + v].w + 3 * pagalId["1bb_" + v].w + pagalId["c_" + v].w;
        if (p !== plotis) klaidos.push(`U forma ${v.toUpperCase()}: ${p} cm, turi būti ${plotis}`);
        // OTM sėdimoji dalis + pufo dalis (70/80) = OTM gylis
        if (pagalId["otm_l_" + v].h !== pagalId["1bb_" + v].h + (v === "a" ? 70 : 80)) klaidos.push(`OTM ${v.toUpperCase()} gylis nesutampa su 1BB + pufo dalimi`);
    }
    // houmy.lt rinkiniai (katalogas Wersal_CORNERS_2025 p.139): [sudėtis, plotis cm, I gr. kaina €]
    const rinkiniai = [
        [["otm_l_a", "2bb_a", "c_a"], 372, null], [["otm_l_a", "2bb_a", "c_a", "otm1s_p_a"], null, 1977], // 70 XL
        [["2l_a", "c_a"], 280, null], [["2l_a", "c_a", "otm1s_p_a"], null, 1487],                          // L 70
        [["otm_l_a", "1bb_a", "1p_a"], 307, 1392],                                                          // mini 70 (kataloge 306)
        [["1l_a", "1p_a"], 214, 924],                                                                       // sofa 214
        [["2l_a", "1p_a"], 295, 1091],                                                                      // sofa DESO L (houmy.lt 296 cm)
    ];
    for (const [ids, plotis, suma] of rinkiniai) {
        const p = ids.reduce((s, id) => s + pagalId[id].w, 0);
        const k = ids.reduce((s, id) => s + kaina({}, "deso", pagalId[id], 1), 0);
        if (plotis !== null && p !== plotis) klaidos.push(`${ids.join("+")}: ${p} cm, turi būti ${plotis}`);
        if (suma !== null && k !== suma) klaidos.push(`${ids.join("+")}: ${k} €, turi būti ${suma} €`);
    }
    for (const m of rawModels.deso) {
        // Wersal turi keturias audinių grupes: II brangesnė už I, V lygi IV
        if (!(kaina({}, "deso", m, 2) > kaina({}, "deso", m, 1))) klaidos.push(`${m.id}: II gr. kaina turi būti didesnė už I gr.`);
        if (kaina({}, "deso", m, 5) !== kaina({}, "deso", m, 4)) klaidos.push(`${m.id}: V gr. kaina skiriasi nuo IV gr.`);
        // P modulis kainuoja kaip L
        const p = pagalId[m.id.replace(/^(\d)l_/, "$1p_").replace(/_l_/, "_p_")];
        if (p && p !== m) for (let g = 1; g <= 5; g++) if (kaina({}, "deso", p, g) !== kaina({}, "deso", m, g)) klaidos.push(`${p.id}: ${g} gr. kaina skiriasi nuo ${m.id}`);
    }
    assert.deepStrictEqual(klaidos, [], klaidos.join("\n"));
});

// V2.13: CRM gauna kainas visoms audinio grupėms (crm-rezimas.js kainosPagalGrupe) — getModulePrice(c, id, grupe) turi duoti TĄ PAČIĄ kainą,
// kaip pasirinkus tą grupę sąraše (tikrinama tikra funkcija iš funkcijos.js, su keliais rankiniais grupių kainų įrašais).
test("V2.13: getModulePrice su grupe = kaina pasirinkus tą grupę", () => {
    const src = fs.readFileSync(path.join(__dirname, "..", "funkcijos.js"), "utf8");
    const funkcija = src.match(/function getModulePrice\([\s\S]*?\r?\n\}\r?\n/);
    assert.ok(funkcija, "funkcijos.js neturi getModulePrice");
    const ctx = {
        rawModels, pasirinkta: "1", customPrices: {},
        pagalvesIrasas: (c, id) => (rawPagalves[c] || []).find((p) => p.id === id) || null,
        kainosRaktas: (k, m) => k + "_" + (m.kainaKaip || m.id),
        getPrice: (w, h) => Math.floor((w + h) * 1.8 / 5) * 5,
    };
    ctx.document = { getElementById: () => ({ value: ctx.pasirinkta }) };
    ctx.appSettings = { customPrices: ctx.customPrices };
    vm.createContext(ctx);
    vm.runInContext(funkcija[0] + "\n;globalThis.__kaina = getModulePrice;", ctx);
    const kolekcijos = [...Object.entries(rawModels), ...Object.entries(rawPagalves)];
    // Keli rankiniai įrašai: bazinė ir konkrečios grupės kaina
    const [c0, m0] = [kolekcijos[0][0], kolekcijos[0][1][0]];
    ctx.customPrices[c0 + "_" + (m0.kainaKaip || m0.id)] = 1000;
    ctx.customPrices[c0 + "_" + (m0.kainaKaip || m0.id) + "_gr3"] = 1333;
    const klaidos = [];
    for (const [c, moduliai] of kolekcijos) {
        for (const m of moduliai) {
            for (let g = 1; g <= 5; g++) {
                ctx.pasirinkta = String(g);
                const pasirinkus = ctx.__kaina(c, m.id);
                ctx.pasirinkta = String(g === 1 ? 2 : 1); // kita pasirinkta grupė neturi įtakos
                const suGrupe = ctx.__kaina(c, m.id, g);
                if (pasirinkus !== suGrupe) klaidos.push(`${c}/${m.id} gr${g}: ${pasirinkus} ≠ ${suGrupe}`);
            }
        }
    }
    assert.deepStrictEqual(klaidos, []);
    ctx.pasirinkta = "4";
    assert.strictEqual(ctx.__kaina(c0, m0.id), ctx.__kaina(c0, m0.id, 4), "be grupės — pasirinkta grupė");
    assert.strictEqual(ctx.__kaina(c0, m0.id, 3), 1333);
    assert.strictEqual(ctx.__kaina("nera", "x", 2), 0, "nežinomas modulis — 0 (CRM tokiai kainai netiki)");
});
